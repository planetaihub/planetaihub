export type TabId =
  | 'home'
  | 'jobs'
  | 'career-studio'
  | 'ai-assistants'
  | 'dev-tools'
  | 'finance-docs'
  | 'productivity'
  | 'health-weather'
  | 'live-earning'
  | 'video-academy'
  | 'va-academy'
  | 'ai-education'
  | 'scam-shield'
  | 'remote-work'
  | 'philippines'
  | 'track'
  | 'ph-tax'
  | 'security-vault'
  | 'editorial-briefings'
  | 'workspace-studio';

export interface SpotlightVideoConfig {
  company: string;
  domain: string;
  tagline: string;
  summary: string;
  payRange: string;
  videoUrl: string;
}

export type JobCategory =
  | 'AI Training & RLHF'
  | 'Prompt Engineering'
  | 'Audio & Voice AI'
  | 'AI Evaluation'
  | 'AI Safety'
  | 'AI Operations'
  | 'Engineering'
  | 'Developer Relations'
  | 'Design & UI';

export type JobRoleLevel =
  | 'Full-time'
  | 'Contract'
  | 'Freelance'
  | 'Part-time';

export type RemoteRegion =
  | 'Worldwide'
  | 'Americas'
  | 'Europe / EMEA'
  | 'US Only'
  | 'APAC';

export type ExperienceLevel =
  | 'Starter / No Experience'
  | 'Intermediate'
  | 'Specialist';

export type JobPayTier =
  | 'starter'
  | 'voice-bilingual'
  | 'generalist-rlhf'
  | 'va-ai-ops'
  | 'domain-specialist'
  | 'specialist';

export interface CuratedJobRecord {
  id: string;
  title: string;
  company: string;
  category: JobCategory;
  payRange: string;
  minHourlyUsd?: number;
  maxHourlyUsd?: number;
  location: string;
  type: JobRoleLevel;
  source: string;
  postedAt: string;
  applyUrl: string;
  domain?: string;
  featured?: boolean;
  experienceLevel?: ExperienceLevel;
  tier?: JobPayTier;
  tags?: string[];
}

export interface JobPrepVideo {
  youtubeId: string;
  title: string;
  instructor: string;
  duration: string;
  categoryLabel: string;
}

export interface JobListing extends CuratedJobRecord {
  companyDomain: string;
  region: RemoteRegion;
  payMinUsd: number; // Annualized USD equivalent for filtering & sorting
  payMaxUsd: number;
  summary: string;
  stack: string[];
  responsibilities: string[];
  requirements: string[];
  timezoneNote: string;
  prepVideo?: JobPrepVideo;
}

export interface UserNote {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface ExpenseEntry {
  id: string;
  label: string;
  amount: number;
  category: string;
  date: string;
}

export interface VitalEntry {
  id: string;
  metric: string;
  value: string;
  recordedAt: string;
}

export type ApplicationStatus =
  | 'Saved'
  | 'Applied'
  | 'Interview / Assessment'
  | 'Offer';

export interface TrackedJobEntry {
  jobId: string;
  title: string;
  company: string;
  payRange: string;
  location: string;
  category: string;
  applyUrl: string;
  status: ApplicationStatus;
  followUpDate: string;
  notes: string;
  trackedAt: string;
  updatedAt: string;
}

