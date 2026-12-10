import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  BellOff,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  Volume2,
  X,
} from 'lucide-react';
import {
  getAlertsEnabled,
  requestNotificationPermission,
  setAlertsEnabled,
  subscribeAlertsEnabled,
  triggerAlertDelivery,
} from '../utils/reminderEngine';
import { readJson, STORAGE_KEYS, writeJson } from '../utils/storage';
import { playChime } from '../utils/webAudio';
import { markDailyRoutineComplete } from './DailyCheckInBar';

export type ShiftPresetId = '25m' | '1h' | '4h' | '5m-break';
export type ShiftWorkMode = 'all' | 'passive' | 'active';

export interface ShiftLoadedPlatform {
  id: string;
  name: string;
  hourlyRateUsd: number;
  workMode?: 'passive' | 'active';
}

export interface PlatformShiftBreakdown {
  platformId: string;
  platformName: string;
  seconds: number;
  earnedUsd: number;
}

export interface DailyShiftLogEntry {
  date: string;
  totalSeconds: number;
  totalEarnedUsd: number;
  platforms: Record<string, PlatformShiftBreakdown>;
}

export type ShiftLogStorage = Record<string, DailyShiftLogEntry>;

export interface ShiftEarningsTimerProps {
  compactHeader?: boolean;
  workMode?: ShiftWorkMode;
  onWorkModeChange?: (mode: ShiftWorkMode) => void;
  loadedPlatform?: ShiftLoadedPlatform | null;
  loadPlatformNonce?: number;
  onClearActivePlatform?: () => void;
}

interface ShiftPresetConfig {
  id: ShiftPresetId;
  label: string;
  seconds: number;
  hint: string;
  isPaidShift: boolean;
}

const SHIFT_PRESETS: Record<ShiftPresetId, ShiftPresetConfig> = {
  '25m': {
    id: '25m',
    label: '25m Focus',
    seconds: 25 * 60,
    hint: 'Deep single-task RLHF or coding block',
    isPaidShift: true,
  },
  '1h': {
    id: '1h',
    label: '1h Sprint',
    seconds: 60 * 60,
    hint: 'Full billable hour sprint with live USD tracking',
    isPaidShift: true,
  },
  '4h': {
    id: '4h',
    label: '4h Shift',
    seconds: 4 * 60 * 60,
    hint: 'Half-day remote contractor production shift',
    isPaidShift: true,
  },
  '5m-break': {
    id: '5m-break',
    label: '5m Break',
    seconds: 5 * 60,
    hint: 'Rest eyes, hydrate, and reset posture (unpaid break)',
    isPaidShift: false,
  },
};

interface ShiftTimerStorageState {
  date: string;
  hourlyRateUsd: number;
  dailyGoalUsd: number;
  presetId: ShiftPresetId;
  elapsedInCurrentBlock: number;
  isRunning: boolean;
  lastTickAtMs: number | null;
  todaySecondsWorked: number;
  todayCompletedBlocks: number;
  activePlatformId: string | null;
  activePlatformName: string | null;
}

const SYNC_EVENT_NAME = 'pa-shift-timer-sync';

function getDateKeyOffset(daysAgo = 0): string {
  const now = new Date();
  now.setDate(now.getDate() - daysAgo);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayDateKey(): string {
  return getDateKeyOffset(0);
}

function getLast7DateKeys(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < 7; i += 1) {
    keys.push(getDateKeyOffset(i));
  }
  return keys;
}

function readShiftLog(): ShiftLogStorage {
  const parsed = readJson<ShiftLogStorage>(STORAGE_KEYS.SHIFT_LOG, {});
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {};
  }
  return parsed;
}

function writeShiftLog(log: ShiftLogStorage): ShiftLogStorage {
  const cutoffDate = getDateKeyOffset(30);
  const pruned: ShiftLogStorage = {};
  for (const [dateKey, entry] of Object.entries(log)) {
    if (dateKey >= cutoffDate && entry && typeof entry === 'object') {
      pruned[dateKey] = entry;
    }
  }
  writeJson(STORAGE_KEYS.SHIFT_LOG, pruned);
  return pruned;
}

function appendToShiftLog(
  currentLog: ShiftLogStorage,
  dateKey: string,
  platformId: string | null,
  platformName: string | null,
  addSeconds: number,
  addUsd: number
): ShiftLogStorage {
  if (addSeconds <= 0) return currentLog;
  const resolvedId = platformId || 'custom';
  const resolvedName = platformName || 'Custom Rate';

  const existingDay: DailyShiftLogEntry = currentLog[dateKey] || {
    date: dateKey,
    totalSeconds: 0,
    totalEarnedUsd: 0,
    platforms: {},
  };

  const existingPlatform: PlatformShiftBreakdown = existingDay.platforms[
    resolvedId
  ] || {
    platformId: resolvedId,
    platformName: resolvedName,
    seconds: 0,
    earnedUsd: 0,
  };

  const nextLog: ShiftLogStorage = {
    ...currentLog,
    [dateKey]: {
      date: dateKey,
      totalSeconds: existingDay.totalSeconds + addSeconds,
      totalEarnedUsd: existingDay.totalEarnedUsd + addUsd,
      platforms: {
        ...existingDay.platforms,
        [resolvedId]: {
          platformId: resolvedId,
          platformName: resolvedName,
          seconds: existingPlatform.seconds + addSeconds,
          earnedUsd: existingPlatform.earnedUsd + addUsd,
        },
      },
    },
  };

  return writeShiftLog(nextLog);
}

function getDefaultShiftState(): ShiftTimerStorageState {
  return {
    date: getTodayDateKey(),
    hourlyRateUsd: 35,
    dailyGoalUsd: 140,
    presetId: '25m',
    elapsedInCurrentBlock: 0,
    isRunning: false,
    lastTickAtMs: null,
    todaySecondsWorked: 0,
    todayCompletedBlocks: 0,
    activePlatformId: null,
    activePlatformName: null,
  };
}

function hydrateShiftState(): {
  timerState: ShiftTimerStorageState;
  shiftLog: ShiftLogStorage;
} {
  const today = getTodayDateKey();
  const defaults = getDefaultShiftState();
  const saved = readJson<Partial<ShiftTimerStorageState>>(
    STORAGE_KEYS.SHIFT_TIMER,
    {}
  );
  const legacyPomodoroCount = readJson<number>(
    STORAGE_KEYS.PRODUCTIVITY_POMODORO,
    0
  );
  let shiftLog = readShiftLog();

  const presetId: ShiftPresetId =
    saved.presetId && saved.presetId in SHIFT_PRESETS
      ? saved.presetId
      : '25m';
  const hourlyRateUsd =
    typeof saved.hourlyRateUsd === 'number' && saved.hourlyRateUsd >= 0
      ? saved.hourlyRateUsd
      : defaults.hourlyRateUsd;
  const dailyGoalUsd =
    typeof saved.dailyGoalUsd === 'number' && saved.dailyGoalUsd > 0
      ? saved.dailyGoalUsd
      : defaults.dailyGoalUsd;
  const activePlatformId =
    typeof saved.activePlatformId === 'string' && saved.activePlatformId.trim()
      ? saved.activePlatformId
      : null;
  const activePlatformName =
    typeof saved.activePlatformName === 'string' &&
    saved.activePlatformName.trim()
      ? saved.activePlatformName
      : null;

  // Roll over daily totals cleanly on a new calendar day while keeping user's rate, goal & active platform
  if (saved.date !== today) {
    return {
      timerState: {
        ...defaults,
        date: today,
        hourlyRateUsd,
        dailyGoalUsd,
        presetId,
        activePlatformId,
        activePlatformName,
      },
      shiftLog,
    };
  }

  let elapsedInCurrentBlock =
    typeof saved.elapsedInCurrentBlock === 'number' &&
    saved.elapsedInCurrentBlock >= 0
      ? saved.elapsedInCurrentBlock
      : 0;
  let todaySecondsWorked =
    typeof saved.todaySecondsWorked === 'number' &&
    saved.todaySecondsWorked >= 0
      ? saved.todaySecondsWorked
      : 0;
  let todayCompletedBlocks =
    typeof saved.todayCompletedBlocks === 'number' &&
    saved.todayCompletedBlocks >= 0
      ? saved.todayCompletedBlocks
      : legacyPomodoroCount;
  let isRunning = Boolean(saved.isRunning);
  let lastTickAtMs =
    typeof saved.lastTickAtMs === 'number' ? saved.lastTickAtMs : null;

  // Seed legacy worked seconds into today's log if shift log hasn't recorded today yet
  if (todaySecondsWorked > 0 && !shiftLog[today]) {
    shiftLog = appendToShiftLog(
      shiftLog,
      today,
      activePlatformId,
      activePlatformName,
      todaySecondsWorked,
      (todaySecondsWorked / 3600) * hourlyRateUsd
    );
  }

  // Catch up elapsed wall-clock seconds if user switched workspace tabs while timer was active
  if (isRunning && lastTickAtMs !== null) {
    const nowMs = Date.now();
    const deltaSeconds = Math.max(
      0,
      Math.min(12 * 3600, Math.floor((nowMs - lastTickAtMs) / 1000))
    );
    if (deltaSeconds > 0) {
      const preset = SHIFT_PRESETS[presetId];
      const remaining = Math.max(0, preset.seconds - elapsedInCurrentBlock);
      const advanced = Math.min(remaining, deltaSeconds);
      elapsedInCurrentBlock += advanced;
      if (preset.isPaidShift && advanced > 0) {
        todaySecondsWorked += advanced;
        shiftLog = appendToShiftLog(
          shiftLog,
          today,
          activePlatformId,
          activePlatformName,
          advanced,
          (advanced / 3600) * hourlyRateUsd
        );
      }
      if (elapsedInCurrentBlock >= preset.seconds) {
        isRunning = false;
        lastTickAtMs = null;
        if (preset.isPaidShift) {
          todayCompletedBlocks += 1;
        }
      } else {
        lastTickAtMs = nowMs;
      }
    }
  }

  return {
    timerState: {
      date: today,
      hourlyRateUsd,
      dailyGoalUsd,
      presetId,
      elapsedInCurrentBlock,
      isRunning,
      lastTickAtMs,
      todaySecondsWorked,
      todayCompletedBlocks,
      activePlatformId,
      activePlatformName,
    },
    shiftLog,
  };
}

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(
      2,
      '0'
    )}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatDurationHuman(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0) {
    return `${hours}h ${String(mins).padStart(2, '0')}m`;
  }
  if (mins > 0) {
    return `${mins}m ${secs}s`;
  }
  return `${secs}s`;
}

function formatBreakdownDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0) {
    return `${hours}h ${String(mins).padStart(2, '0')}m`;
  }
  if (mins > 0) {
    return `${mins}m`;
  }
  return `${secs}s`;
}

export const ShiftEarningsTimer: React.FC<ShiftEarningsTimerProps> = ({
  compactHeader = false,
  workMode: controlledWorkMode,
  onWorkModeChange,
  loadedPlatform,
  loadPlatformNonce,
  onClearActivePlatform,
}) => {
  const initialHydration = useMemo(() => hydrateShiftState(), []);
  const [state, setState] = useState<ShiftTimerStorageState>(
    initialHydration.timerState
  );
  const [shiftLog, setShiftLog] = useState<ShiftLogStorage>(
    initialHydration.shiftLog
  );
  const [internalWorkMode, setInternalWorkMode] =
    useState<ShiftWorkMode>('all');
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [alertsEnabled, setAlertsEnabledState] = useState<boolean>(() =>
    getAlertsEnabled()
  );

  const stateRef = useRef<ShiftTimerStorageState>(state);
  const shiftLogRef = useRef<ShiftLogStorage>(shiftLog);
  const alertsEnabledRef = useRef<boolean>(alertsEnabled);
  const lastHandledPlatformNonceRef = useRef<number | undefined>(undefined);

  stateRef.current = state;
  shiftLogRef.current = shiftLog;
  alertsEnabledRef.current = alertsEnabled;

  useEffect(() => {
    return subscribeAlertsEnabled(setAlertsEnabledState);
  }, []);

  const handleToggleAlerts = () => {
    const next = !alertsEnabled;
    setAlertsEnabled(next);
    setAlertsEnabledState(next);
    if (next) {
      void requestNotificationPermission();
    }
  };

  const activeWorkMode = controlledWorkMode ?? internalWorkMode;

  const handleSelectWorkMode = (mode: ShiftWorkMode) => {
    if (onWorkModeChange) {
      onWorkModeChange(mode);
    } else {
      setInternalWorkMode(mode);
    }
  };

  // Sync two-ways when user clicks "⏱️ Load Rate in Timer" on a platform card
  useEffect(() => {
    if (!loadedPlatform || !loadPlatformNonce) return;
    if (lastHandledPlatformNonceRef.current === loadPlatformNonce) return;
    lastHandledPlatformNonceRef.current = loadPlatformNonce;

    setState((prev) => ({
      ...prev,
      hourlyRateUsd: loadedPlatform.hourlyRateUsd,
      activePlatformId: loadedPlatform.id,
      activePlatformName: loadedPlatform.name,
    }));
  }, [loadedPlatform, loadPlatformNonce]);

  // Persist to localStorage on updates
  useEffect(() => {
    writeJson(STORAGE_KEYS.SHIFT_TIMER, state);
    writeJson(STORAGE_KEYS.PRODUCTIVITY_POMODORO, state.todayCompletedBlocks);
  }, [state]);

  // Listen to storage events across tabs/windows
  useEffect(() => {
    const syncFromStorage = () => {
      const hydrated = hydrateShiftState();
      setState(hydrated.timerState);
      setShiftLog(hydrated.shiftLog);
    };
    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === STORAGE_KEYS.SHIFT_TIMER ||
        e.key === STORAGE_KEYS.SHIFT_LOG
      ) {
        syncFromStorage();
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener(SYNC_EVENT_NAME, syncFromStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(SYNC_EVENT_NAME, syncFromStorage);
    };
  }, []);

  // Second-by-second live ticker while shift timer is running
  useEffect(() => {
    if (!state.isRunning) return;

    const interval = window.setInterval(() => {
      const prev = stateRef.current;
      if (!prev.isRunning) return;

      const today = getTodayDateKey();
      const preset = SHIFT_PRESETS[prev.presetId];
      const nextElapsed = prev.elapsedInCurrentBlock + 1;
      const baseTodaySeconds =
        prev.date === today ? prev.todaySecondsWorked : 0;
      const baseTodayBlocks =
        prev.date === today ? prev.todayCompletedBlocks : 0;

      const nextTodaySeconds = preset.isPaidShift
        ? baseTodaySeconds + 1
        : baseTodaySeconds;

      if (preset.isPaidShift) {
        const perSecUsd = Math.max(0, prev.hourlyRateUsd) / 3600;
        const nextLog = appendToShiftLog(
          shiftLogRef.current,
          today,
          prev.activePlatformId,
          prev.activePlatformName,
          1,
          perSecUsd
        );
        shiftLogRef.current = nextLog;
        setShiftLog(nextLog);
      }

      if (nextElapsed >= preset.seconds) {
        playChime('pomodoro');
        if (alertsEnabledRef.current) {
          const earnedNow = preset.isPaidShift
            ? ` ($${((preset.seconds / 3600) * Math.max(0, prev.hourlyRateUsd)).toFixed(2)} USD logged)`
            : '';
          triggerAlertDelivery(
            'PlanetAI Hub Reminder',
            `${preset.label} complete${earnedNow}! Ready for your next action.`,
            { skipSound: true }
          );
        }
        setState({
          ...prev,
          date: today,
          elapsedInCurrentBlock: preset.seconds,
          isRunning: false,
          lastTickAtMs: null,
          todaySecondsWorked: nextTodaySeconds,
          todayCompletedBlocks: preset.isPaidShift
            ? baseTodayBlocks + 1
            : baseTodayBlocks,
        });
      } else {
        setState({
          ...prev,
          date: today,
          elapsedInCurrentBlock: nextElapsed,
          lastTickAtMs: Date.now(),
          todaySecondsWorked: nextTodaySeconds,
          todayCompletedBlocks: baseTodayBlocks,
        });
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [state.isRunning]);

  const activePreset = SHIFT_PRESETS[state.presetId];
  const secondsLeft = Math.max(
    0,
    activePreset.seconds - state.elapsedInCurrentBlock
  );
  const progress = Math.min(
    1,
    Math.max(0, state.elapsedInCurrentBlock / activePreset.seconds)
  );
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const ringStroke = activePreset.isPaidShift ? '#1D4ED8' : '#059669';

  const todayEntry = shiftLog[state.date];

  const metrics = useMemo(() => {
    const safeRate = Number.isFinite(state.hourlyRateUsd)
      ? Math.max(0, state.hourlyRateUsd)
      : 0;
    const safeGoal = Number.isFinite(state.dailyGoalUsd)
      ? Math.max(1, state.dailyGoalUsd)
      : 140;

    const currentShiftEarnedUsd = activePreset.isPaidShift
      ? (state.elapsedInCurrentBlock / 3600) * safeRate
      : 0;
    const loggedTodayUsd =
      todayEntry && typeof todayEntry.totalEarnedUsd === 'number'
        ? todayEntry.totalEarnedUsd
        : (state.todaySecondsWorked / 3600) * safeRate;
    const todayEarnedUsd = loggedTodayUsd;
    const goalPercent = Math.min(100, (todayEarnedUsd / safeGoal) * 100);
    const perSecondRate = safeRate / 3600;

    return {
      currentShiftEarnedUsd,
      todayEarnedUsd,
      goalPercent,
      perSecondRate,
      safeGoal,
    };
  }, [
    state.hourlyRateUsd,
    state.dailyGoalUsd,
    state.elapsedInCurrentBlock,
    state.todaySecondsWorked,
    activePreset.isPaidShift,
    todayEntry,
  ]);

  const breakdownStats = useMemo(() => {
    const last7Keys = getLast7DateKeys();
    const todayPlatforms = Object.values(todayEntry?.platforms || {}).sort(
      (a, b) => b.earnedUsd - a.earnedUsd || b.seconds - a.seconds
    );

    let weekSeconds = 0;
    let weekEarnedUsd = 0;
    const weekPlatformTotals: Record<string, PlatformShiftBreakdown> = {};

    for (const dateKey of last7Keys) {
      const day = shiftLog[dateKey];
      if (!day) continue;
      weekSeconds += day.totalSeconds || 0;
      weekEarnedUsd += day.totalEarnedUsd || 0;
      for (const item of Object.values(day.platforms || {})) {
        const existing = weekPlatformTotals[item.platformId] || {
          platformId: item.platformId,
          platformName: item.platformName,
          seconds: 0,
          earnedUsd: 0,
        };
        weekPlatformTotals[item.platformId] = {
          platformId: item.platformId,
          platformName: item.platformName,
          seconds: existing.seconds + item.seconds,
          earnedUsd: existing.earnedUsd + item.earnedUsd,
        };
      }
    }

    const weekPlatforms = Object.values(weekPlatformTotals).sort(
      (a, b) => b.earnedUsd - a.earnedUsd || b.seconds - a.seconds
    );

    return {
      todayPlatforms,
      weekSeconds,
      weekEarnedUsd,
      weekPlatforms,
    };
  }, [shiftLog, todayEntry]);

  const selectPreset = (presetId: ShiftPresetId) => {
    setState((prev) => ({
      ...prev,
      presetId,
      elapsedInCurrentBlock: 0,
      isRunning: false,
      lastTickAtMs: null,
    }));
  };

  const toggleRun = () => {
    if (!state.isRunning) {
      markDailyRoutineComplete('live-earning');
    }
    setState((prev) => {
      const preset = SHIFT_PRESETS[prev.presetId];
      const shouldRestart = prev.elapsedInCurrentBlock >= preset.seconds;
      const nextRunning = !prev.isRunning;
      return {
        ...prev,
        elapsedInCurrentBlock: shouldRestart ? 0 : prev.elapsedInCurrentBlock,
        isRunning: nextRunning,
        lastTickAtMs: nextRunning ? Date.now() : null,
      };
    });
  };

  const handleResetShift = () => {
    setState((prev) => ({
      ...prev,
      elapsedInCurrentBlock: 0,
      isRunning: false,
      lastTickAtMs: null,
    }));
  };

  const handleResetTodaySummary = () => {
    const today = getTodayDateKey();
    const updatedLog = { ...shiftLogRef.current };
    delete updatedLog[today];
    const pruned = writeShiftLog(updatedLog);
    shiftLogRef.current = pruned;
    setShiftLog(pruned);

    setState((prev) => ({
      ...prev,
      date: today,
      elapsedInCurrentBlock: 0,
      isRunning: false,
      lastTickAtMs: null,
      todaySecondsWorked: 0,
      todayCompletedBlocks: 0,
    }));
  };

  const handleClearPlatformTag = () => {
    setState((prev) => ({
      ...prev,
      activePlatformId: null,
      activePlatformName: null,
    }));
    onClearActivePlatform?.();
  };

  return (
    <div
      id="shift-earnings-timer"
      className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      {/* Top Bar + Today's Summary Badge & 7-Day Breakdown Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-[#1D4ED8]">
            <Timer className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
              Live Shift &amp; Payout Suite
            </p>
            <h3
              className={`font-display font-bold tracking-tight text-slate-900 ${
                compactHeader ? 'text-lg' : 'text-xl'
              }`}
            >
              Shift Focus Timer &amp; Live USD Earnings Counter
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Today's Summary Badge Saved in localStorage */}
          <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <span className="font-semibold text-slate-800">
              Today&apos;s Summary ({state.date}):
            </span>
            <span className="font-mono font-bold text-emerald-700 tabular-nums">
              ${metrics.todayEarnedUsd.toFixed(2)} USD
            </span>
            <span className="text-slate-400" aria-hidden="true">
              ·
            </span>
            <span className="font-mono font-semibold text-slate-700 tabular-nums">
              {formatDurationHuman(state.todaySecondsWorked)}
            </span>
            <span className="text-slate-400" aria-hidden="true">
              ·
            </span>
            <span className="font-mono font-semibold text-slate-700 tabular-nums">
              {state.todayCompletedBlocks}{' '}
              {state.todayCompletedBlocks === 1 ? 'shift' : 'shifts'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleToggleAlerts}
            aria-pressed={alertsEnabled}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
              alertsEnabled
                ? 'border-[#2563EB] bg-blue-50 text-[#1D4ED8]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-[#1D4ED8]/40 hover:bg-slate-50 hover:text-[#1D4ED8]'
            }`}
          >
            {alertsEnabled ? (
              <>
                <Bell className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" aria-hidden="true" />
                <span>🔔 Alerts: On</span>
              </>
            ) : (
              <>
                <BellOff className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                <span>🔔 Alerts: Off</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowBreakdown((prev) => !prev)}
            aria-expanded={showBreakdown}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
              showBreakdown
                ? 'border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-[#1D4ED8]/40 hover:bg-slate-50 hover:text-[#1D4ED8]'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>📊 View 7-Day Platform Breakdown</span>
            {showBreakdown ? (
              <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Today & 7-Day Platform Breakdown */}
      {showBreakdown && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Today's Earnings by Platform */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-800">
                  Today&apos;s Earnings by Platform
                </h4>
                <span className="font-mono text-[11px] font-semibold text-emerald-700 tabular-nums">
                  ${metrics.todayEarnedUsd.toFixed(2)} today
                </span>
              </div>

              {breakdownStats.todayPlatforms.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {breakdownStats.todayPlatforms.map((item) => (
                    <div
                      key={item.platformId}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                    >
                      <span className="font-semibold text-slate-900">
                        {item.platformName}:
                      </span>
                      <span className="font-mono text-slate-700 tabular-nums">
                        {formatBreakdownDuration(item.seconds)}
                      </span>
                      <span className="font-mono font-bold text-emerald-700 tabular-nums">
                        (${item.earnedUsd.toFixed(2)})
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2.5 text-xs text-slate-500">
                  No shift time logged yet today. Click{' '}
                  <span className="font-semibold text-slate-700">
                    Load Rate in Timer
                  </span>{' '}
                  on any platform card below and press Start Shift.
                </p>
              )}
            </div>

            {/* Past 7 Days Total Hours & USD Earned */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-800">
                  Past 7 Days Total Hours &amp; USD Earned
                </h4>
                <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1D4ED8]">
                  Browser-Local · Zero Login
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-baseline gap-4">
                <div>
                  <span className="block text-[11px] font-medium text-slate-500">
                    7-Day Total Hours
                  </span>
                  <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                    {formatBreakdownDuration(breakdownStats.weekSeconds)}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-slate-500">
                    7-Day USD Earned
                  </span>
                  <span className="font-mono text-lg font-bold text-emerald-700 tabular-nums">
                    ${breakdownStats.weekEarnedUsd.toFixed(2)} USD
                  </span>
                </div>
              </div>

              {breakdownStats.weekPlatforms.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5">
                  {breakdownStats.weekPlatforms.map((item) => (
                    <span
                      key={item.platformId}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700"
                    >
                      <span className="font-semibold text-slate-900">
                        {item.platformName}:
                      </span>
                      <span className="font-mono tabular-nums">
                        {formatBreakdownDuration(item.seconds)} ($
                        {item.earnedUsd.toFixed(2)})
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* "Pick Your Platform" 3-Pill Work-Mode Selector + Recommendation Pill */}
      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Pick Your Platform:
          </span>
          <div
            role="tablist"
            aria-label="Filter shift timer by work mode"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1"
          >
            {(
              [
                { id: 'all', label: 'All Modes' },
                { id: 'passive', label: 'Passive Recording' },
                { id: 'active', label: 'Active AI & Voice' },
              ] as const
            ).map((mode) => {
              const isSelected = activeWorkMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectWorkMode(mode.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Subtle Mode Recommendation Pill */}
        {activeWorkMode === 'passive' && (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800">
            <Sparkles
              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <span>
              Background platforms such as GlooTrain and Loggy3 are listed below.{' '}
              <strong className="font-semibold">
                Enter your own hourly rate from the platform you use.
              </strong>
            </span>
          </div>
        )}

        {activeWorkMode === 'active' && (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-800">
            <Sparkles
              className="h-3.5 w-3.5 shrink-0 text-[#2563EB]"
              aria-hidden="true"
            />
            <span>
              Recommended for 25m–1h focus sprints:{' '}
              <strong className="font-semibold">micro1 (check the site for pay)</strong>
            </span>
          </div>
        )}

        {activeWorkMode === 'all' && (
          <p className="text-xs font-medium text-slate-500">
            Select a work mode to highlight matching platforms or load any rate
            below.
          </p>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Shift Presets, Circular Countdown & Controls */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 text-center lg:col-span-7">
          {/* Quick Preset Shift Buttons */}
          <div
            role="tablist"
            aria-label="Shift focus timer presets"
            className="mx-auto grid w-full grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 sm:grid-cols-4"
          >
            {(['25m', '1h', '4h', '5m-break'] as const).map((presetKey) => {
              const cfg = SHIFT_PRESETS[presetKey];
              const isSelected = state.presetId === presetKey;
              return (
                <button
                  key={presetKey}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => selectPreset(presetKey)}
                  className={`min-h-[38px] rounded-lg px-2.5 py-1.5 text-center text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-[#1D4ED8] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {cfg.label}
                </button>
              );
            })}
          </div>

          {/* Active Platform Tag */}
          {state.activePlatformName && (
            <div className="mt-3 flex justify-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                <span>
                  Active Platform: {state.activePlatformName} · $
                  {state.hourlyRateUsd.toFixed(2)}/hr
                </span>
                <button
                  type="button"
                  onClick={handleClearPlatformTag}
                  aria-label={`Clear active platform ${state.activePlatformName}`}
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full text-blue-600 transition-colors hover:bg-blue-200/70 hover:text-blue-900"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            </div>
          )}

          {/* Circular SVG Ring + Countdown + Live Ticking Shift Earnings */}
          <div className="relative mx-auto mt-5 flex h-56 w-56 items-center justify-center">
            <svg className="h-56 w-56 -rotate-90" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="10"
              />
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke={ringStroke}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{
                  transition: 'stroke-dashoffset 300ms linear',
                }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
              <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-4xl">
                {formatCountdown(secondsLeft)}
              </span>
              <span className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
                {activePreset.label}
              </span>
              {activePreset.isPaidShift && (
                <span className="mt-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-700 tabular-nums">
                  +${metrics.currentShiftEarnedUsd.toFixed(4)}
                </span>
              )}
            </div>
          </div>

          <p className="mt-2 text-xs text-slate-600">{activePreset.hint}</p>

          {/* Primary Controls */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={toggleRun}
              className="inline-flex min-h-[44px] min-w-[144px] items-center justify-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-blue-700"
            >
              {state.isRunning ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Pause Shift</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {state.elapsedInCurrentBlock > 0 &&
                    state.elapsedInCurrentBlock < activePreset.seconds
                      ? 'Resume Shift'
                      : 'Start Shift'}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleResetShift}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Reset Timer</span>
            </button>

            <button
              type="button"
              onClick={() => playChime('pomodoro')}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
            >
              <Volume2 className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
              <span>Test Chime</span>
            </button>
          </div>
        </div>

        {/* Right: Hourly Rate Input, Live USD Counter & Daily Earnings Goal Bar */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <div className="space-y-4">
            {/* Live USD Total Display */}
            <div className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-blue-50/40 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                  <Coins className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Live USD Earned Today</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    state.isRunning && activePreset.isPaidShift
                      ? 'bg-emerald-600 text-white animate-pulse'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {state.isRunning && activePreset.isPaidShift
                    ? `+$${metrics.perSecondRate.toFixed(4)}/s LIVE`
                    : 'READY'}
                </span>
              </div>

              <p className="mt-2 font-mono text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                ${metrics.todayEarnedUsd.toFixed(4)}
              </p>
              <p className="mt-1 font-mono text-xs text-slate-600 tabular-nums">
                Active rate: ${state.hourlyRateUsd.toFixed(2)}/hr
                {state.activePlatformName ? ` (${state.activePlatformName})` : ''} ·{' '}
                {formatDurationHuman(state.todaySecondsWorked)} logged today
              </p>
            </div>

            {/* Hourly Rate & Daily Goal Inputs */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="shift-hourly-rate"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Hourly Rate (USD/hr)
                </label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-xs font-semibold text-slate-500">
                    $
                  </span>
                  <input
                    id="shift-hourly-rate"
                    type="number"
                    min={0}
                    max={1000}
                    step="any"
                    value={state.hourlyRateUsd}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setState((prev) => ({
                        ...prev,
                        hourlyRateUsd:
                          Number.isFinite(val) && val >= 0 ? val : 0,
                      }));
                    }}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-7 font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="shift-daily-goal"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Daily Goal (USD)
                </label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-xs font-semibold text-slate-500">
                    $
                  </span>
                  <input
                    id="shift-daily-goal"
                    type="number"
                    min={1}
                    max={10000}
                    step={5}
                    value={state.dailyGoalUsd}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setState((prev) => ({
                        ...prev,
                        dailyGoalUsd:
                          Number.isFinite(val) && val > 0 ? val : 10,
                      }));
                    }}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-7 font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Daily Earnings Goal Progress Bar */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  <Target className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                  <span>Daily Earnings Goal</span>
                </span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {metrics.goalPercent.toFixed(1)}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-valuenow={Math.round(metrics.goalPercent)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Daily USD earnings goal progress"
                className="h-3 w-full overflow-hidden rounded-full bg-slate-200"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-300"
                  style={{ width: `${Math.max(2, metrics.goalPercent)}%` }}
                />
              </div>

              <div className="flex items-center justify-between font-mono text-[11px] text-slate-600 tabular-nums">
                <span>Earned: ${metrics.todayEarnedUsd.toFixed(2)}</span>
                <span>Goal: ${metrics.safeGoal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetTodaySummary}
            className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            Reset Today&apos;s Shift &amp; USD Counter
          </button>
        </div>
      </div>
    </div>
  );
};
