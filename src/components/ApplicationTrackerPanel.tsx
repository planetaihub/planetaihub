import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ApplicationStatus, TrackedJobEntry } from '../types';
import { QuickRemindButton } from './QuickRemindButton';

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Saved',
  'Applied',
  'Interview / Assessment',
  'Offer',
];

const STATUS_STYLE_MAP: Record<
  ApplicationStatus,
  { badgeClass: string; activeTabClass: string; shortLabel: string }
> = {
  Saved: {
    badgeClass: 'border-slate-200 bg-slate-100 text-slate-700',
    activeTabClass: 'border-blue-600 bg-blue-600 text-white shadow-sm',
    shortLabel: 'Saved',
  },
  Applied: {
    badgeClass: 'border-blue-200 bg-blue-50 text-blue-700',
    activeTabClass: 'border-blue-600 bg-blue-600 text-white shadow-sm',
    shortLabel: 'Applied',
  },
  'Interview / Assessment': {
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
    activeTabClass: 'border-blue-600 bg-blue-600 text-white shadow-sm',
    shortLabel: 'Interview / Assessment',
  },
  Offer: {
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    activeTabClass: 'border-blue-600 bg-blue-600 text-white shadow-sm',
    shortLabel: 'Offer',
  },
};

export interface ApplicationTrackerPanelProps {
  trackedJobs: TrackedJobEntry[];
  onUpdateStatus: (jobId: string, status: ApplicationStatus) => void;
  onUpdateFollowUp: (jobId: string, followUpDate: string) => void;
  onUpdateNote: (jobId: string, notes: string) => void;
  onRemoveTrackedJob: (jobId: string) => void;
  onAddCustomJob?: (
    entry: Omit<TrackedJobEntry, 'trackedAt' | 'updatedAt'>
  ) => void;
  onOpenPrepKitByTrackedJob?: (entry: TrackedJobEntry) => void;
  onBrowseJobs?: () => void;
}

export const ApplicationTrackerPanel: React.FC<ApplicationTrackerPanelProps> = ({
  trackedJobs,
  onUpdateStatus,
  onUpdateFollowUp,
  onUpdateNote,
  onRemoveTrackedJob,
  onAddCustomJob,
  onOpenPrepKitByTrackedJob,
  onBrowseJobs,
}) => {
  const safeTrackedJobs = Array.isArray(trackedJobs) ? trackedJobs : [];
  const [selectedStatus, setSelectedStatus] =
    useState<ApplicationStatus>('Saved');
  const [showAllStatuses, setShowAllStatuses] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Manual external application quick-add form state
  const [customTitle, setCustomTitle] = useState('');
  const [customCompany, setCustomCompany] = useState('');
  const [customPay, setCustomPay] = useState('$45 - $70 / hr');
  const [customStatus, setCustomStatus] = useState<ApplicationStatus>('Applied');
  const [customUrl, setCustomUrl] = useState('');
  const [customFollowUp, setCustomFollowUp] = useState('');

  const statusCounts = useMemo(() => {
    const counts: Record<ApplicationStatus, number> = {
      Saved: 0,
      Applied: 0,
      'Interview / Assessment': 0,
      Offer: 0,
    };
    for (const item of safeTrackedJobs) {
      if (item && item.status in counts) {
        counts[item.status] += 1;
      }
    }
    return counts;
  }, [safeTrackedJobs]);

  const visibleEntries = useMemo(() => {
    if (showAllStatuses) return safeTrackedJobs;
    return safeTrackedJobs.filter((item) => item && item.status === selectedStatus);
  }, [safeTrackedJobs, showAllStatuses, selectedStatus]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim() || !customCompany.trim() || !onAddCustomJob) return;

    onAddCustomJob({
      jobId: `custom-${Date.now()}`,
      title: customTitle.trim(),
      company: customCompany.trim(),
      payRange: customPay.trim() || 'Competitive USD Pay',
      location: 'Remote',
      category: 'External Pipeline',
      applyUrl: customUrl.trim() || 'https://planetaihub.com',
      status: customStatus,
      followUpDate: customFollowUp,
      notes: '',
    });

    setSelectedStatus(customStatus);
    setShowAllStatuses(false);
    setCustomTitle('');
    setCustomCompany('');
    setCustomPay('$45 - $70 / hr');
    setCustomUrl('');
    setCustomFollowUp('');
    setIsAddOpen(false);
  };

  return (
    <div
      id="application-tracker-panel"
      className="scroll-mt-24 space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      {/* Header + Live Count Badge */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              1-Click Job Application Pipeline
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-blue-700 tabular-nums">
              {safeTrackedJobs.length} Tracked
            </span>
          </div>
          <h3 className="font-display text-xl font-bold tracking-tight text-slate-900">
            Application Tracker
          </h3>
          <p className="text-xs text-slate-600">
            Move remote AI roles from Saved to Offer with instant status updates, follow-up dates, and personal interview notes—100% browser-local.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAllStatuses((prev) => !prev)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              showAllStatuses
                ? 'border-blue-600 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
            }`}
          >
            <span>
              {showAllStatuses
                ? `Showing All (${safeTrackedJobs.length})`
                : `View All Stages (${safeTrackedJobs.length})`}
            </span>
          </button>

          {onAddCustomJob && (
            <button
              type="button"
              onClick={() => setIsAddOpen((prev) => !prev)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add External Role</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible External Application Quick-Add Form */}
      {isAddOpen && onAddCustomJob && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <p className="font-display text-sm font-bold text-slate-900">
              Log External Application
            </p>
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input
              type="text"
              required
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Role Title (e.g. AI Evaluation Specialist)"
              aria-label="External role title"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            <input
              type="text"
              required
              value={customCompany}
              onChange={(e) => setCustomCompany(e.target.value)}
              placeholder="Company Name (e.g. Mercor)"
              aria-label="External company name"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            <input
              type="text"
              value={customPay}
              onChange={(e) => setCustomPay(e.target.value)}
              placeholder="Pay Rate (e.g. $50 - $80 / hr)"
              aria-label="External role pay rate"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            <select
              value={customStatus}
              onChange={(e) =>
                setCustomStatus(e.target.value as ApplicationStatus)
              }
              aria-label="Initial application status"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              {APPLICATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={customFollowUp}
              onChange={(e) => setCustomFollowUp(e.target.value)}
              aria-label="Follow-up date"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
            />
            <input
              type="url"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="Application URL (optional)"
              aria-label="Application link URL"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save to Pipeline</span>
            </button>
          </div>
        </form>
      )}

      {/* 4 Clean Status Tabs with Live Count Badges */}
      <div
        role="tablist"
        aria-label="Application pipeline stages"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        {APPLICATION_STATUSES.map((status) => {
          const isSelected = !showAllStatuses && selectedStatus === status;
          const count = statusCounts[status];
          return (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setShowAllStatuses(false);
                setSelectedStatus(status);
              }}
              className={`flex min-h-[46px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                isSelected
                  ? STATUS_STYLE_MAP[status].activeTabClass
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white hover:text-slate-900'
              }`}
            >
              <span className="truncate">{status}</span>
              <span
                className={`inline-flex h-5 min-w-[22px] items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-bold tabular-nums ${
                  isSelected
                    ? 'bg-white/20 text-white'
                    : 'border border-slate-200 bg-white text-slate-700'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Pipeline Cards or Empty State */}
      {visibleEntries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-[#1D4ED8]">
            <Briefcase className="h-5 w-5" aria-hidden="true" />
          </div>
          <h4 className="mt-3 font-display text-base font-bold text-slate-900">
            {safeTrackedJobs.length === 0
              ? 'Your application pipeline is empty'
              : `No roles in "${selectedStatus}" yet`}
          </h4>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-600">
            {safeTrackedJobs.length === 0
              ? 'Click "+ Track Job" on any Remote AI job card to add it in 1 click, or log an external application above.'
              : 'Use the status dropdown on any tracked role to move it into this stage, or view all stages.'}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            {onBrowseJobs && (
              <button
                type="button"
                onClick={onBrowseJobs}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <span>Browse Remote Jobs</span>
              </button>
            )}
            {safeTrackedJobs.length > 0 && !showAllStatuses && (
              <button
                type="button"
                onClick={() => setShowAllStatuses(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <span>Show All Tracked ({safeTrackedJobs.length})</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visibleEntries.map((entry) => {
            const statusStyle = STATUS_STYLE_MAP[entry.status] || STATUS_STYLE_MAP.Saved;
            return (
              <article
                key={entry.jobId}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition-all hover:border-blue-300 hover:shadow-md sm:p-5"
              >
                <div className="space-y-3.5">
                  {/* Top Header: Company, Title & Status Badge */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-extrabold text-slate-900">
                          {entry.company}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusStyle.badgeClass}`}
                        >
                          {entry.status}
                        </span>
                      </div>
                      <h4 className="mt-1 font-display text-base font-bold leading-snug text-slate-800">
                        {entry.title}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveTrackedJob(entry.jobId)}
                      aria-label={`Remove ${entry.title} at ${entry.company} from tracker`}
                      title="Remove from pipeline"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Pay & Meta Tags */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-700 tabular-nums">
                      {entry.payRange}
                    </span>
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {entry.location}
                    </span>
                    <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-[#1D4ED8]">
                      {entry.category}
                    </span>
                  </div>

                  {/* Status Dropdown & Follow-Up Date */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`status-${entry.jobId}`}
                        className="block text-[11px] font-semibold text-slate-600"
                      >
                        Pipeline Stage
                      </label>
                      <select
                        id={`status-${entry.jobId}`}
                        value={entry.status}
                        onChange={(e) =>
                          onUpdateStatus(
                            entry.jobId,
                            e.target.value as ApplicationStatus
                          )
                        }
                        className="mt-1 h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
                      >
                        {APPLICATION_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`followup-${entry.jobId}`}
                        className="flex items-center gap-1 text-[11px] font-semibold text-slate-600"
                      >
                        <Calendar className="h-3 w-3 text-[#1D4ED8]" aria-hidden="true" />
                        <span>Follow-Up Date</span>
                      </label>
                      <input
                        id={`followup-${entry.jobId}`}
                        type="date"
                        value={entry.followUpDate}
                        onChange={(e) =>
                          onUpdateFollowUp(entry.jobId, e.target.value)
                        }
                        className="mt-1 h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Follow-Up Notes */}
                  <div>
                    <label
                      htmlFor={`notes-${entry.jobId}`}
                      className="block text-[11px] font-semibold text-slate-600"
                    >
                      Follow-Up &amp; Interview Notes
                    </label>
                    <textarea
                      id={`notes-${entry.jobId}`}
                      rows={2}
                      value={entry.notes}
                      onChange={(e) => onUpdateNote(entry.jobId, e.target.value)}
                      placeholder="Recruiter contact, assessment link, rubric tip, or follow-up reminder..."
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Bottom Action Strip */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {onOpenPrepKitByTrackedJob && (
                      <button
                        type="button"
                        onClick={() => onOpenPrepKitByTrackedJob(entry)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open 1-Click Kit →</span>
                      </button>
                    )}

                    <QuickRemindButton
                      taskTitle={`Follow up on ${entry.title} at ${entry.company}`}
                      source="Application Tracker"
                    />
                  </div>

                  {entry.applyUrl && (
                    <a
                      href={entry.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <span>Employer ATS</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
