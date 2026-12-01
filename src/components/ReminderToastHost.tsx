import React, { useEffect, useState } from 'react';
import { BellRing, X } from 'lucide-react';
import {
  checkDueReminders,
  subscribeReminderToast,
  type ReminderToastPayload,
} from '../utils/reminderEngine';

const POLL_INTERVAL_MS = 15_000;
const TOAST_AUTO_DISMISS_MS = 12_000;

export const ReminderToastHost: React.FC = () => {
  const [toasts, setToasts] = useState<ReminderToastPayload[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeReminderToast((payload) => {
      setToasts((prev) => [...prev.slice(-2), payload]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== payload.id));
      }, TOAST_AUTO_DISMISS_MS);
    });

    // Poll due reminders every 15 seconds while the app is open (never auto-requests permission)
    checkDueReminders();
    const intervalId = window.setInterval(() => {
      checkDueReminders();
    }, POLL_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkDueReminders();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      unsubscribe();
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="assertive"
      className="no-print fixed top-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-blue-400/40 bg-[#2563EB] px-4 py-3 text-white shadow-xl"
        >
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <BellRing className="h-4 w-4 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-xs font-bold tracking-tight text-white">
              {toast.title}
            </p>
            <p className="mt-0.5 text-xs leading-snug text-blue-50">
              {toast.body}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setToasts((prev) => prev.filter((item) => item.id !== toast.id))
            }
            aria-label="Dismiss reminder"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-blue-100 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
};
