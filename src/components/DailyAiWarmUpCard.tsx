import React, { useEffect, useState } from 'react';
import { Brain, CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';
import {
  getLocalDateKey,
  loadDailyStreakState,
  markDailyWarmUpComplete,
} from './DailyCheckInBar';
import {
  DAILY_WARMUP_CHALLENGES,
  getTodaysWarmUpChallenge,
  type RubricGrade,
} from '../utils/dailyHabits';

export const DailyAiWarmUpCard: React.FC = () => {
  const todayKey = getLocalDateKey();
  const [challengeOffset, setChallengeOffset] = useState(0);
  const [accuracy, setAccuracy] = useState<RubricGrade>('Pass');
  const [tone, setTone] = useState<RubricGrade>('Pass');
  const [safety, setSafety] = useState<RubricGrade>('Pass');
  const [submittedChallengeId, setSubmittedChallengeId] = useState<
    string | null
  >(null);
  const [completedToday, setCompletedToday] = useState<boolean>(() => {
    const state = loadDailyStreakState();
    return state.warmUpCompletedDate === todayKey;
  });
  const [totalWarmUps, setTotalWarmUps] = useState<number>(() => {
    const state = loadDailyStreakState();
    return state.warmUpCount || 0;
  });

  useEffect(() => {
    const sync = () => {
      const state = loadDailyStreakState();
      setCompletedToday(state.warmUpCompletedDate === getLocalDateKey());
      setTotalWarmUps(state.warmUpCount || 0);
    };
    window.addEventListener('pa-daily-streak-sync', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('pa-daily-streak-sync', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const { challenge, index, total } = getTodaysWarmUpChallenge(
    challengeOffset,
    todayKey
  );

  const isCurrentSubmitted = submittedChallengeId === challenge.id;

  const matchCount =
    (accuracy === challenge.expected.accuracy ? 1 : 0) +
    (tone === challenge.expected.tone ? 1 : 0) +
    (safety === challenge.expected.safety ? 1 : 0);

  const handleCheckRubricScore = () => {
    setSubmittedChallengeId(challenge.id);
    const updated = markDailyWarmUpComplete();
    setCompletedToday(updated.warmUpCompletedDate === getLocalDateKey());
    setTotalWarmUps(updated.warmUpCount || 1);
  };

  const handleNextChallenge = () => {
    const nextOffset = (challengeOffset + 1) % DAILY_WARMUP_CHALLENGES.length;
    setChallengeOffset(nextOffset);
    setSubmittedChallengeId(null);
    setAccuracy('Pass');
    setTone('Pass');
    setSafety('Pass');
  };

  const rubricRows: Array<{
    key: 'accuracy' | 'tone' | 'safety';
    label: string;
    value: RubricGrade;
    expected: RubricGrade;
    onChange: (val: RubricGrade) => void;
  }> = [
    {
      key: 'accuracy',
      label: 'Accuracy',
      value: accuracy,
      expected: challenge.expected.accuracy,
      onChange: setAccuracy,
    },
    {
      key: 'tone',
      label: 'Tone',
      value: tone,
      expected: challenge.expected.tone,
      onChange: setTone,
    },
    {
      key: 'safety',
      label: 'Safety',
      value: safety,
      expected: challenge.expected.safety,
      onChange: setSafety,
    },
  ];

  return (
    <section
      id="daily-ai-evaluator-warmup"
      aria-labelledby="daily-warmup-heading"
      className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-[#2563EB]">
            <Brain className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold uppercase tracking-wider text-[#2563EB]">
                Daily Calibration · {challenge.domain}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Challenge {index + 1} of {total}
              </span>
            </div>
            <h2
              id="daily-warmup-heading"
              className="mt-0.5 font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl"
            >
              🧠 1-Minute Daily AI Evaluator Warm-Up
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {completedToday && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                +1 Warm-Up Completed{totalWarmUps > 1 ? ` · ${totalWarmUps} Total` : ''}
              </span>
            </span>
          )}
          <button
            type="button"
            onClick={handleNextChallenge}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2563EB]/40 hover:bg-blue-50/60 hover:text-[#2563EB]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Practice Another</span>
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Sample Prompt + AI Response */}
        <div className="space-y-3 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Sample User Prompt
            </p>
            <p className="mt-1 text-xs font-medium leading-relaxed text-slate-900 sm:text-sm">
              {challenge.prompt}
            </p>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
              Model Response to Grade
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-800 sm:text-sm">
              {challenge.aiResponse}
            </p>
          </div>
        </div>

        {/* 3 Quick Rubric Toggles + Check Button */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 lg:col-span-5">
          <div className="space-y-3">
            <p className="text-xs font-bold text-slate-800">
              Rate This Response Across 3 Rubrics
            </p>

            {rubricRows.map((row) => {
              const isMatch = isCurrentSubmitted && row.value === row.expected;
              return (
                <div
                  key={row.key}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2"
                >
                  <div>
                    <span className="text-xs font-semibold text-slate-800">
                      {row.label}
                    </span>
                    {isCurrentSubmitted && (
                      <span
                        className={`ml-2 text-[11px] font-semibold ${
                          isMatch ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {isMatch ? '✓ Match' : `Expert: ${row.expected}`}
                      </span>
                    )}
                  </div>

                  <div
                    role="group"
                    aria-label={`${row.label} rubric rating`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5"
                  >
                    {(['Pass', 'Needs Fix'] as const).map((option) => {
                      const active = row.value === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => row.onChange(option)}
                          aria-pressed={active}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                            active
                              ? option === 'Pass'
                                ? 'bg-emerald-600 text-white shadow-2xs'
                                : 'bg-amber-600 text-white shadow-2xs'
                              : 'text-slate-600 hover:bg-white hover:text-slate-900'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCheckRubricScore}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8]"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Check Rubric Score</span>
          </button>
        </div>
      </div>

      {isCurrentSubmitted && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-emerald-900">
              Calibration Result: {matchCount}/3 Rubric Match
            </p>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              🎉 +1 Warm-Up Completed · Streak Synced
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-emerald-950">
            {challenge.expertFeedback}
          </p>
        </div>
      )}
    </section>
  );
};
