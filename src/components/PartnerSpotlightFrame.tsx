import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { MICRO1_COMPANY_REFERRAL_URL } from '../utils/referralLinks';
import { BrandAvatar } from './BrandAvatar';

interface VettingTrack {
  code: string;
  title: string;
  rate: string;
  detail: string;
}

interface PartnerSpotlightFrameProps {
  company: string;
  roleTitle: string;
  payBand: string;
  applyUrl: string;
  screeningFocus?: string;
  youtubeId?: string;
  videoTitle?: string;
  resetKey?: string;
}

function getPartnerTracks(
  company: string,
  screeningFocus?: string
): VettingTrack[] {
  const lower = company.trim().toLowerCase();

  if (lower.includes('mercor')) {
    return [
      {
        code: 'TRACK 01',
        title: 'AI Code Evaluation',
        rate: 'See company site',
        detail:
          screeningFocus ||
          'Work on evaluating AI-written code and systems. Screening steps are set by the company, so check its site.',
      },
      {
        code: 'TRACK 02',
        title: 'Answer Review & Rubrics',
        rate: 'See company site',
        detail:
          'Work on reviewing and ranking AI model answers against written guidelines.',
      },
      {
        code: 'TRACK 03',
        title: 'Contract Projects',
        rate: 'See company site',
        detail:
          'Projects and terms vary. Read the company\'s own contract and payment terms before you accept.',
      },
    ];
  }

  if (lower.includes('outlier')) {
    return [
      {
        code: 'TRACK 01',
        title: 'Coding & STEM Review',
        rate: 'See company site',
        detail:
          screeningFocus ||
          'Work in coding or STEM subjects. Any qualifying test is set by the company, so check its site.',
      },
      {
        code: 'TRACK 02',
        title: 'Answer Comparison & Fact-Checking',
        rate: 'See company site',
        detail:
          'Work on comparing AI answers and checking facts and logic.',
      },
      {
        code: 'TRACK 03',
        title: 'Flexible Online Work',
        rate: 'See company site',
        detail:
          'Availability, task supply and payout rules vary. Check the company site for your country.',
      },
    ];
  }

  return [
    {
      code: 'TRACK 01',
      title: 'AI Coding & Answer Review',
      rate: 'See company site',
      detail:
        screeningFocus ||
        'Work on evaluating AI answers and code. Screening steps are set by the company, so check its site.',
    },
    {
      code: 'TRACK 02',
      title: 'AI Product Engineering',
      rate: 'See company site',
      detail:
        'Engineering roles related to AI products. Listings change, so check the company site for open roles.',
    },
    {
      code: 'TRACK 03',
      title: 'Domain Expert Review',
      rate: 'See company site',
      detail:
        'Subject-expert review of AI answers, such as checking reasoning and accuracy.',
    },
  ];
}

export const PartnerSpotlightFrame: React.FC<PartnerSpotlightFrameProps> = ({
  company,
  roleTitle,
  payBand,
  applyUrl,
  screeningFocus,
  youtubeId,
  videoTitle,
  resetKey,
}) => {
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);

  const normalizedCompany = company.trim().toLowerCase();
  const isMicro1 = normalizedCompany.includes('micro1');
  const isMercor = normalizedCompany.includes('mercor');
  const isOutlier = normalizedCompany.includes('outlier');
  const partnerTracks = getPartnerTracks(company, screeningFocus);

  const resolvedYoutubeId =
    youtubeId ||
    (isMercor ? 'd2AnPgnCNZM' : isOutlier ? 'T_X4XFwKX8k' : 'jPKTo1iGQiE');
  const resolvedVideoTitle =
    videoTitle ||
    (isMercor
      ? 'Structured STAR & AI Vetting Interview Mastery'
      : isOutlier
      ? 'RLHF Response Ranking & Rubric Grading Tutorial'
      : 'Technical AI Engineering & Coding Interview Walkthrough');

  const primaryCtaHref = isMicro1 ? MICRO1_COMPANY_REFERRAL_URL : applyUrl;
  const primaryCtaLabel = isMicro1
    ? 'Hiring AI Talent? Source Engineers via micro1 →'
    : `Explore & Apply via ${company} Partner Link →`;

  useEffect(() => {
    if (!isOverviewOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOverviewOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOverviewOpen]);

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-3">
      {/* Crisp Partner Header Strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 sm:px-4 ${
          isMercor
            ? 'border-indigo-200/80 bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/50'
            : 'border-slate-200/90 bg-gradient-to-br from-neutral-50/90 via-white to-zinc-100/80'
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <BrandAvatar name={company} size="md" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate font-display text-sm font-bold text-slate-900 sm:text-base">
                {company}
              </p>
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                FEATURED · REFERRAL
              </span>
            </div>
            <p className="truncate text-[11px] font-medium text-slate-600">
              Referral link · PlanetAI Hub may earn a reward
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 tabular-nums">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>{payBand}</span>
        </span>
      </div>

      {/* Contained Click-to-Play Partner Walkthrough Video */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/75 px-3.5 py-2 text-xs">
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-slate-800">
              {roleTitle}
            </p>
            <p className="truncate text-[11px] text-slate-500">
              Example role profile · check the company site for current openings
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsOverviewOpen(true)}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1 text-[11px] font-semibold text-[#1D4ED8] transition-colors hover:border-[#2563EB] hover:bg-blue-50"
          >
            <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Role Tracks</span>
          </button>
        </div>
      </div>

      {/* Job-Card Styled Partner CTA Card with Subtle Bottom-Right Vertical Bar Watermark */}
      <div
        className={`relative overflow-hidden rounded-2xl border p-3.5 shadow-2xs ${
          isMercor
            ? 'border-indigo-200/80 bg-gradient-to-br from-indigo-50/75 via-white to-blue-50/60'
            : 'border-slate-200/90 bg-gradient-to-br from-neutral-50/90 via-white to-zinc-100/80'
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 112 68"
          className={`pointer-events-none absolute -right-1 -bottom-1 h-16 w-28 opacity-[0.07] ${
            isMercor ? 'text-[#4F46E5]' : 'text-neutral-900'
          }`}
          fill="currentColor"
        >
          <rect x="8" y="22" width="15" height="46" rx="3.5" />
          <rect x="34" y="10" width="15" height="58" rx="3.5" />
          <rect x="60" y="16" width="15" height="52" rx="3.5" />
          <rect x="86" y="28" width="15" height="40" rx="3.5" />
        </svg>

        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-3">
            <BrandAvatar name={company} size="md" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-xs font-bold text-slate-900">
                  {company}
                </span>
                <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  FEATURED · REFERRAL
                </span>
              </div>
              <p className="truncate text-[11px] font-medium text-slate-500">
                Featured Company Spotlight
              </p>
            </div>
          </div>

          <a
            href={primaryCtaHref}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-center text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1E40AF] sm:text-sm"
          >
            <span>{primaryCtaLabel}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-90" aria-hidden="true" />
          </a>

          <div className="flex items-center justify-center gap-1.5 text-center text-[11px] font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>Check pay on the company site</span>
          </div>
        </div>
      </div>

      {/* Interactive Partner Overview Modal */}
      {isOverviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="partner-overview-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setIsOverviewOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <BrandAvatar name={company} size="md" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      id="partner-overview-modal-title"
                      className="truncate font-display text-base font-bold text-slate-900 sm:text-lg"
                    >
                      {company} role types
                    </h3>
                    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      FEATURED · REFERRAL
                    </span>
                  </div>
                  <p className="truncate text-xs font-medium text-slate-600">
                    Examples only. Check the company site for current roles.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOverviewOpen(false)}
                aria-label="Close partner overview"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Body: Remote AI & Engineering Tracks */}
            <div className="max-h-[70vh] space-y-4 overflow-y-auto p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {partnerTracks.map((track) => (
                  <div
                    key={track.code}
                    className="rounded-xl border border-slate-200 bg-slate-50/75 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold text-[#1D4ED8]">
                        {track.code}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-emerald-700 tabular-nums">
                        {track.rate}
                      </span>
                    </div>
                    <p className="mt-1.5 font-display text-xs font-bold text-slate-900">
                      {track.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                      {track.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <a
                  href={applyUrl}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-blue-100"
                >
                  <span>Candidate Track: Apply via {company}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>

                {isMicro1 && (
                  <a
                    href={MICRO1_COMPANY_REFERRAL_URL}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1E40AF]"
                  >
                    <span>Source Engineers via micro1</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
