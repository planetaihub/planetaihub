import React, { useEffect, useState } from 'react';
import {
  Bell,
  BellOff,
  CheckCircle2,
  Eye,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getAlertsEnabled,
  requestNotificationPermission,
  setAlertsEnabled,
  subscribeAlertsEnabled,
  triggerAlertDelivery,
} from '../../../utils/reminderEngine';
import { readJson, STORAGE_KEYS, writeJson } from '../../../utils/storage';
import { playChime } from '../../../utils/webAudio';

interface BreakLogState {
  date: string;
  completedBreaks: number;
}

const WORK_DURATION_SECONDS = 20 * 60;
const BREAK_DURATION_SECONDS = 20;

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadBreakLog(): BreakLogState {
  const today = getTodayIso();
  const saved = readJson<BreakLogState | null>(
    STORAGE_KEYS.HEALTH_BREAK_TIMER,
    null
  );
  if (saved && saved.date === today && typeof saved.completedBreaks === 'number') {
    return saved;
  }
  return { date: today, completedBreaks: 0 };
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const EyeBreakTimerTool: React.FC = () => {
  const [phase, setPhase] = useState<'work' | 'break'>('work');
  const [secondsLeft, setSecondsLeft] = useState<number>(WORK_DURATION_SECONDS);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [alertsEnabled, setAlertsEnabledState] = useState<boolean>(() =>
    getAlertsEnabled()
  );
  const [breakLog, setBreakLog] = useState<BreakLogState>(() => loadBreakLog());
  const [alertMessage, setAlertMessage] = useState<string>('');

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

  const recordCompletedBreak = () => {
    const today = getTodayIso();
    setBreakLog((prev) => {
      const baseCount = prev.date === today ? prev.completedBreaks : 0;
      const next: BreakLogState = {
        date: today,
        completedBreaks: baseCount + 1,
      };
      writeJson(STORAGE_KEYS.HEALTH_BREAK_TIMER, next);
      return next;
    });
  };

  useEffect(() => {
    if (!isRunning) return;

    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        if (phase === 'work') {
          if (soundEnabled) {
            playChime('pomodoro');
          }
          if (alertsEnabled) {
            triggerAlertDelivery(
              'PlanetAI Hub Reminder',
              '20-20-20 Break Active: Look 20 feet away and roll your shoulders back for 20 seconds.',
              { skipSound: soundEnabled }
            );
          }
          setPhase('break');
          setAlertMessage(
            '20-20-20 Break Active: Look at something 20 feet away and roll your shoulders back for 20 seconds.'
          );
          return BREAK_DURATION_SECONDS;
        }

        // Break finished
        if (soundEnabled) {
          playChime('alarm');
        }
        if (alertsEnabled) {
          triggerAlertDelivery(
            'PlanetAI Hub Reminder',
            '20-20-20 Eye Break complete! Ready for your next 20-minute focus block.',
            { skipSound: soundEnabled }
          );
        }
        recordCompletedBreak();
        setPhase('work');
        setIsRunning(false);
        setAlertMessage(
          'Great reset! Break logged. Ready for your next 20-minute focus block.'
        );
        return WORK_DURATION_SECONDS;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [isRunning, phase, soundEnabled, alertsEnabled]);

  const handleToggleRun = () => {
    setAlertMessage('');
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    setPhase('work');
    setSecondsLeft(WORK_DURATION_SECONDS);
    setAlertMessage('');
  };

  const handleTriggerBreakNow = () => {
    if (soundEnabled) {
      playChime('pomodoro');
    }
    setPhase('break');
    setSecondsLeft(BREAK_DURATION_SECONDS);
    setIsRunning(true);
    setAlertMessage(
      '20-20-20 Break Active: Look at something 20 feet away and stretch your neck & shoulders for 20 seconds.'
    );
  };

  const handleCompleteBreakManually = () => {
    if (soundEnabled) {
      playChime('alarm');
    }
    recordCompletedBreak();
    setPhase('work');
    setSecondsLeft(WORK_DURATION_SECONDS);
    setIsRunning(false);
    setAlertMessage('Break completed and added to today’s counter.');
  };

  const totalForPhase =
    phase === 'work' ? WORK_DURATION_SECONDS : BREAK_DURATION_SECONDS;
  const progressPct = Math.min(
    100,
    Math.max(0, Math.round(((totalForPhase - secondsLeft) / totalForPhase) * 100))
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main 20-20-20 Timer Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-[#1D4ED8]">
                <Eye className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  20-20-20 Eye &amp; Posture Break Timer
                </h3>
                <p className="text-xs text-slate-500">
                  Every 20 min, rest your eyes 20 ft away for 20 sec &amp; un-hunch shoulders
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleAlerts}
                aria-pressed={alertsEnabled}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  alertsEnabled
                    ? 'border-[#2563EB] bg-blue-50 text-[#1D4ED8]'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {alertsEnabled ? (
                  <>
                    <Bell className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                    <span>🔔 Alerts: On</span>
                  </>
                ) : (
                  <>
                    <BellOff className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>🔔 Alerts: Off</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setSoundEnabled((prev) => !prev)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                {soundEnabled ? (
                  <>
                    <Volume2 className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                    <span>Chime On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>Muted</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Active Visual Alert Banner */}
          {(phase === 'break' || alertMessage) && (
            <div
              role="status"
              className={`mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium ${
                phase === 'break'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-blue-200 bg-blue-50 text-[#1D4ED8]'
              }`}
            >
              <Bell className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="leading-relaxed">
                {alertMessage ||
                  '20-20-20 Break Active: Look 20 feet away and stretch your posture.'}
              </span>
            </div>
          )}

          {/* Countdown Display */}
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/70 px-6 py-8 text-center">
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                phase === 'break'
                  ? 'border border-emerald-200 bg-emerald-100 text-emerald-800'
                  : 'border border-blue-200 bg-blue-50 text-[#1D4ED8]'
              }`}
            >
              {phase === 'break' ? '20-Second Eye & Posture Reset' : '20-Minute Screen Focus'}
            </span>

            <p className="mt-4 font-mono text-5xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-6xl">
              {formatClock(secondsLeft)}
            </p>

            {/* Clean Progress Bar */}
            <div className="mt-5 h-2 w-full max-w-sm overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full transition-all duration-500 ${
                  phase === 'break' ? 'bg-emerald-600' : 'bg-[#2563EB]'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleRun}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#2563EB] px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8]"
              >
                {isRunning ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>{phase === 'break' ? 'Resume Break' : 'Start 20m Timer'}</span>
                  </>
                )}
              </button>

              {phase === 'work' ? (
                <button
                  type="button"
                  onClick={handleTriggerBreakNow}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-blue-100"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>Take 20s Break Now</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCompleteBreakManually}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Log Break &amp; Restart</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* Daily Completed Breaks Counter & Ergonomic Checklist */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              Daily Wellness Streak
            </p>
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <div>
                <p className="font-mono text-4xl font-bold text-slate-900 tabular-nums">
                  {breakLog.completedBreaks}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  Completed Breaks Today ({breakLog.date})
                </p>
              </div>
              <button
                type="button"
                onClick={handleCompleteBreakManually}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-blue-100"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>+1 Break</span>
              </button>
            </div>
            <p className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-500">
              Target 8–12 micro-breaks across an 8-hour remote AI or coding shift. Saved locally in your browser.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 shadow-2xs">
            <h4 className="font-display text-sm font-bold text-slate-900">
              20-Second Posture Reset Checklist
            </h4>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                <span>Focus eyes on a window or object at least 20 feet away and blink slowly 5 times.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                <span>Drop your shoulders away from your ears and squeeze shoulder blades gently for 5 seconds.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                <span>Relax wrists off the desk edge and take two deep diaphragmatic breaths before resuming.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
