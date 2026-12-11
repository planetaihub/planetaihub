import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  CheckSquare,
  ClipboardCheck,
  FileText,
  Mail,
  MessageSquare,
  Mic,
  RotateCcw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type { ApplicationStatus, TrackedJobEntry } from '../../types';
import type {
  CareerPrepPayload,
  CareerToolId,
} from '../../utils/careerPrepTemplates';
import { ApplicationTrackerPanel } from '../ApplicationTrackerPanel';
import { EmailDrafterTool } from './career/EmailDrafterTool';
import { InterviewPrepTool } from './career/InterviewPrepTool';
import { ResumeBuilderTool } from './career/ResumeBuilderTool';
import { RolePrepHubTool } from './career/RolePrepHubTool';
import { PromptBuilderTool } from './career/PromptBuilderTool';
import { RubricSimulatorTool } from './career/RubricSimulatorTool';
import { VoiceSampleTool } from './career/VoiceSampleTool';

interface CareerStudioTabProps {
  prepPayload?: CareerPrepPayload | null;
  onLoadPrepPayload?: (payload: CareerPrepPayload) => void;
  onClearPrepPayload?: () => void;
  trackedJobs?: TrackedJobEntry[];
  onUpdateTrackedStatus?: (jobId: string, status: ApplicationStatus) => void;
  onUpdateTrackedFollowUp?: (jobId: string, followUpDate: string) => void;
  onUpdateTrackedNote?: (jobId: string, notes: string) => void;
  onRemoveTrackedJob?: (jobId: string) => void;
  onAddCustomTrackedJob?: (
    entry: Omit<TrackedJobEntry, 'trackedAt' | 'updatedAt'>
  ) => void;
  onOpenPrepKitByTrackedJob?: (entry: TrackedJobEntry) => void;
  onBrowseJobs?: () => void;
}

const CAREER_TOOLS: Array<{
  id: CareerToolId;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'role-prep', label: 'Role Prep Hub', Icon: Briefcase },
  { id: 'resume', label: 'Resume & Cover Letter', Icon: FileText },
  { id: 'interview', label: 'Mock Interview Script', Icon: MessageSquare },
  { id: 'email', label: 'Quick Email Drafter', Icon: Mail },
  { id: 'rubric-voice', label: 'Rubric & Voice Prep', Icon: Mic },
  { id: 'prompt-builder', label: 'AI Prompt Builder', Icon: Wand2 },
  { id: 'tracker', label: 'Application Tracker', Icon: ClipboardCheck },
];

export const CareerStudioTab: React.FC<CareerStudioTabProps> = ({
  prepPayload,
  onLoadPrepPayload,
  onClearPrepPayload,
  trackedJobs = [],
  onUpdateTrackedStatus,
  onUpdateTrackedFollowUp,
  onUpdateTrackedNote,
  onRemoveTrackedJob,
  onAddCustomTrackedJob,
  onOpenPrepKitByTrackedJob,
  onBrowseJobs,
}) => {
  const safeTrackedJobs = Array.isArray(trackedJobs) ? trackedJobs : [];
  const [activeTool, setActiveTool] = useState<CareerToolId>(
    prepPayload?.targetTool || 'role-prep'
  );
  const [clearSignal, setClearSignal] = useState(0);

  useEffect(() => {
    if (prepPayload?.targetTool) {
      setActiveTool(prepPayload.targetTool);
      if (prepPayload.targetTool === 'tracker' && typeof document !== 'undefined') {
        window.setTimeout(() => {
          document
            .getElementById('application-tracker-panel')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    }
  }, [prepPayload?.nonce, prepPayload?.targetTool]);

  const handleResetToBlank = () => {
    setClearSignal((n) => n + 1);
    onClearPrepPayload?.();
  };

  const handleEditResumeFromBundle = (payload: CareerPrepPayload) => {
    if (onLoadPrepPayload) {
      onLoadPrepPayload(payload);
    } else {
      setActiveTool('resume');
    }
  };

  const handlePracticeInterviewFromBundle = (payload: CareerPrepPayload) => {
    if (onLoadPrepPayload) {
      onLoadPrepPayload(payload);
    } else {
      setActiveTool('interview');
    }
  };

  const showTopResetBar = Boolean(
    prepPayload ||
      activeTool === 'resume' ||
      activeTool === 'interview' ||
      activeTool === 'rubric-voice'
  );

  return (
    <section aria-labelledby="career-studio-heading" className="space-y-8">
      {/* Header + Single Clean Pill Switcher */}
      <div className="no-print space-y-6 border-b border-slate-200 pb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-[#1D4ED8]">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  Application Suite
                </p>
                <h2
                  id="career-studio-heading"
                  className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance"
                >
                  Career Studio
                </h2>
              </div>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
              Single-focus remote preparation tools—1-click specialty role bundles, ATS resume &amp; PDF export, STAR interview script builder, outreach drafter, and voice &amp; rubric checks.
            </p>
          </div>

          {showTopResetBar && (
            <button
              type="button"
              onClick={handleResetToBlank}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 self-start rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-slate-400 hover:bg-slate-50 lg:self-end whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Clear / Reset to Blank</span>
            </button>
          )}
        </div>

        {/* Clean Single Tool Switcher Grid (Zero horizontal clipping) */}
        <div
          role="tablist"
          aria-label="Career Studio tools"
          className="grid w-full max-w-full grid-cols-2 gap-2.5 sm:grid-cols-3 lg:flex lg:flex-wrap lg:items-center"
        >
          {CAREER_TOOLS.map(({ id, label, Icon }) => {
            const isSelected = activeTool === id;
            const showTrackerBadge = id === 'tracker' && safeTrackedJobs.length > 0;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTool(id)}
                className={`flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-center text-xs font-semibold leading-snug whitespace-normal transition-colors lg:w-auto lg:px-3.5 ${
                  id === 'role-prep' ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  isSelected
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
                {showTrackerBadge && (
                  <span
                    className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 font-mono text-[10px] font-bold tabular-nums ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {safeTrackedJobs.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quiet Single-Line Context Note When Launched from Hero or Job Card */}
        {prepPayload && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs text-slate-700">
            <div className="flex items-center gap-2">
              <Sparkles
                className="h-4 w-4 shrink-0 text-[#1D4ED8]"
                aria-hidden="true"
              />
              <span>
                Tailored template loaded for{' '}
                <strong className="font-semibold text-[#1D4ED8]">
                  {prepPayload.sourceLabel}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={handleResetToBlank}
              className="font-semibold text-[#1D4ED8] hover:underline whitespace-nowrap"
            >
              Reset template
            </button>
          </div>
        )}
      </div>



      {/* Single-Focus Active Tool View */}
      <div>
        {activeTool === 'role-prep' && (
          <RolePrepHubTool
            prepPayload={prepPayload}
            onEditResume={handleEditResumeFromBundle}
            onPracticeInterview={handlePracticeInterviewFromBundle}
          />
        )}

        {activeTool === 'resume' && (
          <ResumeBuilderTool
            prepPayload={prepPayload}
            clearSignal={clearSignal}
          />
        )}

        {activeTool === 'interview' && (
          <InterviewPrepTool
            prepPayload={prepPayload}
            clearSignal={clearSignal}
          />
        )}

        {activeTool === 'email' && <EmailDrafterTool />}

        {activeTool === 'prompt-builder' && <PromptBuilderTool />}

        {activeTool === 'rubric-voice' && (
          <div className="space-y-10">
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                <Mic className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-slate-900">
                  1. Voice Sample Teleprompter
                </h3>
              </div>
              <VoiceSampleTool clearSignal={clearSignal} />
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                <CheckSquare
                  className="h-4 w-4 text-[#1D4ED8]"
                  aria-hidden="true"
                />
                <h3 className="font-display text-lg font-bold text-slate-900">
                  2. Pre-Submit Application Rubric
                </h3>
              </div>
              <RubricSimulatorTool clearSignal={clearSignal} />
            </div>
          </div>
        )}

        {activeTool === 'tracker' &&
          onUpdateTrackedStatus &&
          onUpdateTrackedFollowUp &&
          onUpdateTrackedNote &&
          onRemoveTrackedJob && (
            <ApplicationTrackerPanel
              trackedJobs={trackedJobs}
              onUpdateStatus={onUpdateTrackedStatus}
              onUpdateFollowUp={onUpdateTrackedFollowUp}
              onUpdateNote={onUpdateTrackedNote}
              onRemoveTrackedJob={onRemoveTrackedJob}
              onAddCustomJob={onAddCustomTrackedJob}
              onOpenPrepKitByTrackedJob={onOpenPrepKitByTrackedJob}
              onBrowseJobs={onBrowseJobs}
            />
          )}
      </div>
    </section>
  );
};
