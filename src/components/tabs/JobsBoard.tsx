import React, { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';
import { REMOTE_JOBS } from '../../data/jobs';
import type {
  ApplicationStatus,
  JobCategory,
  JobListing,
  JobRoleLevel,
  RemoteRegion,
  SpotlightVideoConfig,
  TrackedJobEntry,
} from '../../types';
import { AdBanner } from '../AdBanner';
import { ApplicationTrackerPanel } from '../ApplicationTrackerPanel';
import { BrandTile, resolveBrandDomain, getCompanyMark, getCompanyTheme } from '../BrandAvatar';
import { FeaturedVideoSpotlight } from '../FeaturedVideoSpotlight';
import { HilltopBanner } from '../HilltopBanner';
import { JobDetailModal } from '../JobDetailModal';
import type { PostJobTier } from '../PostJobModal';
import { getLocalDateKey } from '../DailyCheckInBar';
import { getTodaysTopTier1Drops } from '../../utils/dailyHabits';
import { resolveApplyUrl } from '../../utils/referralLinks';
import { shareContent } from '../../utils/shareHelper';

export interface JobsSearchTriggerPayload {
  query?: string;
  tierFilter?: PayTierFilterKey;
  noExperienceOnly?: boolean;
  tier1UsCaUkOnly?: boolean;
  nonce: number;
}

export type PayTierFilterKey =
  | 'all'
  | 'starter'
  | 'voice-bilingual'
  | 'generalist-rlhf'
  | 'va-ai-ops'
  | 'specialist';

interface JobsBoardProps {
  savedJobIds: string[];
  postedJobs: JobListing[];
  jobNotes: Record<string, string>;
  trackedJobs: TrackedJobEntry[];
  spotlightConfig?: SpotlightVideoConfig | null;
  viewMode: 'all' | 'saved' | 'tracker';
  onChangeViewMode: (mode: 'all' | 'saved' | 'tracker') => void;
  onToggleSave: (jobId: string) => void;
  onUpdateJobNote: (jobId: string, note: string) => void;
  onTrackJob: (job: JobListing) => void;
  onUpdateTrackedStatus: (jobId: string, status: ApplicationStatus) => void;
  onUpdateTrackedFollowUp: (jobId: string, followUpDate: string) => void;
  onUpdateTrackedNote: (jobId: string, notes: string) => void;
  onRemoveTrackedJob: (jobId: string) => void;
  onAddCustomTrackedJob: (
    entry: Omit<TrackedJobEntry, 'trackedAt' | 'updatedAt'>
  ) => void;
  onOpenPrepKitByTrackedJob: (entry: TrackedJobEntry) => void;
  onOpenPostJob: (initialTier?: PostJobTier) => void;
  onOpenPrepKit: (job: JobListing) => void;
  externalSearchTrigger?: JobsSearchTriggerPayload | null;
}

const CATEGORIES: Array<'All' | JobCategory> = [
  'All',
  'AI Training & RLHF',
  'Prompt Engineering',
  'Audio & Voice AI',
  'AI Evaluation',
  'AI Safety',
  'AI Operations',
  'Engineering',
  'Developer Relations',
  'Design & UI',
];

const ROLE_TYPES: Array<'All' | JobRoleLevel> = [
  'All',
  'Full-time',
  'Contract',
  'Freelance',
  'Part-time',
];

const REGIONS: Array<'All' | RemoteRegion> = [
  'All',
  'Worldwide',
  'Americas',
  'Europe / EMEA',
  'US Only',
  'APAC',
];

const PAY_THRESHOLDS = [
  { label: 'Any Hourly Pay', minHourly: 0 },
  { label: '$6+ / hr (All)', minHourly: 6 },
  { label: '$12+ / hr (Voice & Ops)', minHourly: 12 },
  { label: '$18+ / hr (RLHF)', minHourly: 18 },
  { label: '$35+ / hr (Domain)', minHourly: 35 },
  { label: '$50+ / hr (Specialist)', minHourly: 50 },
];

type QuickFilterKey =
  | 'no-experience'
  | 'tier1-us-ca-uk'
  | 'ph-apac'
  | 'pay-shown'
  | 'contract'
  | 'full-time';

const QUICK_FILTERS: Array<{ key: QuickFilterKey; label: string }> = [
  { key: 'no-experience', label: 'No Experience Required' },
  { key: 'tier1-us-ca-uk', label: '🇺🇸🇨🇦🇬🇧 US / CA / UK Verified' },
  { key: 'ph-apac', label: 'PH / APAC Friendly' },
  { key: 'pay-shown', label: 'Pay Shown' },
  { key: 'contract', label: 'Contract' },
  { key: 'full-time', label: 'Full-Time' },
];

const PAY_TIER_PILLS: Array<{ key: PayTierFilterKey; label: string }> = [
  { key: 'all', label: 'All Roles' },
  { key: 'starter', label: 'Starter ($6–$14/hr)' },
  { key: 'voice-bilingual', label: 'Voice & Bilingual' },
  { key: 'generalist-rlhf', label: 'Generalist RLHF' },
  { key: 'va-ai-ops', label: 'VA & AI Ops' },
  { key: 'specialist', label: 'Specialist ($50+/hr)' },
];

const JOBS_PER_PAGE = 15;
const AD_BANNER_AFTER_CARD_COUNT = 9;

function resolveHourlyFloor(job: JobListing): number {
  if (typeof job.minHourlyUsd === 'number' && job.minHourlyUsd > 0) {
    return job.minHourlyUsd;
  }
  return job.payMinUsd > 0 ? Math.round(job.payMinUsd / 2080) : 0;
}

function resolveHourlyCeiling(job: JobListing): number {
  if (typeof job.maxHourlyUsd === 'number' && job.maxHourlyUsd > 0) {
    return job.maxHourlyUsd;
  }
  return job.payMaxUsd > 0 ? Math.round(job.payMaxUsd / 2080) : 0;
}

function matchesPayTier(job: JobListing, tierFilter: PayTierFilterKey): boolean {
  if (tierFilter === 'all') return true;
  if (tierFilter === 'specialist') {
    return (
      job.tier === 'specialist' ||
      job.tier === 'domain-specialist' ||
      resolveHourlyCeiling(job) >= 50
    );
  }
  if (job.tier) {
    return job.tier === tierFilter;
  }
  const minHr = resolveHourlyFloor(job);
  if (tierFilter === 'starter') return minHr > 0 && minHr <= 14;
  if (tierFilter === 'voice-bilingual') return job.category === 'Audio & Voice AI';
  if (tierFilter === 'generalist-rlhf') return job.category === 'AI Training & RLHF';
  if (tierFilter === 'va-ai-ops') return job.category === 'AI Operations';
  return true;
}

function normalizeRemotiveType(rawType?: string): JobRoleLevel {
  const lower = (rawType || '').toLowerCase();
  if (lower.includes('contract')) return 'Contract';
  if (lower.includes('part')) return 'Part-time';
  if (lower.includes('freelance')) return 'Freelance';
  return 'Full-time';
}

export const JobsBoard: React.FC<JobsBoardProps> = ({
  savedJobIds,
  postedJobs,
  jobNotes,
  trackedJobs,
  spotlightConfig,
  viewMode,
  onChangeViewMode,
  onToggleSave,
  onUpdateJobNote,
  onTrackJob,
  onUpdateTrackedStatus,
  onUpdateTrackedFollowUp,
  onUpdateTrackedNote,
  onRemoveTrackedJob,
  onAddCustomTrackedJob,
  onOpenPrepKitByTrackedJob,
  onOpenPostJob,
  onOpenPrepKit,
  externalSearchTrigger,
}) => {
  const safeSavedJobIds = Array.isArray(savedJobIds) ? savedJobIds : [];
  const safePostedJobs = Array.isArray(postedJobs) ? postedJobs : [];
  const safeTrackedJobs = Array.isArray(trackedJobs) ? trackedJobs : [];
  const safeJobNotes =
    jobNotes && typeof jobNotes === 'object' && !Array.isArray(jobNotes)
      ? jobNotes
      : {};

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | JobCategory>(
    'All'
  );
  const [selectedType, setSelectedType] = useState<'All' | JobRoleLevel>('All');
  const [selectedRegion, setSelectedRegion] = useState<'All' | RemoteRegion>(
    'All'
  );
  const [selectedTier, setSelectedTier] = useState<PayTierFilterKey>('all');
  const [minHourlyUsd, setMinHourlyUsd] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'curated' | 'highest-pay' | 'lowest-pay'>(
    'curated'
  );
  const [noExperienceOnly, setNoExperienceOnly] = useState(false);
  const [tier1UsCaUkOnly, setTier1UsCaUkOnly] = useState(false);
  const [payShownOnly, setPayShownOnly] = useState(false);
  const [apacFriendlyOnly, setApacFriendlyOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [activeJob, setActiveJob] = useState<JobListing | null>(null);

  const [liveAtsJobs, setLiveAtsJobs] = useState<JobListing[]>([]);
  const [atsSyncStatus, setAtsSyncStatus] = useState<
    'idle' | 'syncing' | 'synced' | 'offline'
  >('idle');

  const syncLiveAtsFeeds = async (signal?: AbortSignal) => {
    setAtsSyncStatus('syncing');
    try {
      const [remotiveRes, jobicyRes] = await Promise.allSettled([
        fetch(
          'https://remotive.com/api/remote-jobs?category=software-dev&limit=6',
          { signal }
        ),
        fetch(
          'https://jobicy.com/api/v2/remote-jobs?count=6&industry=tech',
          { signal }
        ),
      ]);

      const synced: JobListing[] = [];

      if (remotiveRes.status === 'fulfilled' && remotiveRes.value.ok) {
        const data = (await remotiveRes.value.json()) as {
          jobs?: Array<{
            id: number;
            title: string;
            company_name: string;
            salary?: string;
            candidate_required_location?: string;
            job_type?: string;
            publication_date?: string;
            url: string;
          }>;
        };
        for (const item of (Array.isArray(data.jobs) ? data.jobs : []).slice(0, 6)) {
          const pay = item.salary?.trim() || 'USD Salary (ATS)';
          synced.push({
            id: `remotive-${item.id}`,
            title: item.title,
            company: item.company_name,
            category: 'Engineering',
            payRange: pay,
            location: item.candidate_required_location || 'Remote (Worldwide)',
            type: normalizeRemotiveType(item.job_type),
            source: 'Live ATS · Remotive',
            postedAt: (item.publication_date || '').slice(0, 10) || 'Live',
            applyUrl: resolveApplyUrl(item.company_name, item.url),
            companyDomain: resolveBrandDomain(item.company_name),
            region: 'Worldwide',
            payMinUsd: item.salary ? 80000 : 0,
            payMaxUsd: item.salary ? 150000 : 0,
            summary: `Live synced remote opening at ${item.company_name} via Remotive ATS.`,
            stack: ['Live ATS', 'Remote', 'Software Engineering'],
            responsibilities: [
              `Collaborate remotely with ${item.company_name} product and engineering teams.`,
              'Review full job specification directly on the employer ATS page.',
            ],
            requirements: [
              `Remote eligibility in ${item.candidate_required_location || 'listed regions'}.`,
            ],
            timezoneNote: item.candidate_required_location || 'Remote',
          });
        }
      }

      if (jobicyRes.status === 'fulfilled' && jobicyRes.value.ok) {
        const data = (await jobicyRes.value.json()) as {
          jobs?: Array<{
            id: number;
            jobTitle: string;
            companyName: string;
            annualSalaryMin?: string;
            annualSalaryMax?: string;
            salaryCurrency?: string;
            jobGeo?: string;
            jobType?: string[];
            pubDate?: string;
            url: string;
          }>;
        };
        for (const item of (Array.isArray(data.jobs) ? data.jobs : []).slice(0, 6)) {
          const minNum = Number(item.annualSalaryMin || 0);
          const maxNum = Number(item.annualSalaryMax || 0);
          const hasPay = minNum > 0 || maxNum > 0;
          const payRange = hasPay
            ? `$${Math.round((minNum || maxNum) / 1000)}k - $${Math.round((maxNum || minNum) / 1000)}k / yr`
            : 'Competitive Remote Pay';
          synced.push({
            id: `jobicy-${item.id}`,
            title: item.jobTitle,
            company: item.companyName,
            category: 'AI Operations',
            payRange,
            location: item.jobGeo || 'Remote (Worldwide)',
            type: normalizeRemotiveType(item.jobType?.[0]),
            source: 'Live ATS · Jobicy',
            postedAt: (item.pubDate || '').slice(0, 10) || 'Live',
            applyUrl: resolveApplyUrl(item.companyName, item.url),
            companyDomain: resolveBrandDomain(item.companyName),
            region: 'Worldwide',
            payMinUsd: minNum,
            payMaxUsd: maxNum,
            summary: `Live synced remote tech opening at ${item.companyName} via Jobicy ATS.`,
            stack: ['Live ATS', 'Tech', item.jobGeo || 'Worldwide'],
            responsibilities: [
              `Contribute remotely to ${item.companyName} operations and delivery.`,
            ],
            requirements: [`Eligible in ${item.jobGeo || 'Worldwide'}.`],
            timezoneNote: item.jobGeo || 'Remote',
          });
        }
      }

      if (synced.length > 0) {
        setLiveAtsJobs(synced);
        setAtsSyncStatus('synced');
      } else {
        setAtsSyncStatus('offline');
      }
    } catch {
      setAtsSyncStatus('offline');
    }
  };

  // Reset pagination back to page 1 whenever filter criteria change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    selectedTier,
    selectedCategory,
    selectedType,
    selectedRegion,
    minHourlyUsd,
    payShownOnly,
    noExperienceOnly,
    tier1UsCaUkOnly,
    apacFriendlyOnly,
    sortBy,
    viewMode,
  ]);

  const allJobs = useMemo(
    () => [
      ...safePostedJobs.filter((j) => Boolean(j && typeof j === 'object')),
      ...(Array.isArray(REMOTE_JOBS) ? REMOTE_JOBS : []),
      ...(Array.isArray(liveAtsJobs) ? liveAtsJobs : []),
    ],
    [safePostedJobs, liveAtsJobs]
  );

  // Auto-open shared job modal if visited via ?job=<id>
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sharedJobId = new URLSearchParams(window.location.search).get('job');
    if (!sharedJobId) return;
    const matched = (Array.isArray(allJobs) ? allJobs : []).find((j) => j.id === sharedJobId);
    if (matched) {
      setActiveJob(matched);
    }
  }, [allJobs]);

  const featuredJobs = useMemo(() => {
    const validPosted = safePostedJobs.filter((j) => Boolean(j && typeof j === 'object'));
    const safeRemote = Array.isArray(REMOTE_JOBS) ? REMOTE_JOBS : [];
    const picks: JobListing[] = [...validPosted.slice(0, 2)];
    for (const job of safeRemote) {
      if (job.featured && !picks.some((p) => p.id === job.id)) {
        picks.push(job);
      }
      if (picks.length >= 4) break;
    }
    for (const job of safeRemote) {
      if (picks.length >= 4) break;
      if (!picks.some((p) => p.id === job.id)) {
        picks.push(job);
      }
    }
    return picks.slice(0, 4);
  }, [safePostedJobs]);

  const todaysTier1Drops = useMemo(
    () => getTodaysTopTier1Drops(Array.isArray(REMOTE_JOBS) ? REMOTE_JOBS : [], getLocalDateKey()),
    []
  );

  const formattedTodayLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
      }).format(new Date());
    } catch {
      return 'Today';
    }
  }, []);

  const savedSet = useMemo(
    () => new Set(safeSavedJobIds),
    [safeSavedJobIds]
  );
  const trackedById = useMemo(() => {
    const map = new Map<string, TrackedJobEntry>();
    for (const item of safeTrackedJobs) {
      if (item && typeof item.jobId === 'string') {
        map.set(item.jobId, item);
      }
    }
    return map;
  }, [safeTrackedJobs]);

  const filteredJobs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const safeAllJobs = Array.isArray(allJobs) ? allJobs : [];

    const matched = safeAllJobs.filter((job) => {
      if (viewMode === 'saved' && !savedSet.has(job.id)) {
        return false;
      }
      if (!matchesPayTier(job, selectedTier)) {
        return false;
      }
      if (selectedCategory !== 'All' && job.category !== selectedCategory) {
        return false;
      }
      if (selectedType !== 'All' && job.type !== selectedType) {
        return false;
      }
      if (selectedRegion !== 'All' && job.region !== selectedRegion) {
        return false;
      }
      if (minHourlyUsd > 0 && resolveHourlyCeiling(job) < minHourlyUsd) {
        return false;
      }
      if (payShownOnly && !String(job.payRange || '').includes('$')) {
        return false;
      }
      if (noExperienceOnly) {
        const isStarterFriendly =
          job.experienceLevel === 'Starter / No Experience' ||
          job.tier === 'starter' ||
          (Array.isArray(job.tags) ? job.tags : []).some((t) =>
            String(t).toLowerCase().includes('no experience')
          );
        if (!isStarterFriendly) return false;
      }
      if (apacFriendlyOnly) {
        const loc = `${job.location} ${job.region}`.toLowerCase();
        const isApacFriendly =
          loc.includes('worldwide') ||
          loc.includes('global') ||
          loc.includes('apac') ||
          loc.includes('ph');
        if (!isApacFriendly) return false;
      }
      if (tier1UsCaUkOnly) {
        const loc = `${job.location} ${job.region}`.toLowerCase();
        const isTier1Friendly =
          loc.includes('us, ca & uk') ||
          loc.includes('us & global') ||
          loc.includes('us only') ||
          loc.includes('canada') ||
          loc.includes('uk');
        if (!isTier1Friendly) return false;
      }
      if (query) {
        const haystack = [
          job.title,
          job.company,
          job.category,
          job.location,
          job.type,
          job.experienceLevel || '',
          job.summary,
          job.source,
          ...(Array.isArray(job.tags) ? job.tags : []),
          ...(Array.isArray(job.stack) ? job.stack : []),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });

    const safeMatched = Array.isArray(matched) ? matched : [];
    if (sortBy === 'highest-pay') {
      return [...safeMatched].sort(
        (a, b) =>
          resolveHourlyCeiling(b) - resolveHourlyCeiling(a) ||
          resolveHourlyFloor(b) - resolveHourlyFloor(a)
      );
    }
    if (sortBy === 'lowest-pay') {
      return [...safeMatched].sort(
        (a, b) =>
          resolveHourlyFloor(a) - resolveHourlyFloor(b) ||
          resolveHourlyCeiling(a) - resolveHourlyCeiling(b)
      );
    }
    return safeMatched;
  }, [
    allJobs,
    searchQuery,
    selectedTier,
    selectedCategory,
    selectedType,
    selectedRegion,
    minHourlyUsd,
    payShownOnly,
    noExperienceOnly,
    tier1UsCaUkOnly,
    apacFriendlyOnly,
    sortBy,
    viewMode,
    savedSet,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedTier !== 'all' ||
    selectedCategory !== 'All' ||
    selectedType !== 'All' ||
    selectedRegion !== 'All' ||
    minHourlyUsd > 0 ||
    noExperienceOnly ||
    tier1UsCaUkOnly ||
    payShownOnly ||
    apacFriendlyOnly;

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedTier('all');
    setSelectedCategory('All');
    setSelectedType('All');
    setSelectedRegion('All');
    setMinHourlyUsd(0);
    setNoExperienceOnly(false);
    setTier1UsCaUkOnly(false);
    setPayShownOnly(false);
    setApacFriendlyOnly(false);
    setSortBy('curated');
    setCurrentPage(1);
  };

  const isQuickFilterActive = (key: QuickFilterKey): boolean => {
    switch (key) {
      case 'no-experience':
        return noExperienceOnly;
      case 'tier1-us-ca-uk':
        return tier1UsCaUkOnly;
      case 'pay-shown':
        return payShownOnly;
      case 'contract':
        return selectedType === 'Contract';
      case 'full-time':
        return selectedType === 'Full-time';
      case 'ph-apac':
        return apacFriendlyOnly;
    }
  };

  const toggleQuickFilter = (key: QuickFilterKey) => {
    switch (key) {
      case 'no-experience':
        setNoExperienceOnly((prev) => !prev);
        break;
      case 'tier1-us-ca-uk':
        setTier1UsCaUkOnly((prev) => !prev);
        break;
      case 'pay-shown':
        setPayShownOnly((prev) => !prev);
        break;
      case 'contract':
        setSelectedType((prev) => (prev === 'Contract' ? 'All' : 'Contract'));
        break;
      case 'full-time':
        setSelectedType((prev) => (prev === 'Full-time' ? 'All' : 'Full-time'));
        break;
      case 'ph-apac':
        setApacFriendlyOnly((prev) => !prev);
        break;
    }
  };

  // Fast 15-jobs-per-page pagination with manual AdBanner cleanly after card #9
  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / JOBS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const visibleJobs = useMemo(() => {
    const safeFiltered = Array.isArray(filteredJobs) ? filteredJobs : [];
    const startIdx = (safeCurrentPage - 1) * JOBS_PER_PAGE;
    return safeFiltered.slice(startIdx, startIdx + JOBS_PER_PAGE);
  }, [filteredJobs, safeCurrentPage]);

  const firstNineJobs = useMemo(
    () => (Array.isArray(visibleJobs) ? visibleJobs : []).slice(0, AD_BANNER_AFTER_CARD_COUNT),
    [visibleJobs]
  );
  const remainingSixJobs = useMemo(
    () => (Array.isArray(visibleJobs) ? visibleJobs : []).slice(AD_BANNER_AFTER_CARD_COUNT),
    [visibleJobs]
  );

  const handleChangePage = (nextPage: number) => {
    const clamped = Math.min(totalPages, Math.max(1, nextPage));
    setCurrentPage(clamped);
    if (typeof document !== 'undefined') {
      document
        .getElementById('jobs-directory-list')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleViewSpotlightRoles = (companyQuery: string) => {
    onChangeViewMode('all');
    setSelectedTier('all');
    setSelectedCategory('All');
    setSelectedType('All');
    setSelectedRegion('All');
    setMinHourlyUsd(0);
    setNoExperienceOnly(false);
    setTier1UsCaUkOnly(false);
    setPayShownOnly(false);
    setApacFriendlyOnly(false);
    setSearchQuery(companyQuery || 'micro1');
    if (typeof document !== 'undefined') {
      document
        .getElementById('jobs-directory-list')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    if (!externalSearchTrigger) return;
    if (
      externalSearchTrigger.tierFilter ||
      externalSearchTrigger.noExperienceOnly ||
      externalSearchTrigger.tier1UsCaUkOnly
    ) {
      onChangeViewMode('all');
      setSelectedCategory('All');
      setSelectedType('All');
      setSelectedRegion('All');
      setMinHourlyUsd(0);
      setPayShownOnly(false);
      setApacFriendlyOnly(false);
      setSearchQuery(externalSearchTrigger.query || '');
      setSelectedTier(externalSearchTrigger.tierFilter || 'all');
      setNoExperienceOnly(Boolean(externalSearchTrigger.noExperienceOnly));
      setTier1UsCaUkOnly(Boolean(externalSearchTrigger.tier1UsCaUkOnly));
      setCurrentPage(1);
      if (typeof document !== 'undefined') {
        window.setTimeout(() => {
          document
            .getElementById('jobs-directory-list')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
      return;
    }
    if (externalSearchTrigger.query) {
      handleViewSpotlightRoles(externalSearchTrigger.query);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalSearchTrigger]);

  return (
    <section aria-labelledby="jobs-heading" className="space-y-10">
      {/* 1. WORKSPACE SEARCH HEADER & FEATURED COMPANY VIDEO SPOTLIGHT */}
      <div className="space-y-8 border-b border-slate-200 pb-10">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span className="font-semibold uppercase tracking-wider text-[#1D4ED8]">
              Live Role Feed
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-emerald-700 tabular-nums">
              {allJobs.length} Active Remote Roles
            </span>
            <span aria-hidden="true">·</span>
            <span>Transparent USD Pay</span>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2
                id="jobs-heading"
                className="font-display text-2xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-3xl text-balance"
              >
                Curated Remote AI &amp; Engineering Roles
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                From{' '}
                <strong className="font-semibold text-slate-800">$6/hr starter micro-tasks</strong>{' '}
                and voice data roles up to{' '}
                <strong className="font-semibold text-slate-800">$85+/hr AI engineering contracts</strong>{' '}
                across{' '}
                <strong className="font-mono text-emerald-700 tabular-nums">
                  {allJobs.length}
                </strong>{' '}
                verified remote listings with transparent USD pay.
              </p>
            </div>
          </div>

          {/* Integrated Search + Primary Cobalt CTA */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search role, company, or AI skill..."
                aria-label="Search jobs by role, company, or skill"
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition-colors focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => onOpenPostJob('featured')}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#1D4ED8] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Post a Job</span>
            </button>
          </div>

          {/* Today's Top 3 Tier-1 Drops Spotlight Strip (Right Above Filter Bar) */}
          {todaysTier1Drops.length > 0 && (
            <div
              id="top-tier1-drops"
              aria-label="Updated Today Top 3 US, Canada and UK Drops"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-sm font-bold tracking-tight text-slate-900">
                    🔥 Updated Today · Top 3 US / CA / UK Drops
                  </h3>
                  <span className="text-xs font-medium text-slate-500">
                    · {formattedTodayLabel} · Auto-rotates daily
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onChangeViewMode('all');
                    setTier1UsCaUkOnly(true);
                    document
                      .getElementById('jobs-directory-list')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap"
                >
                  Filter All US / CA / UK →
                </button>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                {todaysTier1Drops.map((drop) => (
                  <article
                    key={`daily-drop-${drop.id}`}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs transition-colors hover:border-[#2563EB]/40"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <BrandTile name={drop.company} size="md" />
                          <div className="min-w-0">
                            <p className="truncate font-display text-xs font-bold text-slate-900">
                              {drop.company}
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                              {drop.location}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-bold text-emerald-700 tabular-nums">
                          {drop.payRange}
                        </span>
                      </div>

                      <h4 className="line-clamp-2 font-display text-xs font-semibold leading-snug text-slate-800">
                        <button
                          type="button"
                          onClick={() => setActiveJob(drop)}
                          className="text-left hover:text-[#2563EB]"
                        >
                          {drop.title}
                        </button>
                      </h4>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <a
                        href={drop.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[34px] items-center justify-center rounded-full bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
                      >
                        Apply →
                      </a>
                      <button
                        type="button"
                        onClick={() => setActiveJob(drop)}
                        className="inline-flex min-h-[34px] items-center justify-center gap-1 rounded-full border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-[#2563EB] hover:text-white whitespace-nowrap"
                      >
                        <Play className="h-3 w-3 fill-current shrink-0" aria-hidden="true" />
                        <span>Play Video</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Quick Filter Grid */}
          <div
            aria-label="Quick job filters"
            className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center"
          >
            {QUICK_FILTERS.map((pill, idx) => {
              const active = isQuickFilterActive(pill.key);
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => toggleQuickFilter(pill.key)}
                  aria-pressed={active}
                  className={`flex min-h-[40px] items-center justify-center rounded-xl border px-3.5 py-2 text-center text-xs font-medium leading-snug transition-all ${
                    QUICK_FILTERS.length % 2 === 1 &&
                    idx === QUICK_FILTERS.length - 1
                      ? 'col-span-2 sm:col-span-1'
                      : ''
                  } ${
                    active
                      ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white font-semibold shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Wide 1Password-Style Featured Company Video Spotlight */}
        <FeaturedVideoSpotlight
          spotlightConfig={spotlightConfig}
          onViewRoles={handleViewSpotlightRoles}
          onSubmitVideoSpotlight={() => onOpenPostJob('video-spotlight')}
        />
      </div>

      {/* 2. HIGH-CONTRAST FEATURED JOBS SPOTLIGHT (4-CARD ROW) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              Featured Spotlight
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Top Transparent-Pay Openings
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Hand-verified hourly &amp; salaried remote contracts
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredJobs.map((job) => {
            const isSaved = savedSet.has(job.id);
            const trackedEntry = trackedById.get(job.id);
            const isTracked = Boolean(trackedEntry);
            const theme = getCompanyTheme(job.company);
            return (
              <article
                key={`featured-${job.id}`}
                className={`group relative overflow-hidden flex flex-col justify-between rounded-2xl border border-slate-200/90 ${theme.cardBgClass} p-5 text-slate-900 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1D4ED8]/40 hover:shadow-xl`}
              >
                <div
                  className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl"
                  aria-hidden="true"
                >
                  <div className={`absolute -bottom-5 -right-5 flex items-center justify-center font-display font-black tracking-tighter select-none text-[110px] leading-none opacity-[0.12] group-hover:opacity-[0.18] transition-opacity duration-300 ${theme.watermarkColor}`}>
                    {getCompanyMark(job.company)}
                  </div>
                </div>

                <div className="relative z-10 flex flex-col justify-between h-full">
                  <div>
                    {/* Top: Prominent Company Identity Header + Save/Share */}
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <BrandTile name={job.company} size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-display text-base font-extrabold text-slate-900 leading-tight">
                              {job.company}
                            </span>
                            <BadgeCheck
                              className="h-4 w-4 shrink-0 text-[#1D4ED8]"
                              aria-label="Verified company"
                            />
                          </div>
                          <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                            {job.type}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleSave(job.id)}
                          aria-pressed={isSaved}
                          aria-label={
                            isSaved
                              ? `Remove ${job.title} from saved`
                              : `Save ${job.title}`
                          }
                          className={`inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-xl border transition-colors ${
                            isSaved
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <Bookmark
                            className={`h-3.5 w-3.5 ${
                              isSaved ? 'fill-emerald-600 text-emerald-600' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const origin =
                              typeof window !== 'undefined'
                                ? window.location.origin
                                : 'https://planetaihub.com';
                            void shareContent({
                              title: `${job.title} at ${job.company}`,
                              text: `${job.title} at ${job.company} (${job.payRange})`,
                              url: `${origin}/?job=${encodeURIComponent(job.id)}`,
                            });
                          }}
                          aria-label={`Share ${job.title} at ${job.company}`}
                          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-[#1D4ED8]"
                        >
                          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Dedicated Row: Transparent USD Pay Badge */}
                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 tabular-nums">
                        {job.payRange}
                      </span>
                      <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
                        Featured
                      </span>
                    </div>

                    {/* Job Title & Location/Category Tags */}
                    <h3 className="mt-3 font-display text-base font-bold leading-snug text-slate-800 line-clamp-2">
                      <button
                        type="button"
                        onClick={() => setActiveJob(job)}
                        className="text-left transition-colors hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                      >
                        {job.title}
                      </button>
                    </h3>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {job.location}
                      </span>
                      <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-[#1D4ED8]">
                        {job.category}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-3.5">
                    <button
                      type="button"
                      onClick={() => onOpenPrepKit(job)}
                      className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1E40AF] whitespace-nowrap"
                    >
                      <span>Open 1-Click Kit →</span>
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveJob(job)}
                        className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
                      >
                        <Play className="h-3 w-3 fill-current shrink-0" aria-hidden="true" />
                        <span>Play Video</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (isTracked) {
                            onChangeViewMode('tracker');
                          } else {
                            onTrackJob(job);
                          }
                        }}
                        className={`inline-flex min-h-[36px] items-center justify-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          isTracked
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-[#1D4ED8]'
                        }`}
                      >
                        {isTracked ? (
                          <>
                            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">{trackedEntry?.status}</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Track Job</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* 3. DIRECTORY CONTROLS: VIEW SWITCHER, CATEGORY STRIP & FACET FILTERS */}
      <div id="jobs-directory-list" className="scroll-mt-24 space-y-4 border-t border-slate-200 pt-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Live Directory
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              All Remote AI &amp; Tech Positions
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => syncLiveAtsFeeds()}
              disabled={atsSyncStatus === 'syncing'}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-700 disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-emerald-600 ${
                  atsSyncStatus === 'syncing' ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              />
              <span>
                {atsSyncStatus === 'syncing'
                  ? 'Syncing ATS...'
                  : (Array.isArray(liveAtsJobs) ? liveAtsJobs : []).length > 0
                  ? `Live ATS (${(Array.isArray(liveAtsJobs) ? liveAtsJobs : []).length})`
                  : 'Sync Live ATS'}
              </span>
            </button>

            <div className="rounded-xl border border-slate-200 bg-slate-100 shrink-0">
              <div
                role="tablist"
                aria-label="Job board views"
                className="grid grid-cols-3 gap-1 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'all'}
                  onClick={() => onChangeViewMode('all')}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-center text-xs font-semibold transition-all whitespace-nowrap ${
                    viewMode === 'all'
                      ? 'bg-[#1D4ED8] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All ({allJobs.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'saved'}
                  onClick={() => onChangeViewMode('saved')}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-center text-xs font-semibold transition-all whitespace-nowrap ${
                    viewMode === 'saved'
                      ? 'bg-[#1D4ED8] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Saved ({safeSavedJobIds.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'tracker'}
                  onClick={() => onChangeViewMode('tracker')}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-center text-xs font-semibold transition-all whitespace-nowrap ${
                    viewMode === 'tracker'
                      ? 'bg-[#1D4ED8] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tracker ({safeTrackedJobs.length})
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Pay-Tier Filter Pills (All Roles 250 -> Specialist $50+/hr) + No Experience Toggle */}
        <div
          aria-label="Filter by pay tier and experience"
          className="space-y-2.5"
        >
          <div className="flex flex-wrap items-center gap-2">
            {PAY_TIER_PILLS.map((pill) => {
              const isActive = selectedTier === pill.key;
              const label =
                pill.key === 'all'
                  ? `All Roles (${allJobs.length})`
                  : pill.label;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => setSelectedTier(pill.key)}
                  aria-pressed={isActive}
                  className={`inline-flex min-h-[40px] items-center justify-center rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#2563EB]/40 hover:bg-blue-50/40 hover:text-[#1D4ED8]'
                  }`}
                >
                  {label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setNoExperienceOnly((prev) => !prev)}
              aria-pressed={noExperienceOnly}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                noExperienceOnly
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                  : 'border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:border-emerald-400 hover:bg-emerald-100/70'
              }`}
            >
              <span>No Experience Required</span>
            </button>
          </div>

          {/* Category Filter Grid */}
          <div
            aria-label="Filter by category"
            className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center"
          >
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`flex min-h-[36px] items-center justify-center rounded-xl border px-3 py-1.5 text-center text-xs font-medium leading-snug transition-all ${
                    isActive
                      ? 'border-[#1D4ED8] bg-blue-50 text-[#1D4ED8] font-semibold'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {category === 'All' ? 'All Categories' : category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Multi-Facet Select Filter Bar */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
            <select
              aria-label="Filter by employment type"
              value={selectedType}
              onChange={(e) =>
                setSelectedType(e.target.value as 'All' | JobRoleLevel)
              }
              className="input-obsidian h-11 w-full px-3 text-sm font-medium"
            >
              {ROLE_TYPES.map((role) => (
                <option key={role} value={role}>
                  {role === 'All' ? 'All Employment Types' : role}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by minimum hourly pay range"
              value={minHourlyUsd}
              onChange={(e) => setMinHourlyUsd(Number(e.target.value))}
              className="input-obsidian h-11 w-full px-3 text-sm font-medium"
            >
              {PAY_THRESHOLDS.map((tier) => (
                <option key={tier.minHourly} value={tier.minHourly}>
                  {tier.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by remote region"
              value={selectedRegion}
              onChange={(e) =>
                setSelectedRegion(e.target.value as 'All' | RemoteRegion)
              }
              className="input-obsidian h-11 w-full px-3 text-sm font-medium"
            >
              {REGIONS.map((region) => (
                <option key={region} value={region}>
                  {region === 'All' ? 'All Regions' : region}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort job listings"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as 'curated' | 'highest-pay' | 'lowest-pay'
                )
              }
              className="input-obsidian h-11 w-full px-3 text-sm font-medium"
            >
              <option value="curated">Sort: Balanced Curated</option>
              <option value="highest-pay">Sort: Highest Pay ($85+/hr)</option>
              <option value="lowest-pay">Sort: Starter Pay ($6+/hr)</option>
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <SlidersHorizontal
                className="h-3.5 w-3.5 text-[#1D4ED8]"
                aria-hidden="true"
              />
              <span>
                Showing{' '}
                <strong className="font-mono font-semibold text-slate-900 tabular-nums">
                  {visibleJobs.length}
                </strong>{' '}
                of{' '}
                <strong className="font-mono font-semibold text-emerald-700 tabular-nums">
                  {filteredJobs.length}
                </strong>{' '}
                {filteredJobs.length === 1 ? 'role' : 'roles'}
                {viewMode === 'saved' ? ' in saved shortlist' : ''}
              </span>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset all filters</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. APPLICATION PIPELINE TRACKER OR SCANNABLE COMPACT JOB DIRECTORY */}
      {viewMode === 'tracker' ? (
        <ApplicationTrackerPanel
          trackedJobs={safeTrackedJobs}
          onUpdateStatus={onUpdateTrackedStatus}
          onUpdateFollowUp={onUpdateTrackedFollowUp}
          onUpdateNote={onUpdateTrackedNote}
          onRemoveTrackedJob={onRemoveTrackedJob}
          onAddCustomJob={onAddCustomTrackedJob}
          onOpenPrepKitByTrackedJob={onOpenPrepKitByTrackedJob}
          onBrowseJobs={() => onChangeViewMode('all')}
        />
      ) : filteredJobs.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-14 text-center">
          <h3 className="font-display text-xl font-bold text-slate-900">
            {viewMode === 'saved'
              ? 'No saved jobs yet'
              : 'No matching remote roles found'}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            {viewMode === 'saved'
              ? 'Bookmark any role below to keep a private shortlist with personal notes.'
              : 'Try broadening your pay threshold, switching remote regions, or clearing active filters.'}
          </p>
          <div className="mt-5 flex justify-center">
            {viewMode === 'saved' ? (
              <button
                type="button"
                onClick={() => onChangeViewMode('all')}
                className="min-h-[44px] rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
              >
                Browse All Jobs
              </button>
            ) : (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
              >
                Clear All Filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {[firstNineJobs, remainingSixJobs].map((sliceJobs, sliceIdx) => {
            if (sliceJobs.length === 0) return null;
            return (
              <React.Fragment key={`page-slice-${safeCurrentPage}-${sliceIdx}`}>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {sliceJobs.map((job) => {
                    const isSaved = savedSet.has(job.id);
                    const trackedEntry = trackedById.get(job.id);
                    const isTracked = Boolean(trackedEntry);
                    const hasNote = Boolean(safeJobNotes[job.id]?.trim());
                    const theme = getCompanyTheme(job.company);

                    return (
                      <article
                        key={job.id}
                        className={`group relative overflow-hidden flex flex-col justify-between rounded-2xl border border-slate-200/90 ${theme.cardBgClass} p-5 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:shadow-xl`}
                      >
                        <div
                          className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl"
                          aria-hidden="true"
                        >
                          <div className={`absolute -bottom-5 -right-5 flex items-center justify-center font-display font-black tracking-tighter select-none text-[110px] leading-none opacity-[0.12] group-hover:opacity-[0.18] transition-opacity duration-300 ${theme.watermarkColor}`}>
                            {getCompanyMark(job.company)}
                          </div>
                        </div>

                        <div className="relative z-10 flex flex-col justify-between h-full">
                          <div>
                            {/* Top: Prominent Company Identity Header + Save/Share */}
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <BrandTile name={job.company} size="md" />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-display text-base font-extrabold text-slate-900 leading-tight">
                                      {job.company}
                                    </span>
                                    <BadgeCheck
                                      className="h-4 w-4 shrink-0 text-[#2563EB]"
                                      aria-label="Verified company"
                                    />
                                  </div>
                                  <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                                    {job.type} · {job.postedAt}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => onToggleSave(job.id)}
                                  aria-pressed={isSaved}
                                  aria-label={
                                    isSaved
                                      ? `Remove ${job.title} from saved`
                                      : `Save ${job.title}`
                                  }
                                  className={`inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-xl border transition-colors ${
                                    isSaved
                                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100'
                                  }`}
                                >
                                  <Bookmark
                                    className={`h-3.5 w-3.5 ${
                                      isSaved
                                        ? 'fill-emerald-600 text-emerald-600'
                                        : ''
                                    }`}
                                    aria-hidden="true"
                                  />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    const origin =
                                      typeof window !== 'undefined'
                                        ? window.location.origin
                                        : 'https://planetaihub.com';
                                    void shareContent({
                                      title: `${job.title} at ${job.company}`,
                                      text: `${job.title} at ${job.company} (${job.payRange})`,
                                      url: `${origin}/?job=${encodeURIComponent(job.id)}`,
                                    });
                                  }}
                                  aria-label={`Share ${job.title} at ${job.company}`}
                                  className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-[#2563EB]"
                                >
                                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>

                            {/* Dedicated Row: Transparent USD Pay Badge + Experience Pill */}
                            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                              <span className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 tabular-nums">
                                {job.payRange}
                              </span>
                              {job.experienceLevel && (
                                <span
                                  className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                                    job.experienceLevel === 'Starter / No Experience'
                                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                                      : job.experienceLevel === 'Specialist'
                                      ? 'border-blue-200 bg-blue-50 text-[#1D4ED8]'
                                      : 'border-slate-200 bg-slate-50 text-slate-700'
                                  }`}
                                >
                                  {job.experienceLevel}
                                </span>
                              )}
                            </div>

                            {/* Middle: Job Title, Region, Category & Tags */}
                            <div className="mt-3">
                              <h3 className="font-display text-base font-bold leading-snug text-slate-800 line-clamp-2">
                                <button
                                  type="button"
                                  onClick={() => setActiveJob(job)}
                                  className="text-left transition-colors hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                                >
                                  {job.title}
                                </button>
                              </h3>

                              <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-2">
                                {job.summary}
                              </p>

                              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                                <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                  {job.location}
                                </span>
                                <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-[#1D4ED8]">
                                  {job.category}
                                </span>
                                {hasNote && (
                                  <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                                    Note saved
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Bottom: Primary CTA + Royal-Blue Play Video + Track Job */}
                          <div className="mt-5 space-y-2 border-t border-slate-100 pt-3.5">
                            <button
                              type="button"
                              onClick={() => onOpenPrepKit(job)}
                              className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
                            >
                              <span>Open 1-Click Kit →</span>
                            </button>
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => setActiveJob(job)}
                                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
                              >
                                <Play className="h-3 w-3 fill-current shrink-0" aria-hidden="true" />
                                <span>Play Video</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (isTracked) {
                                    onChangeViewMode('tracker');
                                  } else {
                                    onTrackJob(job);
                                  }
                                }}
                                className={`inline-flex min-h-[36px] items-center justify-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                                  isTracked
                                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-[#2563EB]'
                                }`}
                              >
                                {isTracked ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                    <span className="truncate">{trackedEntry?.status}</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                    <span>Track Job</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Inline AdSense & HilltopAds banners cleanly positioned after card #9 when >= 9 jobs are shown */}
                {sliceIdx === 0 && filteredJobs.length >= 6 && firstNineJobs.length >= 9 && (
                  <div className="my-6 space-y-4">
                    <AdBanner />
                    <HilltopBanner scriptSrc="//massivesalad.com/b.XTVlsKdaGvlA0oYMWGcR/ye/mo9PuPZ_U/l/kQPuTAcS2UO/DOEr4/OWD/E/tmNKzyYe4GMaTegB4fNTQK" />
                  </div>
                )}
              </React.Fragment>
            );
          })}

          {/* Fast 15-Jobs-Per-Page Pagination Controls */}
          {totalPages > 1 && (
            <nav
              aria-label="Job listings pagination"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs"
            >
              <button
                type="button"
                disabled={safeCurrentPage <= 1}
                onClick={() => handleChangePage(safeCurrentPage - 1)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2563EB] hover:text-[#2563EB] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-slate-700">
                <span className="font-mono text-slate-600 tabular-nums">
                  Page {safeCurrentPage} of {totalPages}
                </span>
                <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="hidden font-mono text-slate-500 tabular-nums sm:inline">
                  {(safeCurrentPage - 1) * JOBS_PER_PAGE + 1}–
                  {Math.min(safeCurrentPage * JOBS_PER_PAGE, filteredJobs.length)} of{' '}
                  {filteredJobs.length} roles
                </span>
              </div>

              <button
                type="button"
                disabled={safeCurrentPage >= totalPages}
                onClick={() => handleChangePage(safeCurrentPage + 1)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          )}

          {/* Inline HilltopAds banner near the bottom of the job list above the footer */}
          <div className="my-6">
            <HilltopBanner />
          </div>
        </div>
      )}

      <JobDetailModal
        job={activeJob}
        isSaved={activeJob ? savedSet.has(activeJob.id) : false}
        personalNote={activeJob ? safeJobNotes[activeJob.id] || '' : ''}
        onToggleSave={onToggleSave}
        onUpdateNote={onUpdateJobNote}
        onClose={() => setActiveJob(null)}
      />
    </section>
  );
};
