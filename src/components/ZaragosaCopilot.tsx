import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Mic,
  MicOff,
  Minus,
  Send,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { TabId } from '../types';
import {
  clearAllReminders,
  formatReminderRemaining,
  getActiveReminders,
  parseReminderCommand,
  removeReminder,
  scheduleReminder,
  subscribeActiveReminders,
  type ReminderItem,
} from '../utils/reminderEngine';
import {
  getCompletedRoutineCount,
  getLocalDateKey,
  getNextUncheckedRoutine,
  loadDailyStreakState,
} from './DailyCheckInBar';
import { getTier1ClockSnapshot } from './Tier1TeamClocksStrip';
import { REMOTE_JOBS } from '../data/jobs';
import {
  getTodaysTopTier1Drops,
  getTodaysWarmUpChallenge,
} from '../utils/dailyHabits';
import type { PostJobTier } from './PostJobModal';
import type { CurriculumTrackId } from './tabs/VaAcademyTab';
import type { ComplianceGeneratorId } from './tabs/devtools/ComplianceGenerators';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface BrowserSpeechWindow extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
  navigator: Navigator & { standalone?: boolean };
}

export interface ZaragosaCopilotProps {
  activeTab: TabId;
  onNavigateTab: (tab: TabId) => void;
  onOpenPostJob: (tier?: PostJobTier) => void;
  onOpenAcademyTrack?: (trackId: CurriculumTrackId) => void;
  onOpenShiftTimer?: (targetTab?: 'productivity' | 'live-earning') => void;
  onOpenApplicationTracker?: () => void;
  onOpenPromptVault?: () => void;
  onOpenHealthBreakTimer?: () => void;
  onOpenFinanceTaxInvoice?: () => void;
  onBrowseStarterRoles?: () => void;
  onBrowseTier1Roles?: () => void;
  onOpenWorkspaceWarmUp?: () => void;
  onOpenTopTier1Drops?: () => void;
  onOpenTeamClocks?: (targetTab?: 'productivity' | 'live-earning') => void;
  onOpenDevToolsCompliance?: (generator?: ComplianceGeneratorId) => void;
  geminiEndpoint?: string;
}

interface SuggestionChip {
  label: string;
  targetTab?: TabId;
  openPostJob?: PostJobTier;
  openTrack?: CurriculumTrackId;
  openShiftTimer?: boolean;
  openShiftTimerTarget?: 'productivity' | 'live-earning';
  openTracker?: boolean;
  openPromptVault?: boolean;
  openHealthBreakTimer?: boolean;
  openFinanceTaxInvoice?: boolean;
  browseStarterRoles?: boolean;
  browseTier1Roles?: boolean;
  openWorkspaceWarmUp?: boolean;
  openTopTier1Drops?: boolean;
  openTeamClocksTarget?: 'productivity' | 'live-earning';
  openDevToolsCompliance?: boolean;
  openComplianceGenerator?: ComplianceGeneratorId;
}

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  suggestion?: SuggestionChip;
  suggestions?: SuggestionChip[];
  showRemindersCard?: boolean;
}

interface SiteCommandResult {
  matched: boolean;
  reply: string;
  tab?: TabId;
  openPostJob?: boolean;
  shouldAutoMinimize?: boolean;
  suggestion?: SuggestionChip;
  suggestions?: SuggestionChip[];
  showRemindersCard?: boolean;
}

function renderFormattedText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

const MOBILE_TIP_STORAGE_KEY = 'pa_zaragosa_mobile_tip_seen';

const QUICK_ACTION_CHIPS: Array<{
  label: string;
  command: string;
}> = [
  { label: '💼 Remote Jobs', command: 'Open Remote Jobs' },
  { label: '📄 Career Studio', command: 'Open Career Studio' },
  { label: '💰 Finance Desk', command: 'Open Finance Desk' },
  { label: '🎥 Feature Company', command: 'Feature Company' },
];

const ZaragosaPlanetSparkleIcon: React.FC<{ className?: string }> = ({
  className = 'h-4 w-4',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="11" cy="13" r="4.5" fill="currentColor" />
    <ellipse
      cx="11"
      cy="13"
      rx="9.5"
      ry="3.6"
      transform="rotate(-28 11 13)"
      stroke="currentColor"
      strokeWidth="1.75"
    />
    <path
      d="M19 1.5L19.9 4.1L22.5 5L19.9 5.9L19 8.5L18.1 5.9L15.5 5L18.1 4.1L19 1.5Z"
      fill="currentColor"
    />
  </svg>
);

function getFollowUpSuggestion(tab: TabId): SuggestionChip | undefined {
  switch (tab) {
    case 'jobs':
      return {
        label: '📌 View Application Tracker',
        openTracker: true,
      };
    case 'career-studio':
    case 'ai-assistants':
      return {
        label: '📋 Open Prompt Vault',
        openPromptVault: true,
      };
    case 'finance-docs':
    case 'workspace-studio':
      return {
        label: '✨ Try Funnel Builder (23 Lessons)',
        openTrack: 'funnel-builder',
      };
    case 'dev-tools':
      return {
        label: '✨ Try AI Agent Builder (37 Lessons)',
        openTrack: 'ai-agent-builder',
      };
    default:
      return undefined;
  }
}

function mapSuggestedPageToChip(
  suggestedPage?: string
): SuggestionChip | undefined {
  if (!suggestedPage) return undefined;
  const key = suggestedPage.trim().toLowerCase();

  switch (key) {
    case 'shift-timer':
    case 'timer':
    case 'earnings-counter':
      return {
        label: '⏱️ Open Shift & USD Timer →',
        openShiftTimer: true,
      };
    case 'application-tracker':
    case 'tracker':
    case 'applications':
      return {
        label: '📌 Open Application Tracker →',
        openTracker: true,
      };
    case 'prompt-vault':
    case 'snippets':
    case 'vault':
      return {
        label: '📋 Open Prompt Vault →',
        openPromptVault: true,
      };
    case 'ai-agent-builder':
    case 'agent-builder':
      return {
        label: '✨ Start AI Agent Builder (37 Lessons) →',
        openTrack: 'ai-agent-builder',
      };
    case 'funnel-builder':
      return {
        label: '✨ Start Funnel Builder (23 Lessons) →',
        openTrack: 'funnel-builder',
      };
    case 'post-job':
    case 'post_job':
    case 'feature-company':
    case 'spotlight':
      return {
        label: '🎥 Feature Your Company →',
        openPostJob: 'featured',
      };
    case 'jobs':
    case 'remote-jobs':
      return {
        label: '💼 Browse Remote Jobs →',
        targetTab: 'jobs',
      };
    case 'career-studio':
      return {
        label: '📄 Open Career Studio →',
        targetTab: 'career-studio',
      };
    case 'finance-docs':
    case 'finance-desk':
      return {
        label: '💰 Open Finance Desk →',
        targetTab: 'finance-docs',
      };
    case 'workspace-studio':
    case 'workspace-docs':
      return {
        label: '📝 Open Workspace & Docs →',
        targetTab: 'workspace-studio',
      };
    case 'ai-assistants':
      return {
        label: '🤖 Open AI Tools →',
        targetTab: 'ai-assistants',
      };
    case 'dev-tools':
      return {
        label: '🛠️ Open Dev Tools →',
        targetTab: 'dev-tools',
      };
    case 'compliance':
    case 'compliance-generators':
      return {
        label: '🛡️ Open Compliance Generators →',
        openDevToolsCompliance: true,
      };
    case 'ads-txt':
      return {
        label: '📄 Open ads.txt Generator →',
        openDevToolsCompliance: true,
        openComplianceGenerator: 'ads-txt',
      };
    case 'robots-txt':
      return {
        label: '🤖 Open robots.txt Builder →',
        openDevToolsCompliance: true,
        openComplianceGenerator: 'robots-txt',
      };
    case 'privacy-policy':
      return {
        label: '🛡️ Open Privacy Policy Generator →',
        openDevToolsCompliance: true,
        openComplianceGenerator: 'privacy-policy',
      };
    case 'cookie-banner':
      return {
        label: '🍪 Open Cookie Banner Generator →',
        openDevToolsCompliance: true,
        openComplianceGenerator: 'cookie-banner',
      };
    case 'productivity':
      return {
        label: '⏱️ Open Productivity →',
        targetTab: 'productivity',
      };
    case 'health-weather':
      return {
        label: '🌿 Open Health Desk →',
        targetTab: 'health-weather',
      };
    case 'break-timer':
    case 'eye-strain':
    case '20-20-20':
      return {
        label: '⏱️ Open 20-20-20 Break Timer →',
        openHealthBreakTimer: true,
      };
    case 'invoice-tax':
    case 'tax-estimator':
    case '1099-tax':
      return {
        label: '📄 Open Invoice & Tax Estimator →',
        openFinanceTaxInvoice: true,
      };
    case 'live-earning':
      return {
        label: '⏱️ Open Live Earning & Timer →',
        openShiftTimer: true,
        openShiftTimerTarget: 'live-earning',
      };
    case 'video-academy':
      return {
        label: '🎬 Open Video Academy →',
        targetTab: 'video-academy',
      };
    case 'va-academy':
      return {
        label: '🎓 Open VA Academy →',
        targetTab: 'va-academy',
      };
    case 'security-vault':
      return {
        label: '🔐 Open Security Vault →',
        targetTab: 'security-vault',
      };
    case 'editorial-briefings':
      return {
        label: '📚 Explore 21 Briefings →',
        targetTab: 'editorial-briefings',
      };
    case 'market-pulse':
      return {
        label: '📡 Open Market Pulse & Briefings →',
        targetTab: 'editorial-briefings',
      };
    default:
      return undefined;
  }
}

export function getTimeAwareGreeting(): {
  greeting: string;
  timeZone: string;
  showMobileTip: boolean;
} {
  const hour = new Date().getHours();
  let timeZone = 'Local Time';
  try {
    timeZone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
  } catch {
    timeZone = 'Local Time';
  }

  let greeting =
    'Good evening! Say or tap any tool below to jump right in.';
  if (hour >= 5 && hour < 12) {
    greeting =
      'Good morning! Ready to explore remote AI roles or open any workspace tool?';
  } else if (hour >= 12 && hour < 18) {
    greeting =
      'Good afternoon! Ask me to open Remote Jobs, Career Studio, or any tool.';
  }

  let showMobileTip = false;
  if (typeof window !== 'undefined') {
    const win = window as BrowserSpeechWindow;
    const isMobileScreen = window.innerWidth < 768;
    const isStandalonePwa =
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      win.navigator?.standalone === true;

    if (isMobileScreen || isStandalonePwa) {
      try {
        const seen = localStorage.getItem(MOBILE_TIP_STORAGE_KEY);
        if (!seen) {
          showMobileTip = true;
          localStorage.setItem(MOBILE_TIP_STORAGE_KEY, '1');
        }
      } catch {
        showMobileTip = true;
      }
    }
  }

  return { greeting, timeZone, showMobileTip };
}

export function executeSiteCommand(
  rawInput: string,
  callbacks: {
    onNavigateTab: (tab: TabId) => void;
    onOpenPostJob: (tier?: PostJobTier) => void;
    onOpenAcademyTrack?: (trackId: CurriculumTrackId) => void;
    onOpenShiftTimer?: (targetTab?: 'productivity' | 'live-earning') => void;
    onOpenApplicationTracker?: () => void;
    onOpenPromptVault?: () => void;
    onOpenHealthBreakTimer?: () => void;
    onOpenFinanceTaxInvoice?: () => void;
    onBrowseStarterRoles?: () => void;
    onBrowseTier1Roles?: () => void;
    onOpenWorkspaceWarmUp?: () => void;
    onOpenTopTier1Drops?: () => void;
    onOpenTeamClocks?: (targetTab?: 'productivity' | 'live-earning') => void;
    onOpenDevToolsCompliance?: (generator?: ComplianceGeneratorId) => void;
  }
): SiteCommandResult {
  const normalized = rawInput.trim().toLowerCase();

  // --- Live US / CA / UK Client Clocks & US-UK Golden Overlap ---
  if (
    normalized.includes('what time is it') ||
    normalized.includes('time in london') ||
    normalized.includes('time in new york') ||
    normalized.includes('time in toronto') ||
    normalized.includes('time in san francisco') ||
    normalized.includes('london or new york') ||
    normalized.includes('client clock') ||
    normalized.includes('team clock') ||
    normalized.includes('golden overlap') ||
    normalized.includes('overlap hours') ||
    /\b(est|pst|gmt|bst)\s+time\b/.test(normalized)
  ) {
    const snapshot = getTier1ClockSnapshot();
    const ny = snapshot.cities[0];
    const sf = snapshot.cities[1];
    const lon = snapshot.cities[2];
    const overlapLine = snapshot.isGoldenOverlapLive
      ? `**US–UK Golden Overlap is LIVE right now** (${snapshot.nextWindowNote}).`
      : `US–UK Golden Overlap (8:00 AM–12:00 PM EST / 1:00–5:00 PM GMT) is currently off-peak (${snapshot.nextWindowNote}).`;

    return {
      matched: true,
      shouldAutoMinimize: false,
      reply: `**New York / Toronto:** ${ny.timeDisplay} ${ny.zoneAbbr} · **San Francisco:** ${sf.timeDisplay} ${sf.zoneAbbr} · **London:** ${lon.timeDisplay} ${lon.zoneAbbr}. ${overlapLine}`,
      suggestions: [
        {
          label: '🌍 Open Productivity Clocks →',
          openTeamClocksTarget: 'productivity',
        },
        {
          label: '⏱️ Open Live Earning Clocks →',
          openTeamClocksTarget: 'live-earning',
        },
      ],
    };
  }

  // --- Today's Top 3 Tier-1 Drops ---
  if (
    normalized.includes("today's top tier-1") ||
    normalized.includes('todays top tier-1') ||
    normalized.includes("today's top tier 1") ||
    normalized.includes('todays top tier 1') ||
    normalized.includes('top tier-1') ||
    normalized.includes('top tier 1') ||
    normalized.includes('tier-1 drops') ||
    normalized.includes('tier 1 drops') ||
    normalized.includes("today's top jobs") ||
    normalized.includes('todays top jobs') ||
    normalized.includes('top 3 drops')
  ) {
    const drops = getTodaysTopTier1Drops(REMOTE_JOBS, getLocalDateKey());
    const dropSummary = drops
      .map((d, i) => `**${i + 1}. ${d.company}** — ${d.title} (${d.payRange})`)
      .join(' · ');

    return {
      matched: true,
      shouldAutoMinimize: false,
      reply:
        drops.length > 0
          ? `**Today's Top 3 US / CA / UK Drops:** ${dropSummary}`
          : 'Browse today’s top US, Canada & UK remote AI roles on Remote Jobs.',
      suggestions: [
        {
          label: '🔥 View Top 3 Tier-1 Drops →',
          openTopTier1Drops: true,
        },
        {
          label: '🇺🇸🇨🇦🇬🇧 Filter US / CA / UK →',
          browseTier1Roles: true,
        },
      ],
    };
  }

  // --- 1-Minute Daily AI Evaluator Warm-Up ---
  if (
    normalized.includes('daily ai warm-up') ||
    normalized.includes('daily ai warmup') ||
    normalized.includes('ai warm-up') ||
    normalized.includes('ai warmup') ||
    normalized.includes('warm-up') ||
    normalized.includes('warmup') ||
    normalized.includes('evaluator challenge') ||
    normalized.includes('rubric challenge')
  ) {
    const todayKey = getLocalDateKey();
    const { challenge, index, total } = getTodaysWarmUpChallenge(0, todayKey);
    const streak = loadDailyStreakState();
    const doneToday = streak.warmUpCompletedDate === todayKey;

    return {
      matched: true,
      shouldAutoMinimize: false,
      reply: doneToday
        ? `🎉 You've already earned **+1 Warm-Up Completed** today! Challenge ${index + 1}/${total} (${challenge.domain}) is available in Workspace Studio if you want extra rubric calibration.`
        : `Today's **1-Minute Daily AI Evaluator Warm-Up** (${challenge.domain}, Challenge ${index + 1}/${total}) is ready. Rate Accuracy, Tone & Safety to earn **+1 Warm-Up Completed** on your streak!`,
      suggestions: [
        {
          label: '🧠 Start 1-Min AI Warm-Up →',
          openWorkspaceWarmUp: true,
        },
      ],
    };
  }

  // --- Tier-1 US, Canada & UK Remote Jobs ---
  if (
    /\bus\s+jobs\b/.test(normalized) ||
    /\bu\.s\.\s+jobs\b/.test(normalized) ||
    /\busa\s+jobs\b/.test(normalized) ||
    normalized.includes('united states jobs') ||
    normalized.includes('uk remote') ||
    /\buk\s+jobs\b/.test(normalized) ||
    /\buk\s+roles\b/.test(normalized) ||
    normalized.includes('united kingdom') ||
    normalized.includes('canada ai') ||
    normalized.includes('canada jobs') ||
    normalized.includes('canada remote') ||
    normalized.includes('canadian') ||
    normalized.includes('us / ca / uk') ||
    normalized.includes('us ca uk') ||
    normalized.includes('tier 1') ||
    normalized.includes('tier-1')
  ) {
    if (callbacks.onBrowseTier1Roles) {
      callbacks.onBrowseTier1Roles();
    } else {
      callbacks.onNavigateTab('jobs');
    }
    return {
      matched: true,
      tab: 'jobs',
      shouldAutoMinimize: true,
      reply:
        'Opening Remote Jobs filtered for **US, CA & UK** roles across micro1, DataAnnotation.tech, Stellar AI, Outlier, Mercor, and Prolific.',
      suggestion: {
        label: '🇺🇸🇨🇦🇬🇧 View US / CA / UK Roles →',
        browseTier1Roles: true,
      },
    };
  }

  // --- Starter / Beginner / No-Experience Remote Jobs Recommendation ---
  if (
    normalized.includes('beginner job') ||
    normalized.includes('beginner role') ||
    normalized.includes('no experience') ||
    normalized.includes('entry level') ||
    normalized.includes('entry-level') ||
    normalized.includes('lowest rate') ||
    normalized.includes('lowest pay') ||
    normalized.includes('starter job') ||
    normalized.includes('starter role') ||
    normalized.includes('micro task') ||
    normalized.includes('microtask')
  ) {
    return {
      matched: true,
      shouldAutoMinimize: false,
      reply:
        'Great place to start! Check out our **Starter ($6–$14/hr)** micro-task and search-rating roles (Clickworker, OneForma, Welocalize, UserTesting) and **Voice & Bilingual ($12–$28/hr)** tracks (Babel Audio, Telus Digital, RWS TrainAI) with no prior experience needed.',
      suggestion: {
        label: '💼 Browse Starter Remote Roles →',
        browseStarterRoles: true,
      },
    };
  }

  // --- Browser-Local Smart Reminders (Checked before navigation / Q&A) ---
  if (
    normalized.includes('show my reminders') ||
    normalized.includes('active reminders') ||
    normalized.includes('my reminders') ||
    normalized.includes('list reminders') ||
    normalized.includes('view reminders') ||
    normalized.includes('check reminders')
  ) {
    const active = getActiveReminders();
    return {
      matched: true,
      shouldAutoMinimize: false,
      showRemindersCard: true,
      reply:
        active.length > 0
          ? `You have **${active.length}** active browser ${
              active.length === 1 ? 'reminder' : 'reminders'
            } scheduled locally:`
          : 'You have no active browser reminders right now. Say **"Remind me to take an eye break in 20 minutes"** to add one.',
    };
  }

  if (
    normalized.includes('clear all reminders') ||
    normalized.includes('delete all reminders') ||
    normalized.includes('clear my reminders')
  ) {
    clearAllReminders();
    return {
      matched: true,
      shouldAutoMinimize: false,
      reply: 'All active browser reminders have been cleared.',
    };
  }

  if (
    normalized.startsWith('remind me') ||
    normalized.includes('remind me to') ||
    normalized.includes('set a reminder') ||
    normalized.includes('schedule a reminder') ||
    normalized.includes('create a reminder') ||
    normalized.includes('add a reminder') ||
    /\breminder\s+in\s+\d+/i.test(normalized)
  ) {
    const { title, delayMinutes } = parseReminderCommand(rawInput);
    scheduleReminder({
      title,
      delayMinutes,
      source: 'Zaragosa Copilot',
      requestPermission: true,
    });
    return {
      matched: true,
      shouldAutoMinimize: false,
      reply: `Got it — I've scheduled a browser reminder for **${title}** in **${delayMinutes} minutes**.`,
    };
  }

  const isExplicitOpenCommand =
    normalized.startsWith('open ') ||
    normalized.startsWith('launch ') ||
    normalized.startsWith('go to ') ||
    normalized.startsWith('show ') ||
    normalized.startsWith('start ');

  // --- Daily Remote Routine & Streak Status ---
  if (
    normalized.includes('daily streak') ||
    normalized.includes('my streak') ||
    normalized.includes('daily routine') ||
    normalized.includes('my routine') ||
    normalized.includes('remote routine') ||
    normalized.includes('daily check-in') ||
    normalized.includes('daily check in')
  ) {
    const streakState = loadDailyStreakState();
    const completedCount = getCompletedRoutineCount(streakState);
    const nextRoutine = getNextUncheckedRoutine(streakState);
    const displayDay = streakState.streakCount;

    if (completedCount === 3 || !nextRoutine) {
      return {
        matched: true,
        shouldAutoMinimize: false,
        reply: `🎉 **Day ${Math.max(1, displayDay)} Streak — All 3 Daily Remote Routines Complete (3/3)!** You've checked Briefings & News, Live Earning, and Health & Weather today.`,
        suggestion: {
          label: '📡 View Daily Market Pulse →',
          targetTab: 'editorial-briefings',
        },
      };
    }

    return {
      matched: true,
      shouldAutoMinimize: false,
      reply:
        displayDay > 0
          ? `🔥 **Day ${displayDay} Streak · Daily Remote Routine (${completedCount}/3).** Next unchecked step: **${nextRoutine.fullLabel}**.`
          : `🔥 **Ready to start your Day 1 Streak (${completedCount}/3 today)!** Next unchecked step: **${nextRoutine.fullLabel}**.`,
      suggestion: {
        label: nextRoutine.ctaLabel,
        targetTab: nextRoutine.id,
      },
    };
  }

  // --- Daily Remote & AI Market Pulse + Official Social Channels ---
  if (
    normalized.includes('market pulse') ||
    normalized.includes('ai hiring news') ||
    normalized.includes('hiring news') ||
    normalized.includes('social media') ||
    normalized.includes('social links') ||
    normalized.includes('follow planetai') ||
    normalized.includes('youtube.com/@planetaihub') ||
    normalized.includes('x.com/planetaihub') ||
    normalized.includes('facebook.com/planetaihub')
  ) {
    const isSocialAsk =
      normalized.includes('social') ||
      normalized.includes('follow planetai') ||
      normalized.includes('youtube') ||
      normalized.includes('facebook') ||
      normalized.includes('tiktok');

    if (isExplicitOpenCommand && normalized.includes('market pulse')) {
      callbacks.onNavigateTab('editorial-briefings');
      return {
        matched: true,
        tab: 'editorial-briefings',
        shouldAutoMinimize: true,
        reply:
          'Opening Daily Remote & AI Market Pulse inside Editorial Briefings.',
      };
    }

    return {
      matched: true,
      shouldAutoMinimize: false,
      reply: isSocialAsk
        ? 'Follow PlanetAI Hub for daily remote opening alerts on **YouTube** (`youtube.com/@planetaihub`), **X** (`x.com/planetaihub`), **Facebook** (`facebook.com/planetaihub`), and **TikTok** (`tiktok.com/@planetai_hub`), or check today’s **Daily Remote & AI Market Pulse**.'
        : '**Daily Market Pulse:** Active hiring surges across Multimodal RLHF, Voice AI, and Bilingual Annotation ($6–$14/hr starter to $50–$85+/hr US, CA & UK specialist rates), with top reviewers leading with step-level failure localization.',
      suggestion: {
        label: '📡 Open Market Pulse & Briefings →',
        targetTab: 'editorial-briefings',
      },
    };
  }

  // --- Structured Q&A + One-Tap Action Intents (No Auto-Navigation / No Auto-Minimize) ---
  if (!isExplicitOpenCommand) {
    // Q&A 1099 Tax Set-Aside & Quick USD Invoice guidance
    if (
      normalized.includes('how much tax should i set aside') ||
      normalized.includes('tax should i set aside') ||
      normalized.includes('set aside for tax') ||
      normalized.includes('create an invoice') ||
      normalized.includes('make an invoice') ||
      normalized.includes('1099 tax')
    ) {
      return {
        matched: true,
        shouldAutoMinimize: false,
        reply:
          'Independent 1099 contractors typically set aside 25%–30% for taxes. You can calculate your reserve and generate a free USD client invoice in Finance & Docs.',
        suggestion: {
          label: '📄 Open Invoice & Tax Estimator →',
          openFinanceTaxInvoice: true,
        },
      };
    }

    // Q&A Live Earning Platform Comparison & Recommendation
    if (
      normalized.includes('recommend earning platform') ||
      normalized.includes('passive earning') ||
      normalized.includes('which platform pays best') ||
      normalized.includes('which platform pays more') ||
      normalized.includes('best earning platform') ||
      normalized.includes('passive vs active') ||
      normalized.includes('passive or active')
    ) {
      return {
        matched: true,
        shouldAutoMinimize: false,
        reply:
          'For passive earning, GlooTrain pays $5/hr on Mac + iPhone and Loggy3 pays up to $1/hr while recording. For active focus sprints, micro1 pays $20–$70+/hr—load any rate directly in your Live Earning timer.',
        suggestion: {
          label: '⏱️ Open Live Earning & Timer →',
          openShiftTimer: true,
          openShiftTimerTarget: 'live-earning',
        },
      };
    }

    // Q&A Daily Workflow 1: Shift & Live USD Earnings Timer guidance
    if (
      normalized.includes('how much did i earn') ||
      normalized.includes('track my shift') ||
      normalized.includes('track hours') ||
      normalized.includes('earnings timer')
    ) {
      return {
        matched: true,
        shouldAutoMinimize: false,
        reply:
          'You can track your active remote shift and watch your live USD earnings count up toward your daily goal in our Shift Timer.',
        suggestion: {
          label: '⏱️ Open Shift & USD Timer →',
          openShiftTimer: true,
        },
      };
    }

    // Q&A Daily Workflow 2: Job Application Pipeline Tracker guidance
    if (
      normalized.includes('track my jobs') ||
      normalized.includes('how many applications') ||
      normalized.includes('manage applications') ||
      normalized.includes('track applications')
    ) {
      return {
        matched: true,
        shouldAutoMinimize: false,
        reply:
          'Save any remote AI role in one click and track your status from Applied to Offer inside your local Application Tracker.',
        suggestion: {
          label: '📌 Open Application Tracker →',
          openTracker: true,
        },
      };
    }

    // Q&A Daily Workflow 3: 1-Click Prompt & Snippet Vault guidance
    if (
      normalized.includes('give me a prompt') ||
      normalized.includes('rlhf prompt') ||
      normalized.includes('saved prompts') ||
      normalized.includes('prompt template')
    ) {
      return {
        matched: true,
        shouldAutoMinimize: false,
        reply:
          'Grab ready-to-use RLHF rubrics, outreach templates, or pin your own daily snippets inside the 1-Click Prompt Vault.',
        suggestion: {
          label: '📋 Open Prompt Vault →',
          openPromptVault: true,
        },
      };
    }
    // Q&A Track 1: AI Agent Builder guidance
    if (
      normalized.includes('how to build ai agent') ||
      normalized.includes('how to build an ai agent') ||
      normalized.includes('how was zaragosa built') ||
      normalized.includes('build voice agent') ||
      normalized.includes('make money with ai')
    ) {
      return {
        matched: true,
        shouldAutoMinimize: false,
        reply:
          'You can master chat, voice, and live video AI agents in our 37-lesson Advanced AI Agent Builder track—designed for high-paying B2B contracts.',
        suggestion: {
          label: '✨ Start AI Agent Builder (37 Lessons) →',
          openTrack: 'ai-agent-builder',
        },
      };
    }

    // Q&A Track 2: Funnel Builder guidance
    if (
      normalized.includes('how to build a funnel') ||
      normalized.includes('how to build funnel') ||
      normalized.includes('landing page') ||
      normalized.includes('sales funnel') ||
      normalized.includes('get clients')
    ) {
      return {
        matched: true,
        shouldAutoMinimize: false,
        reply:
          'Learn how to design high-converting landing pages and sales funnels step by step in our 23-lesson Intermediate Funnel Builder track.',
        suggestion: {
          label: '✨ Start Funnel Builder (23 Lessons) →',
          openTrack: 'funnel-builder',
        },
      };
    }

    // Q&A 1: Resume guidance
    if (
      normalized.includes('how to build a resume') ||
      normalized.includes('how to make a resume') ||
      normalized.includes('resume tips') ||
      normalized.includes('make a cv') ||
      normalized.includes('cv tips')
    ) {
      return {
        matched: true,
        shouldAutoMinimize: false,
        reply:
          'Tailor your resume with clear AI evaluation keywords and quantified project metrics. You can build and export one for free in our browser-local Career Studio.',
        suggestion: {
          label: '📄 Open Career Studio →',
          targetTab: 'career-studio',
        },
      };
    }

    // Q&A 2: Interview guidance
    if (
      normalized.includes('how to pass interview') ||
      normalized.includes('how to pass an interview') ||
      normalized.includes('interview tips') ||
      normalized.includes('star method')
    ) {
      return {
        matched: true,
        shouldAutoMinimize: false,
        reply:
          'Use the STAR method (Situation, Task, Action, Result) to structure your remote AI assessment answers. Practice with real prompts inside Career Studio.',
        suggestion: {
          label: '🎯 Open Career Studio →',
          targetTab: 'career-studio',
        },
      };
    }

    // Q&A 3: Remote AI job search guidance
    if (
      normalized.includes('how to get remote ai job') ||
      normalized.includes('how to get an ai job') ||
      normalized.includes('how to get a remote job') ||
      normalized.includes('rlhf jobs') ||
      normalized.includes('find work')
    ) {
      return {
        matched: true,
        shouldAutoMinimize: false,
        reply:
          'Browse our remote AI and RLHF roles—every listing includes transparent USD hourly pay and direct employer links.',
        suggestion: {
          label: '💼 Browse Remote Jobs →',
          targetTab: 'jobs',
        },
      };
    }

    // Q&A 4: Freelance finance / invoicing / rate math guidance
    if (
      normalized.includes('how to track income') ||
      normalized.includes('invoice') ||
      normalized.includes('calculate rate')
    ) {
      return {
        matched: true,
        shouldAutoMinimize: false,
        reply:
          'Use our client-side Finance Desk to calculate your hourly USD freelance rates, log expenses, and generate clean invoices with zero signup.',
        suggestion: {
          label: '💰 Open Finance Desk →',
          targetTab: 'finance-docs',
        },
      };
    }

    // Q&A 5: Employer job posting / pricing guidance
    if (
      normalized.includes('how to post a job') ||
      normalized.includes('hire talent') ||
      normalized.includes('pricing')
    ) {
      return {
        matched: true,
        shouldAutoMinimize: false,
        reply:
          'You can submit a job listing or feature a Company Video Spotlight directly to remote AI specialists.',
        suggestion: {
          label: '🎥 Feature Your Company →',
          openPostJob: 'featured',
        },
      };
    }
  }

  // --- Direct Page, Daily Workflow, Curriculum Track & Modal Navigation Commands (Auto-Minimize after 800ms) ---

  // Daily Workflow 1: Shift Focus Timer & Live USD Earnings Counter
  if (
    normalized.includes('open timer') ||
    normalized.includes('start shift') ||
    normalized.includes('earnings counter') ||
    normalized.includes('live earning') ||
    normalized.includes('shift timer') ||
    normalized.includes('usd counter')
  ) {
    const targetTab = normalized.includes('live earning')
      ? 'live-earning'
      : 'productivity';
    if (callbacks.onOpenShiftTimer) {
      callbacks.onOpenShiftTimer(targetTab);
    } else {
      callbacks.onNavigateTab(targetTab);
    }
    return {
      matched: true,
      tab: targetTab,
      shouldAutoMinimize: true,
      reply: 'Opening your Shift Timer and Live USD Earnings Counter.',
    };
  }

  // Daily Workflow 2: Job Application Pipeline Tracker
  if (
    normalized.includes('open tracker') ||
    normalized.includes('my applications') ||
    normalized.includes('application tracker') ||
    normalized.includes('job tracker')
  ) {
    if (callbacks.onOpenApplicationTracker) {
      callbacks.onOpenApplicationTracker();
    } else {
      callbacks.onNavigateTab('career-studio');
    }
    return {
      matched: true,
      tab: 'career-studio',
      shouldAutoMinimize: true,
      reply: 'Opening your Job Application Tracker.',
    };
  }

  // Daily Workflow 3: 1-Click Prompt & Snippet Vault
  if (
    normalized.includes('open prompt vault') ||
    normalized.includes('prompt vault') ||
    normalized.includes('snippets') ||
    normalized.includes('my prompts')
  ) {
    if (callbacks.onOpenPromptVault) {
      callbacks.onOpenPromptVault();
    } else {
      callbacks.onNavigateTab('ai-assistants');
    }
    return {
      matched: true,
      tab: 'ai-assistants',
      shouldAutoMinimize: true,
      reply: 'Opening your Prompt and Snippet Vault.',
    };
  }

  // Daily Workflow 4: 20-20-20 Eye & Posture Break Timer
  if (
    normalized.includes('open break timer') ||
    normalized.includes('break timer') ||
    normalized.includes('eye strain') ||
    normalized.includes('20-20-20')
  ) {
    if (callbacks.onOpenHealthBreakTimer) {
      callbacks.onOpenHealthBreakTimer();
    } else {
      callbacks.onNavigateTab('health-weather');
    }
    return {
      matched: true,
      tab: 'health-weather',
      shouldAutoMinimize: true,
      reply:
        'Opening the 20-20-20 Eye & Posture Break Timer in Health & Lifestyle.',
    };
  }

  // Daily Workflow 5: Quick USD Invoice & 1099 Tax Set-Aside
  if (
    normalized.includes('open invoice') ||
    normalized.includes('tax estimator') ||
    normalized.includes('1099 tax')
  ) {
    if (callbacks.onOpenFinanceTaxInvoice) {
      callbacks.onOpenFinanceTaxInvoice();
    } else {
      callbacks.onNavigateTab('finance-docs');
    }
    return {
      matched: true,
      tab: 'finance-docs',
      shouldAutoMinimize: true,
      reply:
        'Opening Quick USD Invoice & 1099 Tax Set-Aside in Finance & Docs.',
    };
  }

  // Daily Workflow 6: B2B & SaaS Compliance Generators (ads.txt, robots.txt, privacy policy, cookie banner)
  if (
    normalized.includes('ads.txt') ||
    normalized.includes('ads txt') ||
    normalized.includes('adsense txt') ||
    normalized.includes('robots.txt') ||
    normalized.includes('robots txt') ||
    normalized.includes('privacy policy') ||
    normalized.includes('gdpr policy') ||
    normalized.includes('ccpa policy') ||
    normalized.includes('cookie banner') ||
    normalized.includes('cookie consent') ||
    normalized.includes('compliance generator') ||
    normalized.includes('compliance & web')
  ) {
    let targetGen: ComplianceGeneratorId = 'ads-txt';
    let label = 'ads.txt Generator';
    if (normalized.includes('robots.txt') || normalized.includes('robots txt')) {
      targetGen = 'robots-txt';
      label = 'robots.txt Builder';
    } else if (
      normalized.includes('privacy policy') ||
      normalized.includes('gdpr policy') ||
      normalized.includes('ccpa policy')
    ) {
      targetGen = 'privacy-policy';
      label = 'Privacy Policy Generator';
    } else if (
      normalized.includes('cookie banner') ||
      normalized.includes('cookie consent')
    ) {
      targetGen = 'cookie-banner';
      label = 'Cookie Consent Banner Generator';
    } else if (
      normalized.includes('compliance generator') ||
      normalized.includes('compliance & web')
    ) {
      targetGen = 'ads-txt';
      label = 'Compliance & Web Generators';
    }

    if (callbacks.onOpenDevToolsCompliance) {
      callbacks.onOpenDevToolsCompliance(targetGen);
    } else {
      callbacks.onNavigateTab('dev-tools');
    }
    return {
      matched: true,
      tab: 'dev-tools',
      shouldAutoMinimize: true,
      reply: `Opening ${label} inside Dev Tools.`,
    };
  }

  // Track 1: AI Agent Builder (37 Lessons)
  if (
    normalized.includes('open ai agent builder') ||
    normalized.includes('agent builder') ||
    normalized.includes('37 lessons')
  ) {
    if (callbacks.onOpenAcademyTrack) {
      callbacks.onOpenAcademyTrack('ai-agent-builder');
    } else {
      callbacks.onNavigateTab('va-academy');
    }
    return {
      matched: true,
      tab: 'va-academy',
      shouldAutoMinimize: true,
      reply:
        'Opening AI Agent Builder in VA Academy—37 advanced lessons on building chat, voice, and live video AI agents.',
    };
  }

  // Track 2: Funnel Builder (23 Lessons)
  if (
    normalized.includes('open funnel builder') ||
    normalized.includes('funnel builder') ||
    normalized.includes('23 lessons')
  ) {
    if (callbacks.onOpenAcademyTrack) {
      callbacks.onOpenAcademyTrack('funnel-builder');
    } else {
      callbacks.onNavigateTab('va-academy');
    }
    return {
      matched: true,
      tab: 'va-academy',
      shouldAutoMinimize: true,
      reply:
        'Opening Funnel Builder in VA Academy—23 intermediate lessons on high-converting landing pages and sales funnels.',
    };
  }

  // 14. Post a Job / Employer Spotlight Modal (checked before "jobs")
  if (
    normalized.includes('feature company') ||
    normalized.includes('video spotlight') ||
    normalized.includes('post a job') ||
    normalized.includes('post job') ||
    normalized.includes('employer') ||
    normalized.includes('spotlight') ||
    normalized.includes('featured')
  ) {
    const isVideoSpotlight =
      normalized.includes('feature company') ||
      normalized.includes('video spotlight');
    callbacks.onOpenPostJob(isVideoSpotlight ? 'video-spotlight' : 'featured');
    return {
      matched: true,
      openPostJob: true,
      shouldAutoMinimize: true,
      reply: isVideoSpotlight
        ? 'Opening the Company Video Spotlight submission form.'
        : 'Opening the Employer Job Spotlight form.',
    };
  }

  // 13. Workspace & Docs
  if (
    normalized.includes('workspace & docs') ||
    normalized.includes('workspace and docs') ||
    normalized.includes('workspace') ||
    normalized.includes('docs')
  ) {
    callbacks.onNavigateTab('workspace-studio');
    return {
      matched: true,
      tab: 'workspace-studio',
      shouldAutoMinimize: true,
      reply: 'Opening Workspace & Docs.',
      suggestion: getFollowUpSuggestion('workspace-studio'),
    };
  }

  // 2. Career Studio
  if (
    normalized.includes('career studio') ||
    normalized.includes('resume') ||
    normalized.includes('mock interview') ||
    normalized.includes('cover letter')
  ) {
    callbacks.onNavigateTab('career-studio');
    return {
      matched: true,
      tab: 'career-studio',
      shouldAutoMinimize: true,
      reply:
        'Opening Career Studio. You can build tailored resumes and practice mock interviews here.',
      suggestion: getFollowUpSuggestion('career-studio'),
    };
  }

  // 5. Finance Desk
  if (
    normalized.includes('finance desk') ||
    normalized.includes('finance') ||
    normalized.includes('invoice') ||
    normalized.includes('expense')
  ) {
    callbacks.onNavigateTab('finance-docs');
    return {
      matched: true,
      tab: 'finance-docs',
      shouldAutoMinimize: true,
      reply: 'Opening Finance Desk.',
      suggestion: getFollowUpSuggestion('finance-docs'),
    };
  }

  // 9. Video Academy
  if (
    normalized.includes('video academy') ||
    normalized.includes('videos')
  ) {
    callbacks.onNavigateTab('video-academy');
    return {
      matched: true,
      tab: 'video-academy',
      shouldAutoMinimize: true,
      reply: 'Launching Video Academy.',
    };
  }

  // 10. VA Academy
  if (
    normalized.includes('va academy') ||
    normalized.includes('virtual assistant')
  ) {
    callbacks.onNavigateTab('va-academy');
    return {
      matched: true,
      tab: 'va-academy',
      shouldAutoMinimize: true,
      reply: 'Opening VA Academy.',
    };
  }

  // 11. Security Vault
  if (
    normalized.includes('security vault') ||
    normalized.includes('security') ||
    normalized.includes('password')
  ) {
    callbacks.onNavigateTab('security-vault');
    return {
      matched: true,
      tab: 'security-vault',
      shouldAutoMinimize: true,
      reply: 'Opening Security Vault—everything stays browser-local.',
    };
  }

  // 12. 21 Briefings
  if (
    normalized.includes('21 briefings') ||
    normalized.includes('18 briefings') ||
    normalized.includes('briefings') ||
    normalized.includes('articles') ||
    normalized.includes('guides')
  ) {
    callbacks.onNavigateTab('editorial-briefings');
    return {
      matched: true,
      tab: 'editorial-briefings',
      shouldAutoMinimize: true,
      reply: 'Opening our 21 editorial briefings.',
    };
  }

  // 3. AI Tools
  if (
    normalized.includes('ai tools') ||
    normalized.includes('ai assistants')
  ) {
    callbacks.onNavigateTab('ai-assistants');
    return {
      matched: true,
      tab: 'ai-assistants',
      shouldAutoMinimize: true,
      reply: 'Launching the AI Tools directory.',
      suggestion: getFollowUpSuggestion('ai-assistants'),
    };
  }

  // 4. Dev Tools
  if (
    normalized.includes('dev tools') ||
    normalized.includes('developer')
  ) {
    callbacks.onNavigateTab('dev-tools');
    return {
      matched: true,
      tab: 'dev-tools',
      shouldAutoMinimize: true,
      reply: 'Opening Dev Tools.',
      suggestion: getFollowUpSuggestion('dev-tools'),
    };
  }

  // 6. Productivity
  if (normalized.includes('productivity')) {
    callbacks.onNavigateTab('productivity');
    return {
      matched: true,
      tab: 'productivity',
      shouldAutoMinimize: true,
      reply: 'Opening Productivity tools.',
    };
  }

  // 7. Health
  if (normalized.includes('health')) {
    callbacks.onNavigateTab('health-weather');
    return {
      matched: true,
      tab: 'health-weather',
      shouldAutoMinimize: true,
      reply: 'Opening the Health workspace.',
    };
  }

  // 8. Live Earning
  if (
    normalized.includes('live earning') ||
    normalized.includes('earning')
  ) {
    callbacks.onNavigateTab('live-earning');
    return {
      matched: true,
      tab: 'live-earning',
      shouldAutoMinimize: true,
      reply: 'Opening Live Earning.',
    };
  }

  // 1. Remote Jobs
  if (
    normalized.includes('remote jobs') ||
    normalized.includes('jobs') ||
    normalized.includes('rlhf') ||
    normalized.includes('hiring roles')
  ) {
    callbacks.onNavigateTab('jobs');
    return {
      matched: true,
      tab: 'jobs',
      shouldAutoMinimize: true,
      reply: 'Opening Remote Jobs with transparent USD pay.',
      suggestion: getFollowUpSuggestion('jobs'),
    };
  }

  return {
    matched: false,
    reply: '',
  };
}

export async function askGeminiFallback(
  userMessage: string,
  endpoint = '/api/zaragosa'
): Promise<{ reply: string; suggestion?: SuggestionChip }> {
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: userMessage,
        systemInstruction:
          'You are Zaragosa, the concise AI site copilot for PlanetAI Hub (planetaihub.com). Reply in 2 short sentences maximum and return an optional suggestedPage tag (one of: jobs, career-studio, finance-docs, ai-assistants, dev-tools, compliance-generators, productivity, health-weather, live-earning, video-academy, ai-agent-builder, funnel-builder, va-academy, security-vault, editorial-briefings, workspace-studio, post-job, shift-timer, application-tracker, prompt-vault) when a tool or track matches.',
      }),
    });

    if (!response.ok) {
      return {
        reply:
          "I couldn't reach the live Gemini Worker right now. Try asking me to open the Shift Timer, Application Tracker, Prompt Vault, or any tool below.",
      };
    }

    const data = (await response.json()) as {
      reply?: string;
      text?: string;
      suggestedPage?: string;
    };
    const answer = (data.reply || data.text || '').trim();
    const suggestion = mapSuggestedPageToChip(data.suggestedPage);

    if (answer) {
      return { reply: answer, suggestion };
    }

    return {
      reply:
        'Try asking me to open the Shift Timer, Application Tracker, Prompt Vault, Remote Jobs, or Career Studio.',
      suggestion,
    };
  } catch {
    return {
      reply:
        "I couldn't reach the live Gemini Worker right now. Try asking me to open the Shift Timer, Application Tracker, Prompt Vault, or any tool below.",
    };
  }
}

export const ZaragosaCopilot: React.FC<ZaragosaCopilotProps> = ({
  activeTab,
  onNavigateTab,
  onOpenPostJob,
  onOpenAcademyTrack,
  onOpenShiftTimer,
  onOpenApplicationTracker,
  onOpenPromptVault,
  onOpenHealthBreakTimer,
  onOpenFinanceTaxInvoice,
  onBrowseStarterRoles,
  onBrowseTier1Roles,
  onOpenWorkspaceWarmUp,
  onOpenTopTier1Drops,
  onOpenTeamClocks,
  onOpenDevToolsCompliance,
  geminiEndpoint = '/api/zaragosa',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [voiceNotice, setVoiceNotice] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [detectedTimeZone, setDetectedTimeZone] = useState('');
  const [activeReminders, setActiveReminders] = useState<ReminderItem[]>(() =>
    getActiveReminders()
  );

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const initializedGreetingRef = useRef(false);
  const autoMinimizeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setActiveReminders(getActiveReminders());
    return subscribeActiveReminders(setActiveReminders);
  }, []);

  const speechRecognitionSupported = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const win = window as BrowserSpeechWindow;
    return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
  }, []);

  const speakReply = (text: string) => {
    if (isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const plainText = text.replace(/\*\*/g, '');
      const utterance = new SpeechSynthesisUtterance(plainText);
      utterance.rate = 1.03;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore synthesis errors in restricted environments
    }
  };

  useEffect(() => {
    if (!isOpen || initializedGreetingRef.current) return;
    initializedGreetingRef.current = true;
    const { greeting, timeZone, showMobileTip } = getTimeAwareGreeting();
    setDetectedTimeZone(timeZone);

    const initialMessages: ChatMessage[] = [
      {
        id: 'zaragosa-greeting',
        role: 'assistant',
        text: showMobileTip
          ? `${greeting} Tip: Tap the mic button to navigate hands-free.`
          : greeting,
      },
    ];
    setMessages(initialMessages);
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking, isOpen]);

  const clearAutoMinimizeTimer = () => {
    if (autoMinimizeTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(autoMinimizeTimerRef.current);
      autoMinimizeTimerRef.current = null;
    }
  };

  const scheduleAutoMinimize = () => {
    if (typeof window === 'undefined') return;
    clearAutoMinimizeTimer();
    autoMinimizeTimerRef.current = window.setTimeout(() => {
      autoMinimizeTimerRef.current = null;
      setIsOpen(false);
    }, 800);
  };

  useEffect(() => {
    return () => {
      clearAutoMinimizeTimer();
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  };

  const processUserQuery = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setVoiceNotice('');

    const commandResult = executeSiteCommand(trimmed, {
      onNavigateTab,
      onOpenPostJob,
      onOpenAcademyTrack,
      onOpenShiftTimer,
      onOpenApplicationTracker,
      onOpenPromptVault,
      onOpenHealthBreakTimer,
      onOpenFinanceTaxInvoice,
      onBrowseStarterRoles,
      onBrowseTier1Roles,
      onOpenWorkspaceWarmUp,
      onOpenTopTier1Drops,
      onOpenTeamClocks,
      onOpenDevToolsCompliance,
    });

    if (commandResult.matched) {
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: commandResult.reply,
        suggestion: commandResult.suggestion,
        suggestions: commandResult.suggestions,
        showRemindersCard: commandResult.showRemindersCard,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      speakReply(commandResult.reply);
      if (commandResult.shouldAutoMinimize) {
        scheduleAutoMinimize();
      }
      return;
    }

    setIsThinking(true);
    const fallbackResult = await askGeminiFallback(trimmed, geminiEndpoint);
    setIsThinking(false);

    const fallbackMsg: ChatMessage = {
      id: `a-${Date.now() + 2}`,
      role: 'assistant',
      text: fallbackResult.reply,
      suggestion: fallbackResult.suggestion,
    };
    setMessages((prev) => [...prev, fallbackMsg]);
    speakReply(fallbackResult.reply);
  };

  const handleSuggestionClick = (chip: SuggestionChip) => {
    const labelClean = chip.label.replace(/\s*→$/, '');

    if (chip.openDevToolsCompliance || chip.openComplianceGenerator) {
      const targetGen = chip.openComplianceGenerator || 'ads-txt';
      if (onOpenDevToolsCompliance) {
        onOpenDevToolsCompliance(targetGen);
      } else {
        onNavigateTab('dev-tools');
      }
      const reply = 'Opening Compliance & Web Generators in Dev Tools.';
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', text: labelClean },
        { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply },
      ]);
      speakReply(reply);
      scheduleAutoMinimize();
      return;
    }

    if (chip.openTeamClocksTarget) {
      if (onOpenTeamClocks) {
        onOpenTeamClocks(chip.openTeamClocksTarget);
      } else {
        onNavigateTab(chip.openTeamClocksTarget);
      }
      const reply =
        chip.openTeamClocksTarget === 'live-earning'
          ? 'Opening Live Tier-1 Client Clocks in Live Earning.'
          : 'Opening Live Tier-1 Client Clocks in Productivity.';
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', text: labelClean },
        { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply },
      ]);
      speakReply(reply);
      scheduleAutoMinimize();
      return;
    }

    if (chip.openTopTier1Drops) {
      if (onOpenTopTier1Drops) {
        onOpenTopTier1Drops();
      } else {
        onNavigateTab('jobs');
      }
      const reply = "Opening Today's Top 3 US / CA / UK Drops in Remote Jobs.";
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', text: labelClean },
        { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply },
      ]);
      speakReply(reply);
      scheduleAutoMinimize();
      return;
    }

    if (chip.openWorkspaceWarmUp) {
      if (onOpenWorkspaceWarmUp) {
        onOpenWorkspaceWarmUp();
      } else {
        onNavigateTab('workspace-studio');
      }
      const reply =
        'Opening the 1-Minute Daily AI Evaluator Warm-Up in Workspace Studio.';
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', text: labelClean },
        { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply },
      ]);
      speakReply(reply);
      scheduleAutoMinimize();
      return;
    }

    if (chip.browseTier1Roles) {
      if (onBrowseTier1Roles) {
        onBrowseTier1Roles();
      } else {
        onNavigateTab('jobs');
      }
      const reply =
        'Opening Remote Jobs filtered for US, Canada & UK roles.';
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: 'user',
          text: labelClean,
        },
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: reply,
        },
      ]);
      speakReply(reply);
      scheduleAutoMinimize();
      return;
    }

    if (chip.browseStarterRoles) {
      if (onBrowseStarterRoles) {
        onBrowseStarterRoles();
      } else {
        onNavigateTab('jobs');
      }
      const reply =
        'Opening Starter ($6–$14/hr) and No Experience Required remote roles.';
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: 'user',
          text: labelClean,
        },
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: reply,
        },
      ]);
      speakReply(reply);
      scheduleAutoMinimize();
      return;
    }

    if (chip.openHealthBreakTimer) {
      if (onOpenHealthBreakTimer) {
        onOpenHealthBreakTimer();
      } else {
        onNavigateTab('health-weather');
      }
      const reply =
        'Opening the 20-20-20 Eye & Posture Break Timer in Health & Lifestyle.';
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: 'user',
          text: labelClean,
        },
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: reply,
        },
      ]);
      speakReply(reply);
      scheduleAutoMinimize();
      return;
    }

    if (chip.openFinanceTaxInvoice) {
      if (onOpenFinanceTaxInvoice) {
        onOpenFinanceTaxInvoice();
      } else {
        onNavigateTab('finance-docs');
      }
      const reply =
        'Opening Quick USD Invoice & 1099 Tax Set-Aside in Finance & Docs.';
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: 'user',
          text: labelClean,
        },
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: reply,
        },
      ]);
      speakReply(reply);
      scheduleAutoMinimize();
      return;
    }

    if (chip.openShiftTimer) {
      const targetTab = chip.openShiftTimerTarget || 'productivity';
      if (onOpenShiftTimer) {
        onOpenShiftTimer(targetTab);
      } else {
        onNavigateTab(targetTab);
      }
      const reply =
        targetTab === 'live-earning'
          ? 'Opening Live Earning and your Shift Timer.'
          : 'Opening your Shift Timer and Live USD Earnings Counter.';
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: 'user',
          text: labelClean,
        },
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: reply,
        },
      ]);
      speakReply(reply);
      scheduleAutoMinimize();
      return;
    }

    if (chip.openTracker) {
      if (onOpenApplicationTracker) {
        onOpenApplicationTracker();
      } else {
        onNavigateTab('career-studio');
      }
      const reply = 'Opening your Job Application Tracker.';
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: 'user',
          text: labelClean,
        },
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: reply,
        },
      ]);
      speakReply(reply);
      scheduleAutoMinimize();
      return;
    }

    if (chip.openPromptVault) {
      if (onOpenPromptVault) {
        onOpenPromptVault();
      } else {
        onNavigateTab('ai-assistants');
      }
      const reply = 'Opening your Prompt and Snippet Vault.';
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: 'user',
          text: labelClean,
        },
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: reply,
        },
      ]);
      speakReply(reply);
      scheduleAutoMinimize();
      return;
    }

    if (chip.openTrack) {
      if (onOpenAcademyTrack) {
        onOpenAcademyTrack(chip.openTrack);
      } else {
        onNavigateTab('va-academy');
      }
      const reply =
        chip.openTrack === 'ai-agent-builder'
          ? 'Opening AI Agent Builder in VA Academy—37 advanced lessons on building chat, voice, and live video AI agents.'
          : 'Opening Funnel Builder in VA Academy—23 intermediate lessons on high-converting landing pages and sales funnels.';
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: 'user',
          text: labelClean,
        },
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: reply,
        },
      ]);
      speakReply(reply);
      scheduleAutoMinimize();
      return;
    }

    if (chip.openPostJob) {
      onOpenPostJob(chip.openPostJob);
      const reply = 'Opening the Employer Job Spotlight form.';
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}`,
          role: 'user',
          text: labelClean,
        },
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: reply,
        },
      ]);
      speakReply(reply);
      scheduleAutoMinimize();
      return;
    }

    if (!chip.targetTab) return;

    onNavigateTab(chip.targetTab);
    const reply =
      chip.targetTab === 'career-studio'
        ? 'Opening Career Studio. You can build tailored resumes and practice mock interviews here.'
        : chip.targetTab === 'jobs'
        ? 'Opening Remote Jobs with transparent USD pay.'
        : chip.targetTab === 'finance-docs'
        ? 'Opening Finance Desk.'
        : chip.targetTab === 'editorial-briefings'
        ? 'Opening our 21 editorial briefings.'
        : chip.targetTab === 'workspace-studio'
        ? 'Opening Workspace & Docs.'
        : chip.targetTab === 'security-vault'
        ? 'Opening Security Vault—everything stays browser-local.'
        : `Opening ${labelClean}.`;

    const nextSuggestion = getFollowUpSuggestion(chip.targetTab);
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: 'user',
        text: labelClean,
      },
      {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: reply,
        suggestion: nextSuggestion,
      },
    ]);
    speakReply(reply);
    scheduleAutoMinimize();
  };

  const handleToggleVoice = () => {
    if (!speechRecognitionSupported || typeof window === 'undefined') {
      setVoiceNotice(
        'Voice input is not supported in this browser. Type a command below instead.'
      );
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const win = window as BrowserSpeechWindow;
      const RecognitionCtor =
        win.SpeechRecognition || win.webkitSpeechRecognition;
      if (!RecognitionCtor) {
        setVoiceNotice(
          'Voice input is not supported in this browser. Type a command below instead.'
        );
        return;
      }

      const recognition = new RecognitionCtor();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onstart = () => {
        setVoiceNotice('');
        setIsListening(true);
      };

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() || '';
        setIsListening(false);
        if (transcript) {
          void processUserQuery(transcript);
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setVoiceNotice(
            'Microphone access was denied. Enable mic permissions or type your command.'
          );
        } else if (event.error !== 'aborted') {
          setVoiceNotice('Could not hear clearly. Please tap the mic or type.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNotice(
        'Voice recognition could not start. Please type your command below.'
      );
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  return (
    <>
      {/* Minimized Floating Orb */}
      <div className={`no-print pointer-events-auto visible opacity-100 fixed ${activeTab === 'jobs' ? 'bottom-24' : 'bottom-5'} right-4 z-[9999] flex items-center sm:bottom-6 sm:right-6`}>
        <button
          type="button"
          onClick={() => {
            clearAutoMinimizeTimer();
            setIsOpen((prev) => !prev);
          }}
          aria-label="Open Zaragosa AI Site Copilot"
          className="inline-flex h-12 w-12 sm:w-auto sm:max-w-fit items-center justify-center gap-2 whitespace-nowrap rounded-full bg-blue-600 px-0 text-xs font-semibold text-white shadow-2xl shadow-blue-600/55 transition-all hover:scale-[1.02] hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:h-auto sm:gap-2.5 sm:px-4 sm:py-3"
        >
          <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15">
            <Mic className="h-3.5 w-3.5 text-white" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-blue-600 bg-emerald-400"
            />
          </span>
          <span className="hidden font-display tracking-tight sm:inline">Ask Zaragosa</span>
          <ZaragosaPlanetSparkleIcon className="hidden h-3.5 w-3.5 shrink-0 text-blue-100 sm:block" />
        </button>
      </div>

      {/* Expanded Assistant Drawer */}
      {isOpen && (
        <aside
          aria-label="Zaragosa AI Site Copilot"
          className={`no-print pointer-events-auto visible opacity-100 fixed ${activeTab === 'jobs' ? 'bottom-24' : 'bottom-5'} right-3 left-3 z-[9999] flex h-[min(560px,70dvh)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xl sm:left-auto sm:right-6 sm:w-[400px] sm:h-[min(620px,calc(100dvh-6rem))] sm:bottom-6`}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-1.5 border-b border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                <ZaragosaPlanetSparkleIcon className="h-4 w-4" />
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h2 className="font-display text-sm font-bold text-slate-900">
                    Zaragosa
                  </h2>
                  <span className="rounded-md border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                    Copilot
                  </span>
                </div>
                <p className="text-[11px] leading-tight text-slate-500">
                  {detectedTimeZone ? `${detectedTimeZone} · ` : ''}
                  {activeTab
                    .split('-')
                    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Unmute Zaragosa voice' : 'Mute Zaragosa voice'}
                title={isMuted ? 'Unmute voice replies' : 'Mute voice replies'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4 text-blue-600" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAutoMinimizeTimer();
                  setIsOpen(false);
                }}
                aria-label="Minimize Zaragosa Copilot"
                title="Minimize"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAutoMinimizeTimer();
                  setIsOpen(false);
                }}
                aria-label="Close Zaragosa Copilot"
                title="Close"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-white px-3.5 pt-3.5 pb-3">
            {(Array.isArray(messages) ? messages : []).map((msg) => {
              const safeReminders = Array.isArray(activeReminders)
                ? activeReminders
                : [];
              const msgChips =
                Array.isArray(msg.suggestions) && msg.suggestions.length > 0
                  ? msg.suggestions
                  : msg.suggestion
                  ? [msg.suggestion]
                  : [];
              return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-900'
                  }`}
                >
                  {renderFormattedText(msg.text)}
                </div>

                {msg.showRemindersCard && (
                  <div className="mt-2 w-[92%] rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs space-y-2">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-800">
                        <Bell className="h-3 w-3 text-[#2563EB]" aria-hidden="true" />
                        Active Reminders ({safeReminders.length})
                      </span>
                      {safeReminders.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            clearAllReminders();
                            setActiveReminders([]);
                            setMessages((prev) => [
                              ...prev,
                              {
                                id: `a-clr-${Date.now()}`,
                                role: 'assistant',
                                text: 'All active browser reminders cleared.',
                              },
                            ]);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Clear All</span>
                        </button>
                      )}
                    </div>

                    {safeReminders.length === 0 ? (
                      <p className="text-[11px] text-slate-500">
                        No pending reminders scheduled.
                      </p>
                    ) : (
                      <ul className="space-y-1.5">
                        {safeReminders.map((rem) => (
                          <li
                            key={rem.id}
                            className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[11px] font-semibold text-slate-800">
                                {rem.title}
                              </p>
                              <p className="text-[10px] text-slate-500">
                                Due {formatReminderRemaining(rem.dueAtMs)}
                                {rem.source ? ` · ${rem.source}` : ''}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setActiveReminders(removeReminder(rem.id))}
                              aria-label={`Delete reminder ${rem.title}`}
                              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-200 hover:text-rose-600"
                            >
                              <X className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {msgChips.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {msgChips.map((chip, idx) => (
                      <button
                        key={`${msg.id}-chip-${idx}`}
                        type="button"
                        onClick={() => handleSuggestionClick(chip)}
                        className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                      >
                        <span>{chip.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              );
            })}

            {isThinking && (
              <div className="flex items-start">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-500">
                  Thinking...
                </div>
              </div>
            )}

            {voiceNotice && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
                {voiceNotice}
              </p>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick-Action 2x2 Grid + Input Bar */}
          <div className="shrink-0 border-t border-slate-200 bg-slate-50">
            <a
              href="mailto:team@planetaihub.com"
              className="block px-3.5 pt-2 text-right text-xs font-semibold text-blue-700 hover:underline"
            >
              Email the team
            </a>
            <div className="grid grid-cols-2 gap-2 px-3.5 py-2.5">
              {QUICK_ACTION_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => void processUserQuery(chip.command)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 transition-all"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void processUserQuery(inputValue);
              }}
              className="flex items-center gap-2 px-3.5 pb-3.5 pt-2"
            >
              <button
                type="button"
                onClick={handleToggleVoice}
                aria-label={isListening ? 'Stop voice listening' : 'Start voice command'}
                aria-pressed={isListening}
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm transition-all ${
                  isListening
                    ? 'animate-pulse bg-rose-600 ring-4 ring-rose-500/25'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isListening ? (
                  <MicOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Mic className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={
                  isListening
                    ? 'Listening...'
                    : 'Ask or say a tool name...'
                }
                aria-label="Ask Zaragosa or enter a navigation command"
                className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
              />

              <button
                type="submit"
                disabled={!inputValue.trim() || isThinking}
                aria-label="Send message to Zaragosa"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-45"
              >
                {inputValue.trim() ? (
                  <Send className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </form>
          </div>
        </aside>
      )}
    </>
  );
};
