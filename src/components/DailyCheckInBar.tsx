import React, { useEffect, useId, useState } from 'react';

export const DAILY_STREAK_STORAGE_KEY = 'planetai_daily_streak_v1';
const DAILY_STREAK_SYNC_EVENT = 'pa-daily-streak-sync';

export type DailyRoutineStepId =
  | 'editorial-briefings'
  | 'live-earning'
  | 'health-weather';

export interface DailyStreakState {
  streakCount: number;
  lastActiveDate: string | null;
  todayDate: string;
  completedToday: Record<DailyRoutineStepId, boolean>;
  warmUpCompletedDate?: string | null;
  warmUpCount?: number;
}

export interface DailyRoutineStepMeta {
  id: DailyRoutineStepId;
  shortLabel: string;
  fullLabel: string;
  ctaLabel: string;
}

export const DAILY_ROUTINE_STEPS: DailyRoutineStepMeta[] = [
  {
    id: 'editorial-briefings',
    shortLabel: 'Briefings',
    fullLabel: '📰 Market & News Checked',
    ctaLabel: '📰 Check Briefings & News →',
  },
  {
    id: 'live-earning',
    shortLabel: 'Live Earning',
    fullLabel: '⏱️ Shift Timer Active',
    ctaLabel: '⏱️ Open Live Earning & Timer →',
  },
  {
    id: 'health-weather',
    shortLabel: 'Health & Weather',
    fullLabel: '🌤️ Weather & Eye-Break Ready',
    ctaLabel: '🌤️ Open Health & Weather →',
  },
];

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPreviousLocalDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map((n) => Number(n));
  if (!y || !m || !d) return '';
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

function createEmptyCompletedToday(): Record<DailyRoutineStepId, boolean> {
  return {
    'editorial-briefings': false,
    'live-earning': false,
    'health-weather': false,
  };
}

export function loadDailyStreakState(): DailyStreakState {
  const today = getLocalDateKey();
  const fallback: DailyStreakState = {
    streakCount: 0,
    lastActiveDate: null,
    todayDate: today,
    completedToday: createEmptyCompletedToday(),
    warmUpCompletedDate: null,
    warmUpCount: 0,
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(DAILY_STREAK_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<DailyStreakState>;
    const savedStreak =
      typeof parsed.streakCount === 'number' && parsed.streakCount >= 0
        ? Math.floor(parsed.streakCount)
        : 0;
    const lastActiveDate =
      typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null;
    const warmUpCompletedDate =
      typeof parsed.warmUpCompletedDate === 'string'
        ? parsed.warmUpCompletedDate
        : null;
    const warmUpCount =
      typeof parsed.warmUpCount === 'number' && parsed.warmUpCount >= 0
        ? Math.floor(parsed.warmUpCount)
        : 0;

    if (parsed.todayDate === today) {
      return {
        streakCount: savedStreak,
        lastActiveDate,
        todayDate: today,
        completedToday: {
          'editorial-briefings': Boolean(
            parsed.completedToday?.['editorial-briefings']
          ),
          'live-earning': Boolean(parsed.completedToday?.['live-earning']),
          'health-weather': Boolean(parsed.completedToday?.['health-weather']),
        },
        warmUpCompletedDate,
        warmUpCount,
      };
    }

    const yesterday = getPreviousLocalDateKey(today);
    const isStreakAlive =
      lastActiveDate === today || lastActiveDate === yesterday;

    return {
      streakCount: isStreakAlive ? savedStreak : 0,
      lastActiveDate: isStreakAlive ? lastActiveDate : null,
      todayDate: today,
      completedToday: createEmptyCompletedToday(),
      warmUpCompletedDate,
      warmUpCount,
    };
  } catch {
    return fallback;
  }
}

export function saveDailyStreakState(nextState: DailyStreakState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      DAILY_STREAK_STORAGE_KEY,
      JSON.stringify(nextState)
    );
    window.dispatchEvent(
      new CustomEvent<DailyStreakState>(DAILY_STREAK_SYNC_EVENT, {
        detail: nextState,
      })
    );
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function markDailyRoutineComplete(
  stepId: DailyRoutineStepId
): DailyStreakState {
  const today = getLocalDateKey();
  const yesterday = getPreviousLocalDateKey(today);
  const current = loadDailyStreakState();

  let nextStreak = current.streakCount;
  if (current.lastActiveDate === today) {
    nextStreak = Math.max(1, current.streakCount);
  } else if (current.lastActiveDate === yesterday) {
    nextStreak = Math.max(1, current.streakCount) + 1;
  } else {
    nextStreak = 1;
  }

  const alreadyChecked = current.completedToday[stepId] === true;
  if (alreadyChecked && current.lastActiveDate === today && current.streakCount === nextStreak) {
    return current;
  }

  const nextState: DailyStreakState = {
    ...current,
    streakCount: nextStreak,
    lastActiveDate: today,
    todayDate: today,
    completedToday: {
      ...current.completedToday,
      [stepId]: true,
    },
  };

  saveDailyStreakState(nextState);
  return nextState;
}

export function markDailyWarmUpComplete(): DailyStreakState {
  const today = getLocalDateKey();
  const yesterday = getPreviousLocalDateKey(today);
  const current = loadDailyStreakState();

  let nextStreak = current.streakCount;
  if (current.lastActiveDate === today) {
    nextStreak = Math.max(1, current.streakCount);
  } else if (current.lastActiveDate === yesterday) {
    nextStreak = Math.max(1, current.streakCount) + 1;
  } else {
    nextStreak = 1;
  }

  const alreadyDoneToday = current.warmUpCompletedDate === today;
  const nextWarmUpCount = alreadyDoneToday
    ? Math.max(1, current.warmUpCount || 1)
    : (current.warmUpCount || 0) + 1;

  if (
    alreadyDoneToday &&
    current.lastActiveDate === today &&
    current.streakCount === nextStreak &&
    current.warmUpCount === nextWarmUpCount
  ) {
    return current;
  }

  const nextState: DailyStreakState = {
    ...current,
    streakCount: nextStreak,
    lastActiveDate: today,
    todayDate: today,
    warmUpCompletedDate: today,
    warmUpCount: nextWarmUpCount,
  };

  saveDailyStreakState(nextState);
  return nextState;
}

export function getCompletedRoutineCount(state: DailyStreakState): number {
  return DAILY_ROUTINE_STEPS.reduce(
    (count, step) => count + (state.completedToday[step.id] ? 1 : 0),
    0
  );
}

export function getNextUncheckedRoutine(
  state: DailyStreakState
): DailyRoutineStepMeta | null {
  return (
    DAILY_ROUTINE_STEPS.find((step) => !state.completedToday[step.id]) || null
  );
}

const StreakOrbitEmblem: React.FC<{ completedCount: number }> = ({
  completedCount,
}) => {
  const gradientId = useId();
  const radius = 16.5;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(3, Math.max(0, completedCount));
  const dashOffset = circumference * (1 - clamped / 3);

  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-11 w-11 shrink-0 rounded-xl shadow-xs"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="44"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      <rect width="44" height="44" rx="12" fill={`url(#${gradientId})`} />
      <rect
        x="0.75"
        y="0.75"
        width="42.5"
        height="42.5"
        rx="11.25"
        stroke="white"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      {/* Subtle 3-step base track */}
      <circle
        cx="22"
        cy="22"
        r={radius}
        stroke="white"
        strokeOpacity="0.24"
        strokeWidth="2.5"
      />
      {/* Dynamic 3-step progress ring */}
      <circle
        cx="22"
        cy="22"
        r={radius}
        stroke="white"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        transform="rotate(-90 22 22)"
      />
      {/* Subtle tilted orbital arc */}
      <ellipse
        cx="22"
        cy="22"
        rx="14"
        ry="5.5"
        transform="rotate(-24 22 22)"
        stroke="white"
        strokeOpacity="0.45"
        strokeWidth="1.15"
      />
      {/* Crisp white flame emblem */}
      <path
        d="M22.7 13.5C22.7 13.5 26 16.4 26 20.1C26 22.8 24.2 25 21.8 25C19.6 25 18 23.2 18 20.9C18 19.3 18.8 17.9 19.7 16.9C19.6 18.1 20.3 19.1 21.1 19.1C20.9 17.1 21.7 14.9 22.7 13.5Z"
        fill="white"
      />
      <path
        d="M21.9 20.4C22.6 21.2 23 22 23 22.9C23 24 22.4 24.9 21.5 25C22.9 25.1 24.1 24.1 24.1 22.5C24.1 21.4 23.1 20.6 21.9 20.4Z"
        fill="#38BDF8"
        fillOpacity="0.9"
      />
    </svg>
  );
};

export interface DailyCheckInBarProps {
  currentPage: DailyRoutineStepId;
  onNavigatePage?: (tab: DailyRoutineStepId) => void;
}

export const DailyCheckInBar: React.FC<DailyCheckInBarProps> = ({
  currentPage,
  onNavigatePage,
}) => {
  const [streakState, setStreakState] = useState<DailyStreakState>(() =>
    loadDailyStreakState()
  );

  useEffect(() => {
    const updated = markDailyRoutineComplete(currentPage);
    setStreakState(updated);
  }, [currentPage]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleSync = (event: Event) => {
      const custom = event as CustomEvent<DailyStreakState>;
      if (custom.detail) {
        setStreakState(custom.detail);
      } else {
        setStreakState(loadDailyStreakState());
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === DAILY_STREAK_STORAGE_KEY) {
        setStreakState(loadDailyStreakState());
      }
    };

    window.addEventListener(DAILY_STREAK_SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(DAILY_STREAK_SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const completedCount = getCompletedRoutineCount(streakState);
  const allComplete = completedCount === DAILY_ROUTINE_STEPS.length;
  const displayStreakDay = Math.max(1, streakState.streakCount);

  const handlePillClick = (stepId: DailyRoutineStepId) => {
    if (stepId === currentPage) return;
    if (onNavigatePage) {
      onNavigatePage(stepId);
      return;
    }
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `/${stepId}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  return (
    <div
      aria-label="Daily Remote Check-In and Streak"
      className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm"
    >
      {/* Left Side: 44x44 Emblem + Streak Pill + Routine Counter + Completion Celebration */}
      <div className="flex min-w-0 max-w-full items-center gap-3">
        <StreakOrbitEmblem completedCount={completedCount} />
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800 whitespace-nowrap">
            🔥 Day {displayStreakDay} Streak
          </span>
          <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">
            Daily Remote Routine ({completedCount}/3)
          </span>
          {allComplete && (
            <span className="inline-flex max-w-full items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs leading-snug font-semibold text-emerald-700">
              <span className="sm:hidden">🎉 All 3 Routines Complete!</span>
              <span className="hidden sm:inline">
                🎉 All 3 Daily Remote Routines Complete!
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Right Side: 3 Clickable Status Pills (wraps neatly on narrow mobile) */}
      <div className="flex flex-wrap items-center gap-1.5">
        {DAILY_ROUTINE_STEPS.map((step) => {
          const isChecked = Boolean(streakState.completedToday[step.id]);
          const isCurrent = step.id === currentPage;

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => handlePillClick(step.id)}
              aria-current={isCurrent ? 'page' : undefined}
              title={step.fullLabel}
              className={`inline-flex min-h-[30px] items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                isChecked
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white'
              }`}
            >
              <span aria-hidden="true">{isChecked ? '✓' : '○'}</span>
              <span>{step.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
