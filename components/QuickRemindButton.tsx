import React, { useEffect, useRef, useState } from 'react';
import { Bell, Check, Clock } from 'lucide-react';
import {
  getNotificationPermissionState,
  requestNotificationPermission,
  scheduleReminder,
} from '../utils/reminderEngine';

interface QuickRemindButtonProps {
  taskTitle: string;
  source: string;
  compact?: boolean;
}

const REMIND_PRESETS: Array<{ label: string; minutes: number }> = [
  { label: 'In 30m', minutes: 30 },
  { label: 'In 1h', minutes: 60 },
  { label: 'In 2h', minutes: 120 },
];

export const QuickRemindButton: React.FC<QuickRemindButtonProps> = ({
  taskTitle,
  source,
  compact = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [confirmedLabel, setConfirmedLabel] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  const handleSchedule = (label: string, minutes: number) => {
    scheduleReminder({
      title: taskTitle,
      delayMinutes: minutes,
      source,
      requestPermission: true,
    });
    setIsOpen(false);
    setConfirmedLabel(label);
    window.setTimeout(() => {
      setConfirmedLabel((prev) => (prev === label ? null : prev));
    }, 2400);
  };

  const perm = getNotificationPermissionState();

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        title="Schedule browser reminder"
        className={`inline-flex items-center gap-1 rounded-xl border font-semibold transition-colors ${
          confirmedLabel
            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
            : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-[#1D4ED8]'
        } ${compact ? 'min-h-[30px] px-2.5 py-1 text-[11px]' : 'min-h-[36px] px-3 py-1.5 text-xs'}`}
      >
        {confirmedLabel ? (
          <>
            <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{confirmedLabel}</span>
          </>
        ) : (
          <>
            <Clock className="h-3 w-3 shrink-0 text-[#2563EB]" aria-hidden="true" />
            <span>⏰ Remind Me</span>
          </>
        )}
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="Choose reminder delay"
          className="absolute right-0 bottom-full z-30 mb-1.5 w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
        >
          <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Remind Me
          </p>
          <div className="flex flex-col gap-1">
            {REMIND_PRESETS.map((preset) => (
              <button
                key={preset.minutes}
                type="button"
                role="menuitem"
                onClick={() => handleSchedule(preset.label, preset.minutes)}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-blue-50 hover:text-[#1D4ED8]"
              >
                <span>{preset.label}</span>
                <span className="text-[10px] font-medium text-slate-400">
                  Local Alert
                </span>
              </button>
            ))}
          </div>
          {perm === 'default' && (
            <button
              type="button"
              onClick={() => void requestNotificationPermission()}
              className="mt-1.5 flex w-full items-center justify-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2 py-1.5 text-[11px] font-semibold text-[#1D4ED8] hover:bg-blue-100"
            >
              <Bell className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>🔔 Enable Alerts</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
