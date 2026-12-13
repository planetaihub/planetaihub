import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Coins,
  Copy,
  ExternalLink,
  Gift,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { REFERRAL_URLS } from '../../utils/referralLinks';
import { DailyCheckInBar, type DailyRoutineStepId } from '../DailyCheckInBar';
import { PublisherReferenceGuide } from '../PublisherReferenceGuide';
import { Tier1TeamClocksStrip } from '../Tier1TeamClocksStrip';
import {
  ShiftEarningsTimer,
  type ShiftLoadedPlatform,
  type ShiftWorkMode,
} from '../ShiftEarningsTimer';

export type EarningPlatformCategory =
  | 'Passive'
  | 'AI Training'
  | 'Voice & Audio'
  | 'Research Study';

export type EarningFilterCategory = 'All' | EarningPlatformCategory;

export interface EarningPlatform {
  id: string;
  name: string;
  category: EarningPlatformCategory;
  hourlyRate: number;
  payDisplay: string;
  schedule: string;
  description: string;
  referralCode?: string;
  referralNote?: string;
  url: string;
  badge: 'VERIFIED' | 'FEATURED';
  active: boolean;
  domain: string;
  ctaLabel: string;
  bgImageUrl: string;
  /** Logo-style card image: show it clean, without the dark photo overlay. */
  logoCard?: boolean;
  /** Background colour that matches the logo image edges. */
  logoBg?: string;
}

export const EARNING_PLATFORMS: EarningPlatform[] = [
  {
    id: 'loggy3',
    name: 'Loggy3',
    category: 'Passive',
    hourlyRate: 0,
    payDisplay: 'See the platform site for current pay',
    schedule: 'Windows & macOS · Check supported countries on the site',
    description:
      'Get paid to record your screen while using your computer normally (work, browse, or play).',
    referralCode: '794MC8',
    referralNote:
      'Referral code: 794MC8. Check Loggy3\'s site for the current referral terms and any bonus conditions.',
    url: 'https://loggy3.com',
    badge: 'VERIFIED',
    active: true,
    domain: 'loggy3.com',
    ctaLabel: 'Download at Loggy3 ↗',
    bgImageUrl: '/images/loggy3-card.jpg',
  },
  {
    id: 'glootrain',
    name: 'GlooTrain',
    category: 'Passive',
    hourlyRate: 0,
    payDisplay: 'See the platform site for current pay',
    schedule: 'Research study · Device requirements apply, see the site',
    description:
      'Get paid for using your computer while helping an accessibility research lab map eye-tracking interactions. 5-minute setup.',
    url: REFERRAL_URLS.glootrain,
    badge: 'VERIFIED',
    active: true,
    domain: 'train.gloo.computer',
    ctaLabel: 'Apply on GlooTrain ↗',
    referralNote:
      'Referral link: I may earn a reward if you sign up. It costs you nothing. Check GlooTrain for current pay and requirements.',
    bgImageUrl: '/images/glootrain-card.jpg',
  },
  {
    id: 'crowtado',
    name: 'Crowtado',
    category: 'Voice & Audio',
    hourlyRate: 0,
    payDisplay: 'See the platform site for current pay',
    schedule: 'Phone recording tasks · Task requirements shown before you start',
    description:
      'Record everyday tasks and conversations on your phone. Each task lists its language, location, equipment needs and pay before you begin.',
    url: REFERRAL_URLS.crowtado,
    badge: 'VERIFIED',
    active: true,
    domain: 'crowtado.com',
    ctaLabel: 'Sign up at Crowtado ↗',
    referralNote:
      'Referral link: I may earn a reward if you sign up. It costs you nothing. Crowtado states it never charges contributors a fee. Check the site for current tasks, pay and payout rules.',
    bgImageUrl: '/images/crowtado-card.jpg',
    logoCard: true,
    logoBg: '#ede8da',
  },
  {
    id: 'visora',
    name: 'Visora',
    category: 'AI Training',
    hourlyRate: 0,
    payDisplay: 'See the platform site for current pay',
    schedule: 'Online · Check supported countries and requirements on the site',
    description:
      'An online platform for AI data and annotation work, including video and visual tasks. Read its own page for current tasks, requirements and payout rules.',
    url: REFERRAL_URLS.visora,
    badge: 'VERIFIED',
    active: true,
    domain: 'visora.com',
    ctaLabel: 'Visit Visora ↗',
    referralNote:
      'Referral link: I may earn a reward if you sign up. It costs you nothing. We have not verified Visora\'s pay or country availability, so check its site first.',
    bgImageUrl: '/images/visora-card.jpg',
    logoCard: true,
    logoBg: '#f6f6f6',
  },
  {
    id: 'micro1',
    name: 'micro1',
    category: 'AI Training',
    hourlyRate: 0,
    payDisplay: 'See the platform site for current pay',
    schedule: 'Web / Desktop · Remote',
    description:
      'Complete a quick AI interview to unlock global remote AI training, video annotation, and tech contracts.',
    url: 'https://micro1.ai',
    badge: 'FEATURED',
    active: true,
    domain: 'micro1.ai',
    ctaLabel: 'Browse All Roles ↗',
    bgImageUrl: '/images/micro1-card.jpg',
    logoCard: true,
    logoBg: '#ffffff',
  },
  {
    id: 'babel-audio',
    name: 'Babel Audio',
    category: 'Voice & Audio',
    hourlyRate: 0,
    payDisplay: 'See the platform site for current pay',
    schedule: 'PC / laptop with microphone · Remote',
    description:
      'Get paid to record natural conversations and voice scripts to help train next-generation AI speech models.',
    url: 'https://babel.audio',
    badge: 'VERIFIED',
    active: true,
    domain: 'babel.audio',
    ctaLabel: 'Start Recording ↗',
    bgImageUrl: '/images/babel-card.jpg',
    logoCard: true,
    logoBg: '#ffffff',
  },
];

const CATEGORY_TABS: EarningFilterCategory[] = [
  'All',
  'Passive',
  'AI Training',
  'Voice & Audio',
  'Research Study',
];

function getPlatformWorkMode(
  category: EarningPlatformCategory
): 'passive' | 'active' {
  return category === 'Passive' ? 'passive' : 'active';
}

function getBadgeClasses(badge: EarningPlatform['badge']): string {
  if (badge === 'FEATURED') {
    return 'border-cyan-400/50 bg-cyan-500/25 text-cyan-100 shadow-sm';
  }
  return 'border-emerald-400/50 bg-emerald-500/25 text-emerald-200 shadow-sm';
}

const ProductLogoBadge: React.FC<{
  item: EarningPlatform;
  size?: 'header' | 'inline';
}> = ({ item, size = 'header' }) => {
  const [hasError, setHasError] = useState(false);
  const initials = item.name.slice(0, 2).toUpperCase();
  const isMicro1 =
    item.id === 'micro1' || item.name.trim().toLowerCase().includes('micro1');

  if (isMicro1) {
    const micro1Class =
      size === 'inline'
        ? 'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black font-display text-lg font-bold tracking-tight text-white shadow-sm'
        : 'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-black font-display text-lg font-bold tracking-tight text-white shadow-lg';

    return (
      <div className={micro1Class} aria-label={`${item.name} logo`}>
        <span>m.</span>
      </div>
    );
  }

  const containerClass =
    size === 'inline'
      ? 'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-1.5 shadow-2xs'
      : 'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-slate-900/80 p-2 backdrop-blur-md shadow-lg';

  const imgClass =
    size === 'inline'
      ? 'h-6 w-6 rounded object-contain'
      : 'h-6 w-6 rounded-md object-contain';

  return (
    <div className={containerClass}>
      {!hasError ? (
        <img
          src={`https://www.google.com/s2/favicons?domain=${item.domain}&sz=128`}
          alt={`${item.name} logo`}
          onError={() => setHasError(true)}
          className={imgClass}
        />
      ) : (
        <span
          className={`font-mono text-xs font-bold ${
            size === 'inline' ? 'text-[#1D4ED8]' : 'text-cyan-200'
          }`}
        >
          {initials}
        </span>
      )}
    </div>
  );
};

export interface LiveEarningTabProps {
  onNavigateRoutineTab?: (tab: DailyRoutineStepId) => void;
}

export const LiveEarningTab: React.FC<LiveEarningTabProps> = ({
  onNavigateRoutineTab,
}) => {
  const [selectedCategory, setSelectedCategory] =
    useState<EarningFilterCategory>('All');
  const [workMode, setWorkMode] = useState<ShiftWorkMode>('all');
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [loadedPlatform, setLoadedPlatform] =
    useState<ShiftLoadedPlatform | null>(null);
  const [loadPlatformNonce, setLoadPlatformNonce] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const activePlatforms = useMemo(
    () => EARNING_PLATFORMS.filter((item) => item.active === true),
    []
  );

  const visibleCategories = useMemo(() => {
    return CATEGORY_TABS.filter(
      (cat) =>
        cat === 'All' || activePlatforms.some((item) => item.category === cat)
    );
  }, [activePlatforms]);

  const handleWorkModeChange = (nextMode: ShiftWorkMode) => {
    setWorkMode(nextMode);
    if (nextMode === 'passive' && selectedCategory !== 'Passive') {
      setSelectedCategory('All');
    } else if (nextMode === 'active' && selectedCategory === 'Passive') {
      setSelectedCategory('All');
    }
  };

  const handleCategoryClick = (category: EarningFilterCategory) => {
    setSelectedCategory(category);
    if (category === 'All') {
      setWorkMode('all');
    } else if (category === 'Passive') {
      setWorkMode('passive');
    } else {
      setWorkMode('active');
    }
  };

  const filteredPlatforms = useMemo(() => {
    return activePlatforms.filter((item) => {
      const itemMode = getPlatformWorkMode(item.category);
      const matchesMode = workMode === 'all' || itemMode === workMode;
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      return matchesMode && matchesCategory;
    });
  }, [activePlatforms, selectedCategory, workMode]);

  const handleCopyCode = async (id: string, code: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedCodeId(id);
      window.setTimeout(() => {
        setCopiedCodeId((prev) => (prev === id ? null : prev));
      }, 2200);
    } catch {
      // Clipboard blocked gracefully
    }
  };

  const handleLoadRateInTimer = (item: EarningPlatform) => {
    const itemMode = getPlatformWorkMode(item.category);
    setLoadedPlatform({
      id: item.id,
      name: item.name,
      hourlyRateUsd: item.hourlyRate,
      workMode: itemMode,
    });
    setLoadPlatformNonce((prev) => prev + 1);

    if (workMode !== 'all' && workMode !== itemMode) {
      setWorkMode(itemMode);
    }

    if (typeof document !== 'undefined' && typeof window !== 'undefined') {
      const timerEl = document.getElementById('shift-earnings-timer');
      if (timerEl) {
        const rect = timerEl.getBoundingClientRect();
        const targetTop = Math.max(0, window.scrollY + rect.top - 80);
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
      }
    }

    setToastMessage(
      `Loaded ${item.name} into your Shift Timer. Enter your own hourly rate from the platform.`
    );
    if (toastTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(toastTimerRef.current);
    }
    if (typeof window !== 'undefined') {
      toastTimerRef.current = window.setTimeout(() => {
        setToastMessage(null);
        toastTimerRef.current = null;
      }, 3200);
    }
  };

  return (
    <section aria-labelledby="live-earning-heading" className="space-y-6">
      <DailyCheckInBar
        currentPage="live-earning"
        onNavigatePage={onNavigateRoutineTab}
      />

      <Tier1TeamClocksStrip />

      {/* Brief Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 z-50 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-xs font-semibold text-slate-900 shadow-lg"
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header & AdSense-Safe Disclosure */}
      <div className="border-b border-slate-200 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-[#1D4ED8]">
              <Coins className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                Featured Spotlight Partners
              </p>
              <h2
                id="live-earning-heading"
                className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance"
              >
                Live Earning Opportunities
              </h2>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-700 tabular-nums">
            <ShieldCheck
              className="h-3.5 w-3.5 text-emerald-600"
              aria-hidden="true"
            />
            <span>{activePlatforms.length} Platforms</span>
          </span>
        </div>

        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
          Side-income, AI training, and passive earning platforms. Some
          links may be referral links at no extra cost to you.
        </p>
      </div>

      {/* Live Shift Focus Timer & Real-Time USD Payout Counter (Synced Two-Ways) */}
      <ShiftEarningsTimer
        compactHeader
        workMode={workMode}
        onWorkModeChange={handleWorkModeChange}
        loadedPlatform={loadedPlatform}
        loadPlatformNonce={loadPlatformNonce}
        onClearActivePlatform={() => setLoadedPlatform(null)}
      />

      {/* Category Filter Grid + Active Work-Mode Indicator */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter live earning opportunities by category"
          className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center"
        >
          {visibleCategories.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleCategoryClick(category)}
                className={`flex min-h-[42px] items-center justify-center rounded-xl border px-3.5 py-2 text-center text-xs font-semibold leading-snug transition-all ${
                  category === 'All' ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  isSelected
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {workMode !== 'all' && (
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {workMode === 'passive'
                ? 'Showing Passive Recording Platforms'
                : 'Showing Active AI & Voice Platforms'}
            </span>
            <button
              type="button"
              onClick={() => {
                setWorkMode('all');
                setSelectedCategory('All');
              }}
              className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:text-[#1D4ED8]"
            >
              Show All
            </button>
          </div>
        )}
      </div>



      {/* Modular Active Platform Cards Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {filteredPlatforms.map((item) => {
          const itemMode = getPlatformWorkMode(item.category);
          const isCopied = copiedCodeId === item.id;
          const isLoadedInTimer = loadedPlatform?.id === item.id;
          const isPassiveHighlight =
            workMode === 'passive' && itemMode === 'passive';
          const isActiveHighlight =
            workMode === 'active' && itemMode === 'active';

          return (
            <article
              key={item.id}
              className={`group flex flex-col justify-between overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
                isPassiveHighlight
                  ? 'border-emerald-400 ring-2 ring-emerald-500/20'
                  : isActiveHighlight || isLoadedInTimer
                  ? 'border-[#2563EB] ring-2 ring-blue-600/15'
                  : 'border-slate-200 hover:border-[#1D4ED8]/40'
              }`}
            >
              <div>
                {/* 1. h-48 Top Photo Header with Dark Gradient Overlay */}
                <div
                  className="relative h-48 w-full overflow-hidden bg-slate-900"
                  style={item.logoCard ? { backgroundColor: item.logoBg } : undefined}
                >
                  <img
                    src={item.bgImageUrl}
                    alt={item.name}
                    className={`absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105 ${item.logoCard ? 'object-contain object-center' : 'object-cover object-top opacity-75'}`}
                  />
                  {!item.logoCard && (
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/65 to-[#0F172A]/25" />
                  )}

                  {/* 2. Badges inside Photo Header */}
                  <div className="absolute inset-0 flex flex-col justify-between p-5">
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-[11px] font-bold tracking-wider uppercase backdrop-blur-md ${
                          item.logoCard
                            ? 'border-white/30 bg-slate-900/85 text-white'
                            : getBadgeClasses(item.badge)
                        }`}
                      >
                        {item.badge === 'VERIFIED' ? 'LISTED' : item.badge}
                      </span>

                      <ProductLogoBadge item={item} size="header" />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex rounded-md border border-white/20 bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-slate-100 backdrop-blur-md shadow-sm">
                        {item.category}
                      </span>

                      {isPassiveHighlight && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/60 bg-emerald-500/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 backdrop-blur-md">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          <span>Passive Shift Match</span>
                        </span>
                      )}

                      {isActiveHighlight && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-blue-300/60 bg-blue-600/40 px-2.5 py-1 text-[11px] font-semibold text-blue-100 backdrop-blur-md">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          <span>Active Sprint Match</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* 3. Light SaaS Card Body */}
                <div className="p-6">
                  <div className="flex items-center gap-3.5">
                    <ProductLogoBadge item={item} size="inline" />
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-xl font-bold tracking-tight text-slate-900">
                        {item.name}
                      </h3>
                      <p className="font-mono text-xs font-bold text-emerald-700 tabular-nums">
                        {item.payDisplay}
                      </p>
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs font-medium text-slate-500">
                    {item.schedule}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>

                  {/* Interactive Referral Code Box */}
                  {!item.referralCode && item.referralNote && (
                    <p className="mt-3 text-xs leading-relaxed text-slate-500">{item.referralNote}</p>
                  )}

                  {item.referralCode && (
                    <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Gift
                            className="h-4 w-4 shrink-0 text-[#1D4ED8]"
                            aria-hidden="true"
                          />
                          <span className="text-xs font-semibold text-slate-800">
                            Referral Code:
                          </span>
                          <code className="rounded-lg border border-blue-200 bg-white px-2.5 py-1 font-mono text-sm font-bold tracking-widest text-[#1D4ED8]">
                            {item.referralCode}
                          </code>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyCode(item.id, item.referralCode!)
                          }
                          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                            isCopied
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-[#1D4ED8]/40 hover:text-[#1D4ED8]'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Copy Code</span>
                            </>
                          )}
                        </button>
                      </div>

                      {item.referralNote && (
                        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                          {item.referralNote}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Footer: Secondary "⏱️ Load Rate in Timer" + Primary CTA */}
              <div className="flex flex-col gap-2.5 border-t border-slate-100 bg-slate-50/60 px-6 py-4 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => handleLoadRateInTimer(item)}
                  className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-all whitespace-nowrap ${
                    isLoadedInTimer
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#2563EB]/40 hover:bg-blue-50/60 hover:text-[#2563EB]'
                  }`}
                >
                  <span>
                    {isLoadedInTimer
                      ? '✓ Loaded in timer'
                      : '⏱️ Load in Timer (add your rate)'}
                  </span>
                </button>

                <a
                  href={item.url}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 whitespace-nowrap"
                >
                  <span>{item.ctaLabel}</span>
                  <ExternalLink
                    className="h-3.5 w-3.5 sr-only"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      <PublisherReferenceGuide guideId="live-earning" />
    </section>
  );
};
