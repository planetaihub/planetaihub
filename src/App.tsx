/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  FileText,
  PlayCircle,
  Wallet,
} from 'lucide-react';
import { CompanyMarquee } from './components/CompanyMarquee';
import { DedicatedSuitePage } from './components/DedicatedSuitePage';
import { EditorialBriefings } from './components/EditorialBriefings';
import { FocusedPrepWorkspace } from './components/FocusedPrepWorkspace';
import { Footer, type LegalModalType } from './components/Footer';
import { HeroSpotlightShowcase } from './components/HeroSpotlightShowcase';
import { HilltopBanner } from './components/HilltopBanner';
import { InstallAppModal } from './components/InstallAppModal';
import { Navigation, TABS } from './components/Navigation';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PostJobModal, type PostJobTier } from './components/PostJobModal';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { ReminderToastHost } from './components/ReminderToastHost';
import { ShareToast } from './components/ShareToast';
import {
  AIAssistantsTab,
  type AIAssistantViewMode,
} from './components/tabs/AIAssistantsTab';
import { CareerStudioTab } from './components/tabs/CareerStudioTab';
import { DevToolsTab } from './components/tabs/DevToolsTab';
import type { DevToolsExternalTrigger } from './components/tabs/devtools/B2BCloudWebSuite';
import type { ComplianceGeneratorId } from './components/tabs/devtools/ComplianceGenerators';
import { FinanceDocsTab } from './components/tabs/FinanceDocsTab';
import type { LegalToolId } from './components/tabs/finance/LegalInsuranceSuite';
import {
  HealthWeatherTab,
  type HealthToolId,
} from './components/tabs/HealthWeatherTab';
import {
  JobsBoard,
  type JobsSearchTriggerPayload,
} from './components/tabs/JobsBoard';
import { LiveEarningTab } from './components/tabs/LiveEarningTab';
import {
  ProductivityTab,
  type ProductivityToolId,
} from './components/tabs/ProductivityTab';
import { VideoAcademyTab } from './components/tabs/VideoAcademyTab';
import {
  VaAcademyTab,
  type CurriculumTrackId,
} from './components/tabs/VaAcademyTab';
import { SecurityVaultTab } from './components/tabs/SecurityVaultTab';
import { WorkspaceStudioTab } from './components/tabs/WorkspaceStudioTab';
import { ZaragosaCopilot } from './components/ZaragosaCopilot';
import { REMOTE_JOBS, resolvePrepVideoForJob } from './data/jobs';
import type {
  ApplicationStatus,
  JobListing,
  SpotlightVideoConfig,
  TabId,
  TrackedJobEntry,
} from './types';
import {
  buildJobPrepPayload,
  type CareerPrepPayload,
  type CareerToolId,
} from './utils/careerPrepTemplates';
import {
  STORAGE_KEYS,
  loadJobNotes,
  loadSavedJobIds,
  loadTrackedJobs,
  readJson,
  saveJobNote,
  saveSavedJobIds,
  saveTrackedJobs,
  writeJson,
} from './utils/storage';

export const SOCIAL_LINKS = {
  website: 'https://planetaihub.com',
  youtube: 'https://youtube.com/@planetaihub',
  x: 'https://x.com/planetaihub',
  facebook: 'https://www.facebook.com/planetaihub',
  tiktok: 'https://www.tiktok.com/@planetai_hub',
} as const;

const SUITE_SEO_DATA: Record<TabId, { title: string; description: string }> = {
  jobs: {
    title: 'PlanetAI Hub — Remote AI Jobs & USD Tech Careers',
    description:
      'Curated remote AI, RLHF, prompt engineering, voice AI, and software engineering roles with transparent USD pay bands and direct ATS links.',
  },
  'career-studio': {
    title: 'Remote Career Studio — Resume Builder & Interview Prep | PlanetAI Hub',
    description:
      'Free ATS-friendly resume builder with photo upload, STAR method interview prep, AI rubric scoring, and custom email drafter.',
  },
  'ai-assistants': {
    title: 'Curated AI Assistants & Developer Copilots | PlanetAI Hub',
    description:
      'Explore cutting-edge AI assistants, coding copilots, and voice synthesis utilities for remote workflows.',
  },
  'dev-tools': {
    title: 'B2B Cloud Egress Estimator & Developer Utilities | PlanetAI Hub',
    description:
      'Free cloud egress and storage cost estimator, offline JWT token inspector, JSON/YAML formatter, and visual cron schedule simulator.',
  },
  'finance-docs': {
    title: 'Freelance Finance Desk & Remote Insurance Estimator | PlanetAI Hub',
    description:
      'USD contractor business insurance estimator, W-2 vs 1099 true-rate comparator, contract late-fee calculator, and printable invoices.',
  },
  productivity: {
    title: 'Remote Productivity Workspace & Focus Suite | PlanetAI Hub',
    description:
      'Pomodoro focus timer, ambient workspace background audio, offline notes, calendar events, and contractor calculators.',
  },
  'health-weather': {
    title: 'Remote Ergonomics & Digital Wellness Hub | PlanetAI Hub',
    description:
      'Desk ergonomics guide, 20-20-20 screen break timers, BMI vitals tracker, and real-time local weather forecasts.',
  },
  'live-earning': {
    title: 'Live Remote Earning Opportunities & Microtasks | PlanetAI Hub',
    description:
      'Verified remote microtasking, AI data labeling contracts, voice recording jobs, and daily payout opportunities worldwide.',
  },
  'video-academy': {
    title: 'PlanetAI Video Academy — Remote AI Interview Masterclasses | PlanetAI Hub',
    description:
      'Curated video masterclasses on passing AI screening rounds, STAR behavioral interviews, and RLHF grading benchmarks.',
  },
  'va-academy': {
    title: 'Virtual Assistant Academy & Remote Ops Certification | PlanetAI Hub',
    description:
      'Comprehensive training pathways, SOP templates, and toolkits for remote virtual assistants and operations specialists.',
  },
  'security-vault': {
    title: 'Client-Side Security Vault & Password Generator | PlanetAI Hub',
    description:
      'Zero-knowledge password generator, cryptographic entropy meter, and AES-encrypted local storage for remote credentials.',
  },
  'editorial-briefings': {
    title: '21 Editorial AI Briefings & Remote Work Field Notes | PlanetAI Hub',
    description:
      'Deep-dive editorial guides covering RLHF evaluation rubrics, studio voice acoustics, structured prompt schemas, and remote USD, CAD & GBP contractor math.',
  },
  'workspace-studio': {
    title: 'Workspace & Docs Studio — Notion, Trello, ClickUp & Canva Tools | PlanetAI Hub',
    description:
      'Browser-local Notion workspace builder, Trello kanban board, ClickUp sprint planner, GoHighLevel CRM, Monday grid, Canva banner studio, Docs, Sheets & Slides.',
  },
};

interface RouteResolution {
  tab: TabId;
  isBriefing?: boolean;
}

const normalizeRouteToTab = (routeCandidate: string): RouteResolution => {
  const clean = routeCandidate
    .replace(/^#\/?/, '')
    .replace(/^\/+/, '')
    .toLowerCase()
    .split('?')[0];

  if (clean === 'editorial-briefings' || clean === 'briefings') {
    return { tab: 'editorial-briefings', isBriefing: true };
  }

  if (
    clean.startsWith('dev-tools') ||
    clean === 'b2b-utilities' ||
    clean === 'cloud-cost' ||
    clean === 'jwt-codec' ||
    clean === 'json-yaml' ||
    clean === 'cron-builder' ||
    clean === 'compliance' ||
    clean === 'ads-txt' ||
    clean === 'robots-txt' ||
    clean === 'privacy-policy-generator' ||
    clean === 'cookie-banner'
  ) {
    return { tab: 'dev-tools' };
  }

  if (
    clean.startsWith('finance-docs') ||
    clean === 'insurance' ||
    clean === 'w2-vs-1099' ||
    clean === 'contract-terms'
  ) {
    return { tab: 'finance-docs' };
  }

  if (clean.startsWith('career-studio') || clean === 'career') {
    return { tab: 'career-studio' };
  }

  if (clean.startsWith('ai-assistants') || clean === 'ai') {
    return { tab: 'ai-assistants' };
  }

  if (clean.startsWith('video-academy') || clean === 'academy') {
    return { tab: 'video-academy' };
  }

  if (clean.startsWith('va-academy')) {
    return { tab: 'va-academy' };
  }

  if (clean.startsWith('security-vault') || clean === 'security') {
    return { tab: 'security-vault' };
  }

  if (clean.startsWith('productivity')) {
    return { tab: 'productivity' };
  }

  if (clean.startsWith('health-weather') || clean === 'health') {
    return { tab: 'health-weather' };
  }

  if (clean.startsWith('live-earning') || clean === 'earning') {
    return { tab: 'live-earning' };
  }

  if (clean.startsWith('workspace-studio') || clean === 'workspace' || clean === 'studio') {
    return { tab: 'workspace-studio' };
  }

  return { tab: 'jobs' };
};

const resolveInitialTab = (): TabId => {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('briefing')) {
      return 'editorial-briefings';
    }
    const path = window.location.pathname.replace(/^\/+/, '');
    const hash = window.location.hash.replace(/^#\/?/, '');
    const queryTab = params.get('tab');
    const candidate = path || queryTab || hash;
    return normalizeRouteToTab(candidate).tab;
  }
  return 'jobs';
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>(resolveInitialTab);
  const [jobViewMode, setJobViewMode] = useState<'all' | 'saved' | 'tracker'>(
    'all'
  );
  const [savedJobIds, setSavedJobIds] = useState<string[]>(() =>
    loadSavedJobIds()
  );
  const [trackedJobs, setTrackedJobs] = useState<TrackedJobEntry[]>(() =>
    loadTrackedJobs()
  );
  const [postedJobs, setPostedJobs] = useState<JobListing[]>(() =>
    readJson<JobListing[]>(STORAGE_KEYS.POSTED_JOBS, [])
  );
  const [jobNotes, setJobNotes] = useState<Record<string, string>>(() =>
    loadJobNotes()
  );
  const [isPostJobOpen, setIsPostJobOpen] = useState(false);
  const [postJobInitialTier, setPostJobInitialTier] =
    useState<PostJobTier>('featured');
  const [spotlightConfig, setSpotlightConfig] =
    useState<SpotlightVideoConfig | null>(() =>
      readJson<SpotlightVideoConfig | null>(STORAGE_KEYS.SPOTLIGHT_VIDEO, null)
    );
  const [careerPrepPayload, setCareerPrepPayload] =
    useState<CareerPrepPayload | null>(null);
  const [focusedPrep, setFocusedPrep] = useState<CareerPrepPayload | null>(null);
  const [academySessionTrigger, setAcademySessionTrigger] = useState<{
    id: string;
    nonce: number;
  } | null>(null);
  const [academyTrackTrigger, setAcademyTrackTrigger] = useState<{
    trackId: CurriculumTrackId;
    nonce: number;
  } | null>(null);
  const [productivityToolTrigger, setProductivityToolTrigger] = useState<{
    tool: ProductivityToolId;
    nonce: number;
  } | null>(null);
  const [aiModeTrigger, setAiModeTrigger] = useState<{
    mode: AIAssistantViewMode;
    nonce: number;
  } | null>(null);
  const [briefingTrigger, setBriefingTrigger] = useState<{
    id: string;
    nonce: number;
  } | null>(null);
  const [healthToolTrigger, setHealthToolTrigger] = useState<{
    tool: HealthToolId;
    nonce: number;
  } | null>(null);
  const [financeLegalToolTrigger, setFinanceLegalToolTrigger] = useState<{
    tool: LegalToolId;
    nonce: number;
  } | null>(null);
  const [devToolsTrigger, setDevToolsTrigger] =
    useState<DevToolsExternalTrigger | null>(null);
  const [jobsSearchTrigger, setJobsSearchTrigger] =
    useState<JobsSearchTriggerPayload | null>(null);
  const [legalModal, setLegalModal] = useState<LegalModalType>(() => {
    if (typeof window !== 'undefined') {
      const m = new URLSearchParams(window.location.search).get('modal');
      if (m === 'about' || m === 'contact' || m === 'privacy' || m === 'terms') {
        return m;
      }
    }
    return null;
  });

  // Inject Monetag ad zone script once on mount (guarded against React StrictMode / re-renders)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (document.querySelector('script[data-zone="12395736"]')) return;

    const script = document.createElement('script');
    script.src = 'https://nap5k.com/tag.min.js';
    script.setAttribute('data-zone', '12395736');
    script.async = true;
    (document.body || document.head).appendChild(script);
  }, []);

  // Keep dynamically styled Monetag In-Page Push containers anchored in the bottom-right corner
  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    const MONETAG_SELECTOR =
      'iframe[src*="monetag"], iframe[src*="nap5k"], iframe[id*="pf-"], div[id*="pf-"], div[class*="pf-"], div[data-zone="12395736"]';

    const isProtectedElement = (el: HTMLElement): boolean => {
      const id = el.id || '';
      if (
        id === 'root' ||
        id.startsWith('google_') ||
        id.startsWith('aswift_') ||
        id.startsWith('gpt_')
      ) {
        return true;
      }
      const cls = typeof el.className === 'string' ? el.className : '';
      if (cls.includes('adsbygoogle')) {
        return true;
      }
      if (el instanceof HTMLIFrameElement) {
        const src = el.src || '';
        if (
          src.includes('googlesyndication') ||
          src.includes('doubleclick') ||
          src.includes('googleadservices') ||
          src.includes('adtrafficquality') ||
          src.includes('massivesalad')
        ) {
          return true;
        }
      }
      if (el.closest('.adsbygoogle, [aria-label="Advertisement"]')) {
        return true;
      }
      if (el.closest('#root') && !el.matches(MONETAG_SELECTOR)) {
        return true;
      }
      return false;
    };

    const applyBottomRightPosition = (el: HTMLElement) => {
      const targetStyles: Array<[string, string]> = [
        ['top', 'auto'],
        ['bottom', '85px'],
        ['right', '16px'],
        ['z-index', '30'],
      ];
      for (const [prop, val] of targetStyles) {
        if (
          el.style.getPropertyValue(prop) !== val ||
          el.style.getPropertyPriority(prop) !== 'important'
        ) {
          el.style.setProperty(prop, val, 'important');
        }
      }
    };

    const inspectAndRepositionElement = (el: Element) => {
      if (!(el instanceof HTMLElement)) return;
      if (isProtectedElement(el)) return;

      const isExplicitMonetag = el.matches(MONETAG_SELECTOR);
      const computed = window.getComputedStyle(el);
      if (computed.position !== 'fixed') return;

      if (isExplicitMonetag) {
        applyBottomRightPosition(el);
        return;
      }

      if (
        el.parentElement === document.body ||
        el.parentElement === document.documentElement
      ) {
        const topVal = parseFloat(computed.top);
        const rightVal = parseFloat(computed.right);
        const rect = el.getBoundingClientRect();
        const isNearTopRight =
          ((!Number.isNaN(topVal) && topVal >= 0 && topVal < 160) ||
            (rect.top >= 0 && rect.top < 160)) &&
          ((!Number.isNaN(rightVal) && rightVal >= 0 && rightVal < 220) ||
            rect.right > window.innerWidth - 460) &&
          rect.width > 0 &&
          rect.width < window.innerWidth * 0.9 &&
          rect.height > 0 &&
          rect.height < 420;

        if (isNearTopRight) {
          applyBottomRightPosition(el);
        }
      }
    };

    const scanSubtree = (node: Node) => {
      if (!(node instanceof HTMLElement)) return;
      if (node.id !== 'root' && (!node.closest('#root') || node.matches(MONETAG_SELECTOR))) {
        inspectAndRepositionElement(node);
      }
      node.querySelectorAll(MONETAG_SELECTOR).forEach(inspectAndRepositionElement);
    };

    if (document.body) {
      Array.from(document.body.children).forEach(scanSubtree);
    }
    Array.from(document.documentElement.children).forEach((child) => {
      if (child !== document.body && child !== document.head) {
        scanSubtree(child);
      }
    });

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach(scanSubtree);
        } else if (mutation.type === 'attributes') {
          const target = mutation.target;
          if (
            target instanceof HTMLElement &&
            target.id !== 'root' &&
            (!target.closest('#root') || target.matches(MONETAG_SELECTOR))
          ) {
            inspectAndRepositionElement(target);
          }
        }
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class'],
    });

    return () => observer.disconnect();
  }, []);

  // Synchronize document title, meta descriptions, and clean canonical links per active suite
  useEffect(() => {
    const seo = SUITE_SEO_DATA[activeTab];
    if (!seo) return;

    document.title = seo.title;

    const setMeta = (attr: string, key: string, value: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    setMeta('name', 'description', seo.description);
    setMeta('property', 'og:title', seo.title);
    setMeta('property', 'og:description', seo.description);
    setMeta('name', 'twitter:title', seo.title);
    setMeta('name', 'twitter:description', seo.description);

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      const origin =
        typeof window !== 'undefined' &&
        window.location.origin &&
        window.location.origin !== 'null'
          ? window.location.origin
          : 'https://planetaihub.com';

      const currentPath =
        typeof window !== 'undefined' && window.location.pathname !== '/'
          ? window.location.pathname
          : activeTab === 'jobs'
          ? '/'
          : `/${activeTab}`;

      canonicalEl.setAttribute('href', `${origin}${currentPath}`);
    }
  }, [activeTab]);

  // Listen to browser navigation (back/forward & clean path / legacy hash routing)
  useEffect(() => {
    const handleRouteChange = () => {
      if (typeof window === 'undefined') return;
      const path = window.location.pathname.replace(/^\/+/, '');
      const hash = window.location.hash.replace(/^#\/?/, '');
      const candidate = path || hash;

      const routeInfo = normalizeRouteToTab(candidate);
      if (routeInfo.isBriefing) {
        setActiveTab('editorial-briefings');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (routeInfo.tab !== activeTab) {
        setActiveTab(routeInfo.tab);
      }
    };

    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);

    // Initial check: normalize legacy hashes and case-variant /health-Weather paths cleanly
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.replace(/^\/+/, '');
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (hash && !path) {
        const routeInfo = normalizeRouteToTab(hash);
        if (routeInfo.isBriefing) {
          window.history.replaceState(null, '', '/editorial-briefings');
          setActiveTab('editorial-briefings');
          window.scrollTo({ top: 0, behavior: 'auto' });
        } else {
          window.history.replaceState(null, '', `/${routeInfo.tab}`);
        }
      } else if (path.toLowerCase() === 'health-weather' && path !== 'health-weather') {
        window.history.replaceState(null, '', '/health-weather');
      }
    }

    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, [activeTab]);

  const handleOpenPostJob = (initialTier: PostJobTier = 'featured') => {
    setPostJobInitialTier(initialTier);
    setIsPostJobOpen(true);
  };

  const handleSaveSpotlightVideo = (config: SpotlightVideoConfig) => {
    setSpotlightConfig(config);
    writeJson(STORAGE_KEYS.SPOTLIGHT_VIDEO, config);
  };

  const scrollToElement = (elementId: string, headerOffset = 64) => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const el = document.getElementById(elementId);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const targetTop = Math.max(0, window.scrollY + rect.top - headerOffset);
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const handleToggleSaveJob = (jobId: string) => {
    setSavedJobIds((prev) => {
      const exists = prev.includes(jobId);
      const next = exists
        ? prev.filter((id) => id !== jobId)
        : [jobId, ...prev];
      saveSavedJobIds(next);
      return next;
    });
  };

  const handleUpdateJobNote = (jobId: string, note: string) => {
    const updated = saveJobNote(jobId, note);
    setJobNotes(updated);
  };

  const updateTrackedJobsPipeline = (
    updater: (prev: TrackedJobEntry[]) => TrackedJobEntry[]
  ) => {
    setTrackedJobs((prev) => {
      const next = updater(prev);
      saveTrackedJobs(next);
      return next;
    });
  };

  const handleTrackJob = (job: JobListing) => {
    const nowIso = new Date().toISOString();
    updateTrackedJobsPipeline((prev) => {
      if (prev.some((entry) => entry.jobId === job.id)) return prev;
      const newEntry: TrackedJobEntry = {
        jobId: job.id,
        title: job.title,
        company: job.company,
        payRange: job.payRange,
        location: job.location,
        category: job.category,
        applyUrl: job.applyUrl,
        status: 'Saved',
        followUpDate: '',
        notes: jobNotes[job.id] || '',
        trackedAt: nowIso,
        updatedAt: nowIso,
      };
      return [newEntry, ...prev];
    });
  };

  const handleAddCustomTrackedJob = (
    entry: Omit<TrackedJobEntry, 'trackedAt' | 'updatedAt'>
  ) => {
    const nowIso = new Date().toISOString();
    updateTrackedJobsPipeline((prev) => [
      {
        ...entry,
        trackedAt: nowIso,
        updatedAt: nowIso,
      },
      ...prev,
    ]);
  };

  const handleUpdateTrackedStatus = (
    jobId: string,
    status: ApplicationStatus
  ) => {
    const nowIso = new Date().toISOString();
    updateTrackedJobsPipeline((prev) =>
      prev.map((entry) =>
        entry.jobId === jobId ? { ...entry, status, updatedAt: nowIso } : entry
      )
    );
  };

  const handleUpdateTrackedFollowUp = (jobId: string, followUpDate: string) => {
    const nowIso = new Date().toISOString();
    updateTrackedJobsPipeline((prev) =>
      prev.map((entry) =>
        entry.jobId === jobId
          ? { ...entry, followUpDate, updatedAt: nowIso }
          : entry
      )
    );
  };

  const handleUpdateTrackedNote = (jobId: string, notes: string) => {
    const nowIso = new Date().toISOString();
    updateTrackedJobsPipeline((prev) =>
      prev.map((entry) =>
        entry.jobId === jobId ? { ...entry, notes, updatedAt: nowIso } : entry
      )
    );
  };

  const handleRemoveTrackedJob = (jobId: string) => {
    updateTrackedJobsPipeline((prev) =>
      prev.filter((entry) => entry.jobId !== jobId)
    );
  };

  const handlePublishJob = (newJob: JobListing) => {
    setPostedJobs((prev) => {
      const next = [newJob, ...prev];
      writeJson(STORAGE_KEYS.POSTED_JOBS, next);
      return next;
    });
    setActiveTab('jobs');
    setJobViewMode('all');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/jobs');
    }
    setTimeout(() => scrollToElement('workspace-showcase'), 80);
  };

  const handleOpenSavedJobs = () => {
    setActiveTab('jobs');
    setJobViewMode('saved');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/jobs');
    }
    setTimeout(() => scrollToElement('workspace-showcase'), 80);
  };

  const handleSelectTab = (tab: TabId, shouldScroll = true) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const nextUrl = tab === 'jobs' ? '/jobs' : `/${tab}`;
      window.history.pushState(null, '', nextUrl);
      if (tab !== 'jobs') {
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
    }
    if (shouldScroll) {
      setTimeout(() => scrollToElement('workspace-showcase'), 80);
    }
  };

  const handleBackToHub = () => {
    setActiveTab('jobs');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleScrollToWorkspace = () => {
    if (activeTab !== 'jobs') {
      setActiveTab('jobs');
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', '/');
      }
      setTimeout(() => scrollToElement('workspace-showcase'), 80);
      return;
    }
    scrollToElement('workspace-showcase');
  };

  const handleScrollToBriefings = () => {
    setActiveTab('editorial-briefings');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/editorial-briefings');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleLoadCareerPrep = (payload: CareerPrepPayload) => {
    setCareerPrepPayload(payload);
    setActiveTab('career-studio');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/career-studio');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenFocusedPrep = (payload: CareerPrepPayload) => {
    setFocusedPrep(payload);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenJobPrepKit = (job: JobListing) => {
    const payload = buildJobPrepPayload(job, 'resume');
    handleOpenFocusedPrep(payload);
  };

  const handleOpenPrepKitByTrackedJob = (entry: TrackedJobEntry) => {
    const matched = [...postedJobs, ...REMOTE_JOBS].find(
      (job) => job.id === entry.jobId
    );
    if (matched) {
      handleOpenJobPrepKit(matched);
      return;
    }
    const syntheticJob: JobListing = {
      id: entry.jobId,
      title: entry.title,
      company: entry.company,
      category: 'AI Evaluation',
      payRange: entry.payRange,
      location: entry.location,
      type: 'Contract',
      source: 'Tracked Pipeline',
      postedAt: entry.trackedAt.slice(0, 10),
      applyUrl: entry.applyUrl || 'https://planetaihub.com',
      companyDomain: 'planetaihub.com',
      region: 'Worldwide',
      payMinUsd: 0,
      payMaxUsd: 0,
      summary: `Tailored application prep kit for ${entry.title} at ${entry.company}.`,
      stack: ['Remote AI', 'Evaluation', 'Structured Rubrics'],
      responsibilities: [
        `Deliver high-precision remote work for ${entry.company}.`,
      ],
      requirements: [
        'Strong written communication and reliable async execution.',
      ],
      timezoneNote: entry.location || 'Remote',
      prepVideo: resolvePrepVideoForJob({
        title: entry.title,
        category: 'AI Evaluation',
        minHourlyUsd: 0,
        maxHourlyUsd: 0,
      }),
    };
    handleOpenJobPrepKit(syntheticJob);
  };

  const handleOpenVideoAcademy = (sessionId?: string) => {
    if (sessionId) {
      setAcademySessionTrigger({ id: sessionId, nonce: Date.now() });
    }
    setActiveTab('video-academy');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/video-academy');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenAcademyTrack = (trackId: CurriculumTrackId) => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setAcademyTrackTrigger({ trackId, nonce: Date.now() });
    setActiveTab('va-academy');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/va-academy');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenBriefingById = (briefingId: string) => {
    setBriefingTrigger({ id: briefingId, nonce: Date.now() });
    setActiveTab('editorial-briefings');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/editorial-briefings');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenCareerStudioTool = (tool: CareerToolId = 'role-prep') => {
    setCareerPrepPayload((prev) =>
      prev
        ? { ...prev, targetTool: tool, nonce: Date.now() }
        : {
            nonce: Date.now(),
            targetTool: tool,
            sourceLabel: 'Editorial Training Path',
          }
    );
    setActiveTab('career-studio');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/career-studio');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenShiftTimer = (
    targetTab: 'productivity' | 'live-earning' = 'productivity'
  ) => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    if (targetTab === 'live-earning') {
      setActiveTab('live-earning');
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', '/live-earning');
      }
      window.setTimeout(() => scrollToElement('shift-earnings-timer', 80), 80);
      return;
    }
    setProductivityToolTrigger({ tool: 'pomodoro', nonce: Date.now() });
    setActiveTab('productivity');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/productivity');
    }
    window.setTimeout(() => scrollToElement('shift-earnings-timer', 80), 80);
  };

  const handleOpenApplicationTracker = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    handleOpenCareerStudioTool('tracker');
  };

  const handleOpenPromptVault = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setAiModeTrigger({ mode: 'vault', nonce: Date.now() });
    setActiveTab('ai-assistants');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/ai-assistants');
    }
    window.setTimeout(() => scrollToElement('prompt-snippet-vault', 80), 80);
  };

  const handleOpenHealthBreakTimer = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setHealthToolTrigger({ tool: 'break-timer', nonce: Date.now() });
    setActiveTab('health-weather');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/health-weather');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenFinanceTaxInvoice = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setFinanceLegalToolTrigger({ tool: 'invoice-tax', nonce: Date.now() });
    setActiveTab('finance-docs');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/finance-docs');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenMicro1Jobs = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setJobViewMode('all');
    setJobsSearchTrigger({ query: 'micro1', nonce: Date.now() });
    setActiveTab('jobs');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/jobs');
    }
    window.setTimeout(() => scrollToElement('jobs-directory-list', 80), 120);
  };

  const handleBrowseStarterRoles = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setJobViewMode('all');
    setJobsSearchTrigger({
      tierFilter: 'starter',
      noExperienceOnly: true,
      nonce: Date.now(),
    });
    setActiveTab('jobs');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/jobs');
    }
    window.setTimeout(() => scrollToElement('jobs-directory-list', 80), 120);
  };

  const handleBrowseTier1Roles = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setJobViewMode('all');
    setJobsSearchTrigger({
      tier1UsCaUkOnly: true,
      nonce: Date.now(),
    });
    setActiveTab('jobs');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/jobs');
    }
    window.setTimeout(() => scrollToElement('jobs-directory-list', 80), 120);
  };

  const handleOpenFinanceDocs = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setActiveTab('finance-docs');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/finance-docs');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenWorkspaceStudio = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setActiveTab('workspace-studio');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/workspace-studio');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenWorkspaceWarmUp = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setActiveTab('workspace-studio');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/workspace-studio');
    }
    window.setTimeout(() => scrollToElement('daily-ai-evaluator-warmup', 80), 80);
  };

  const handleOpenTopTier1Drops = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setJobViewMode('all');
    setActiveTab('jobs');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/jobs');
    }
    window.setTimeout(() => scrollToElement('top-tier1-drops', 80), 80);
  };

  const handleOpenTeamClocks = (
    targetTab: 'productivity' | 'live-earning' = 'productivity'
  ) => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setActiveTab(targetTab);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `/${targetTab}`);
    }
    window.setTimeout(() => scrollToElement('tier1-team-clocks', 80), 80);
  };

  const handleOpenVaAcademy = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setActiveTab('va-academy');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/va-academy');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenDevToolsCompliance = (
    complianceTool: ComplianceGeneratorId = 'ads-txt'
  ) => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setDevToolsTrigger({
      tool: 'compliance',
      complianceTool,
      nonce: Date.now(),
    });
    setActiveTab('dev-tools');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/dev-tools');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderDedicatedSuiteContent = () => {
    switch (activeTab) {
      case 'career-studio':
        return (
          <CareerStudioTab
            prepPayload={careerPrepPayload}
            onLoadPrepPayload={handleLoadCareerPrep}
            onClearPrepPayload={() => setCareerPrepPayload(null)}
            trackedJobs={trackedJobs}
            onUpdateTrackedStatus={handleUpdateTrackedStatus}
            onUpdateTrackedFollowUp={handleUpdateTrackedFollowUp}
            onUpdateTrackedNote={handleUpdateTrackedNote}
            onRemoveTrackedJob={handleRemoveTrackedJob}
            onAddCustomTrackedJob={handleAddCustomTrackedJob}
            onOpenPrepKitByTrackedJob={handleOpenPrepKitByTrackedJob}
            onBrowseJobs={() => {
              setJobViewMode('all');
              handleSelectTab('jobs');
            }}
          />
        );
      case 'ai-assistants':
        return <AIAssistantsTab externalModeTrigger={aiModeTrigger} />;
      case 'dev-tools':
        return <DevToolsTab externalToolTrigger={devToolsTrigger} />;
      case 'finance-docs':
        return (
          <FinanceDocsTab
            externalLegalToolTrigger={financeLegalToolTrigger}
            onExploreMicro1={handleOpenMicro1Jobs}
          />
        );
      case 'productivity':
        return (
          <ProductivityTab externalToolTrigger={productivityToolTrigger} />
        );
      case 'health-weather':
        return (
          <HealthWeatherTab
            externalToolTrigger={healthToolTrigger}
            onNavigateRoutineTab={(tab) => handleSelectTab(tab)}
          />
        );
      case 'live-earning':
        return (
          <LiveEarningTab
            onNavigateRoutineTab={(tab) => handleSelectTab(tab)}
          />
        );
      case 'video-academy':
        return (
          <VideoAcademyTab
            externalSessionTrigger={academySessionTrigger}
            onOpenBriefing={handleOpenBriefingById}
            onOpenCareerStudio={handleOpenCareerStudioTool}
          />
        );
      case 'va-academy':
        return <VaAcademyTab externalTrackTrigger={academyTrackTrigger} />;
      case 'security-vault':
        return <SecurityVaultTab />;
      case 'workspace-studio':
        return <WorkspaceStudioTab />;
      case 'editorial-briefings':
        return (
          <EditorialBriefings
            externalBriefingTrigger={briefingTrigger}
            onOpenVideoAcademy={handleOpenVideoAcademy}
            onOpenCareerStudio={handleOpenCareerStudioTool}
            onOpenPromptVault={handleOpenPromptVault}
            onOpenJobs={() => {
              setJobViewMode('all');
              handleSelectTab('jobs');
            }}
            onOpenJobsMicro1={handleOpenMicro1Jobs}
            onOpenFinanceDocs={handleOpenFinanceDocs}
            onOpenWorkspaceStudio={handleOpenWorkspaceStudio}
            onOpenVaAcademy={handleOpenVaAcademy}
            onNavigateRoutineTab={(tab) => handleSelectTab(tab)}
            socialLinks={SOCIAL_LINKS}
          />
        );
      default:
        return null;
    }
  };

  const capabilityCards: Array<{
    title: string;
    description: string;
    ctaLabel: string;
    icon: typeof Briefcase;
    onClick: () => void;
  }> = [
    {
      title: 'Transparent USD Job Directory',
      description:
        'Verified remote AI, RLHF, prompt engineering, and software engineering contracts with upfront USD pay bands and direct ATS links.',
      ctaLabel: 'Open Job Board',
      icon: Briefcase,
      onClick: () => handleSelectTab('jobs'),
    },
    {
      title: 'Local-First Career Studio',
      description:
        'ATS-friendly Resume Builder with photo upload, tailored Cover Letter & Quick Email Drafter, plus Voice & Rubric Interview Prep.',
      ctaLabel: 'Launch Career Studio',
      icon: FileText,
      onClick: () => handleSelectTab('career-studio'),
    },
    {
      title: 'PlanetAI Video Academy',
      description:
        'Curated YouTube workshops on passing AI screening rounds, STAR frameworks, and RLHF grading with actionable checklists.',
      ctaLabel: 'Watch Video Sessions',
      icon: PlayCircle,
      onClick: () => handleSelectTab('video-academy'),
    },
    {
      title: '21 Editorial AI Briefings',
      description:
        'Field notes on evaluation rubrics, studio voice acoustics, async workflows, and US, UK & Canada remote contractor compensation.',
      ctaLabel: 'Read Briefings',
      icon: BookOpen,
      onClick: handleScrollToBriefings,
    },
  ];

  const handleZaragosaNavigateTab = (tab: TabId) => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    if (tab === 'editorial-briefings') {
      handleScrollToBriefings();
      return;
    }
    handleSelectTab(tab);
  };

  const handleZaragosaOpenPostJob = (tier: PostJobTier = 'featured') => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    handleOpenPostJob(tier);
  };

  const renderCurrentView = () => {
    // Full-Page Company/Role 1-Click Focused Kit View
    if (focusedPrep) {
      return (
        <>
          <OfflineIndicator />
          <FocusedPrepWorkspace
            prepPayload={focusedPrep}
            onBackToHub={() => setFocusedPrep(null)}
          />
          <ShareToast />
        </>
      );
    }

    // Dedicated 1-Click Breathing Pages for All Non-Job Suites
    if (activeTab !== 'jobs') {
      return (
        <>
          <OfflineIndicator />
          <DedicatedSuitePage
            activeTab={activeTab}
            onBackToHub={handleBackToHub}
            onSelectTab={(tab) => handleSelectTab(tab)}
            onScrollToBriefings={handleScrollToBriefings}
            onOpenPostJob={() => handleOpenPostJob('featured')}
            legalModal={legalModal}
            onChangeLegalModal={setLegalModal}
            socialLinks={SOCIAL_LINKS}
          >
            {renderDedicatedSuiteContent()}
          </DedicatedSuitePage>

          <PostJobModal
            isOpen={isPostJobOpen}
            initialTier={postJobInitialTier}
            onClose={() => setIsPostJobOpen(false)}
            onPublishJob={handlePublishJob}
            onSubmitVideoSpotlight={handleSaveSpotlightVideo}
          />

          <ShareToast />
        </>
      );
    }

    // Primary Hub Homepage & Spacious Remote Job Board
    return (
      <div className="min-h-screen w-full max-w-full overflow-x-clip bg-white text-slate-900">
      <Navigation
        activeTab={activeTab}
        onSelectTab={(tab) => handleSelectTab(tab)}
        savedCount={savedJobIds.length}
        onOpenSavedJobs={handleOpenSavedJobs}
        onScrollToWorkspace={handleScrollToWorkspace}
        onScrollToBriefings={handleScrollToBriefings}
        onOpenAbout={() => setLegalModal('about')}
      />

      <OfflineIndicator />

      {/* 1. HOMEPAGE HERO: FEATURED PARTNER SPOTLIGHT + INSTANT TAILORED CANDIDATE PREP CARD */}
      <HeroSpotlightShowcase
        customSpotlight={spotlightConfig}
        onLoadPrepKit={handleOpenFocusedPrep}
        onOpenFeatureVideoModal={() => handleOpenPostJob('video-spotlight')}
      />

      {/* Light-Slate Partner / Platform Marquee Strip */}
      <section
        aria-label="Featured hiring platforms"
        className="no-print border-y border-slate-200 bg-slate-50"
      >
        <CompanyMarquee variant="light" />
      </section>

      {/* 2. DEDICATED SUITE LAUNCHER GRID + SPACIOUS FULL-WIDTH JOB BOARD */}
      <main className="w-full max-w-full overflow-x-clip bg-white">
        <section
          id="workspace-showcase"
          aria-label="PlanetAI Hub Suites and Job Board"
          className="scroll-mt-20 mx-auto w-full max-w-7xl px-4 pt-6 pb-8 sm:px-6 sm:pt-10 space-y-8"
        >
          {/* Clean 1-Click Dedicated Page Suite Switcher Grid (Zero Horizontal Scrolling) */}
          <div className="no-print rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  1-Click Dedicated Workspace Pages
                </p>
                <p className="text-xs text-slate-600">
                  Launch any specialized career, VA training, crypto vault, finance, or dev utility in its own full-width page.
                </p>
              </div>
              <span className="font-mono text-[11
