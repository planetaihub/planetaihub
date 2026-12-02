import React, { useEffect, useState } from 'react';
import {
  Calculator,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  Clock,
  Headphones,
  Timer,
} from 'lucide-react';
import { HilltopBanner } from '../HilltopBanner';
import { Tier1TeamClocksStrip } from '../Tier1TeamClocksStrip';
import { AmbientSoundTool } from './productivity/AmbientSoundTool';
import { CalculatorTool } from './productivity/CalculatorTool';
import { ClockAlarmTool } from './productivity/ClockAlarmTool';
import { NotesCalendarTool } from './productivity/NotesCalendarTool';
import { PomodoroTool } from './productivity/PomodoroTool';
import { SnippetsTool } from './productivity/SnippetsTool';

export type ProductivityToolId =
  | 'clock'
  | 'pomodoro'
  | 'snippets'
  | 'notes'
  | 'ambient'
  | 'calculator';

interface ProductivityTabProps {
  externalToolTrigger?: {
    tool: ProductivityToolId;
    nonce: number;
  } | null;
}

const PRODUCTIVITY_TOOLS: Array<{
  id: ProductivityToolId;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'clock', label: 'Clock & Alarm', Icon: Clock },
  { id: 'pomodoro', label: 'Shift & USD Timer', Icon: Timer },
  { id: 'snippets', label: 'Quick Snippets', Icon: ClipboardList },
  { id: 'notes', label: 'Notes & Calendar', Icon: CalendarDays },
  { id: 'ambient', label: 'Ambient Sound Machine', Icon: Headphones },
  { id: 'calculator', label: 'Calculator', Icon: Calculator },
];

export const ProductivityTab: React.FC<ProductivityTabProps> = ({
  externalToolTrigger,
}) => {
  const [activeTool, setActiveTool] = useState<ProductivityToolId>(
    externalToolTrigger?.tool || 'pomodoro'
  );

  useEffect(() => {
    if (!externalToolTrigger?.tool) return;
    setActiveTool(externalToolTrigger.tool);
    if (externalToolTrigger.tool === 'pomodoro' && typeof document !== 'undefined') {
      window.setTimeout(() => {
        document
          .getElementById('shift-earnings-timer')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [externalToolTrigger?.nonce, externalToolTrigger?.tool]);

  return (
    <section
      aria-labelledby="productivity-heading"
      className="w-full max-w-full overflow-x-hidden space-y-6"
    >
      <Tier1TeamClocksStrip />

      <div className="border-b border-slate-200 pb-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-[#1D4ED8]">
            <CheckSquare className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              Deep Work Suite
            </p>
            <h2
              id="productivity-heading"
              className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance"
            >
              Daily Productivity
            </h2>
          </div>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
          Six offline-capable focus tools—world clock &amp; alarm, Shift &amp; Live USD Earnings Timer, clipboard snippets, notes calendar, Web Audio ambient synthesizer, and scientific calculator.
        </p>
      </div>

      {/* Responsive 2-Column Mobile / 6-Column Desktop Sub-Tab Grid (Zero Horizontal Scroll) */}
      <div className="w-full max-w-full rounded-2xl border border-slate-200 bg-slate-50 p-2 shadow-2xs">
        <div
          role="tablist"
          aria-label="Daily Productivity tools"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
        >
          {PRODUCTIVITY_TOOLS.map(({ id, label, Icon }) => {
            const isSelected = activeTool === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTool(id)}
                className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-center text-xs font-semibold leading-snug whitespace-normal transition-all ${
                  isSelected
                    ? 'bg-[#1D4ED8] text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <HilltopBanner scriptSrc="//massivesalad.com/b.XTVlsKdaGvlA0oYMWGcR/ye/mo9PuPZ_U/l/kQPuTAcS2UO/DOEr4/OWD/E/tmNKzyYe4GMaTegB4fNTQK" />

      <div>
        {activeTool === 'clock' && <ClockAlarmTool />}
        {activeTool === 'pomodoro' && <PomodoroTool />}
        {activeTool === 'snippets' && <SnippetsTool />}
        {activeTool === 'notes' && <NotesCalendarTool />}
        {activeTool === 'ambient' && <AmbientSoundTool />}
        {activeTool === 'calculator' && <CalculatorTool />}
      </div>
    </section>
  );
};
