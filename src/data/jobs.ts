import type {
  CuratedJobRecord,
  ExperienceLevel,
  JobCategory,
  JobListing,
  JobPayTier,
  JobPrepVideo,
  JobRoleLevel,
  RemoteRegion,
} from '../types';
import { resolveBrandDomain } from '../components/BrandAvatar';
import { resolveApplyUrl } from '../utils/referralLinks';

interface PlatformConfig {
  company: string;
  domain: string;
  applyUrl: string;
}

const PLATFORMS: Record<string, PlatformConfig> = {
  clickworker: {
    company: 'Clickworker',
    domain: 'clickworker.com',
    applyUrl: 'https://www.clickworker.com/clickworker/',
  },
  oneforma: {
    company: 'OneForma',
    domain: 'oneforma.com',
    applyUrl: 'https://www.oneforma.com/jobs/',
  },
  crowdgen: {
    company: 'Appen',
    domain: 'crowdgen.com',
    applyUrl: 'https://appenexperts.com/',
  },
  peroptyx: {
    company: 'Peroptyx',
    domain: 'peroptyx.com',
    applyUrl: 'https://www.peroptyx.com/company/careers/',
  },
  usertesting: {
    company: 'UserTesting',
    domain: 'usertesting.com',
    applyUrl: 'https://www.usertesting.com/get-paid-to-test',
  },
  babel: {
    company: 'Babel Audio',
    domain: 'babel.audio',
    applyUrl:
      'https://dashboard.babel.audio/sign-up?referrer=9-H4aslhSJ-Upit_wW_v6g.nJN4lyv3&referrerName=Von%20Ryan',
  },
  telus: {
    company: 'Telus Digital',
    domain: 'telusinternational.com',
    applyUrl: 'https://www.telusinternational.com/careers/ai-community',
  },
  rws: {
    company: 'RWS TrainAI',
    domain: 'rws.com',
    applyUrl: 'https://www.rws.com/',
  },
  dataannotation: {
    company: 'DataAnnotation.tech',
    domain: 'dataannotation.tech',
    applyUrl: 'https://www.dataannotation.tech/',
  },
  outlier: {
    company: 'Outlier',
    domain: 'outlier.ai',
    applyUrl: 'https://outlier.ai/',
  },
  alignerr: {
    company: 'Alignerr',
    domain: 'alignerr.com',
    applyUrl: 'https://www.alignerr.com/',
  },
  invisible: {
    company: 'Invisible Technologies',
    domain: 'invisible.co',
    applyUrl: 'https://invisibletech.ai/join-us',
  },
  micro1: {
    company: 'micro1',
    domain: 'micro1.ai',
    applyUrl:
      'https://refer.micro1.ai/referral/jobs?referralCode=6b7ac363-af71-444b-97b2-ecc6dcc25f19&utm_source=referral&utm_medium=share&utm_campaign=job_referral',
  },
  belay: {
    company: 'Belay',
    domain: 'belaysolutions.com',
    applyUrl: 'https://belaysolutions.com/jobs',
  },
  workingnomads: {
    company: 'Working Nomads',
    domain: 'workingnomads.com',
    applyUrl: 'https://www.workingnomads.com/jobs',
  },
  remoteco: {
    company: 'Remote.co',
    domain: 'remote.co',
    applyUrl: 'https://remote.co/remote-jobs',
  },
  mercor: {
    company: 'Mercor',
    domain: 'mercor.com',
    applyUrl: 'https://work.mercor.com/?referralCode=ee37f724-518c-8ff4-ca32-91ca53eb7bc5&utm_campaign=platform&utm_medium=direct&utm_source=referral',
  },
  turing: {
    company: 'Turing',
    domain: 'turing.com',
    applyUrl: 'https://work.turing.com/jobs',
  },
  braintrust: {
    company: 'Braintrust',
    domain: 'usebraintrust.com',
    applyUrl: 'https://www.usebraintrust.com/talent',
  },
  prolific: {
    company: 'Prolific',
    domain: 'prolific.com',
    applyUrl: 'https://www.prolific.com/participants',
  },
};

const LOCATIONS = [
  'Worldwide Remote',
  'US, CA & UK Remote',
  'US & Global Remote',
  'PH & Global Remote',
  'LATAM & Global Remote',
] as const;

const TIER1_PLATFORMS = new Set([
  'micro1',
  'dataannotation',
  'outlier',
  'mercor',
  'prolific',
]);

const POSTED_DATES = [
  '2026-11-26',
  '2026-11-25',
  '2026-11-24',
  '2026-11-23',
  '2026-11-22',
  '2026-11-21',
  '2026-11-20',
] as const;

function inferRegion(location: string): RemoteRegion {
  const loc = location.toLowerCase();
  if (loc.includes('us, ca & uk')) return 'Americas';
  if (loc.includes('ph & global')) return 'APAC';
  if (loc.includes('latam')) return 'Americas';
  if (loc.includes('us & global')) return 'Worldwide';
  if (loc.includes('worldwide') || loc.includes('global')) return 'Worldwide';
  if (loc.includes('apac') || loc.includes('ph')) return 'APAC';
  if (loc.includes('emea') || loc.includes('europe')) return 'Europe / EMEA';
  if (loc.includes('americas') || loc.includes('canada')) return 'Americas';
  return 'US Only';
}

const CATEGORY_STACKS: Record<JobCategory, string[]> = {
  'AI Training & RLHF': ['RLHF', 'Rubric Grading', 'Factuality', 'Reasoning'],
  'Prompt Engineering': ['Prompt Design', 'JSON Schema', 'RAG', 'Tool Calling'],
  'Audio & Voice AI': ['Speech QA', 'Prosody', 'Bilingual Audio', 'Acoustics'],
  'AI Evaluation': ['Search Rating', 'Relevance QA', 'Eval Rubrics', 'Accuracy'],
  'AI Safety': ['Red Teaming', 'Alignment', 'Policy Eval', 'Guardrails'],
  'AI Operations': ['Workflow Ops', 'Virtual Ops', 'QA Pipelines', 'Automation'],
  Engineering: ['TypeScript', 'Python', 'LLM Evals', 'Distributed Systems'],
  'Developer Relations': ['Docs-as-Code', 'SDKs', 'Tutorials', 'Community'],
  'Design & UI': ['UX Feedback', 'Usability QA', 'Prototyping', 'Accessibility'],
};

const TIER_SUMMARIES: Record<JobPayTier, string> = {
  starter:
    'Flexible entry-level micro-tasks, search relevance evaluation, ad quality checks, and beginner usability feedback with zero prior experience required.',
  'voice-bilingual':
    'Contribute natural conversational speech recordings, bilingual audio verification, and pronunciation QA across global language tracks.',
  'generalist-rlhf':
    'Rank AI model responses, verify factual citations, and grade writing quality using clear scoring rubrics—no coding experience required.',
  'va-ai-ops':
    'Support remote teams with AI-assisted virtual operations, prompt library organization, community moderation, and workflow QA testing.',
  'domain-specialist':
    'Apply professional domain expertise in finance, healthcare, legal, or education to evaluate and calibrate specialist AI outputs.',
  specialist:
    'Lead high-signal coding, mathematical reasoning, and prompt architecture evaluations for frontier software engineering models.',
};

export const ROLE_PREP_VIDEOS: Record<
  'starter' | 'voice' | 'rlhf' | 'va-ops' | 'specialist',
  JobPrepVideo
> = {
  starter: {
    youtubeId: 'ZvmjH873K0Q',
    title: 'Search Quality Rating & Micro-Task Onboarding Walkthrough',
    instructor: 'Welo Data',
    duration: '6 min',
    categoryLabel: 'Starter & Search Rating',
  },
  voice: {
    youtubeId: 'CZ7cLoZzVoY',
    title: 'AI Voice Recording & Audio QA Walkthrough',
    instructor: 'Lenny B',
    duration: '8 min',
    categoryLabel: 'Voice & Bilingual',
  },
  rlhf: {
    youtubeId: 'T_X4XFwKX8k',
    title: 'RLHF Response Ranking & Rubric Grading Tutorial',
    instructor: 'IBM Technology',
    duration: '9 min',
    categoryLabel: 'Generalist RLHF',
  },
  'va-ops': {
    youtubeId: 'JgYeQTVzFOI',
    title: 'AI-Powered Virtual Assistant & Operations Workflow',
    instructor: 'Mia Juan · AI Ops Guild',
    duration: '32 min',
    categoryLabel: 'VA & AI Ops',
  },
  specialist: {
    youtubeId: 'jPKTo1iGQiE',
    title: 'Technical AI Engineering & Coding Interview Walkthrough',
    instructor: 'NeetCode',
    duration: '22 min',
    categoryLabel: 'Specialist Engineering',
  },
};

export function resolvePrepVideoForJob(
  job: Pick<
    JobListing,
    'tier' | 'category' | 'title' | 'minHourlyUsd' | 'maxHourlyUsd'
  >
): JobPrepVideo {
  if (job.tier === 'starter') return ROLE_PREP_VIDEOS.starter;
  if (job.tier === 'voice-bilingual') return ROLE_PREP_VIDEOS.voice;
  if (job.tier === 'va-ai-ops') return ROLE_PREP_VIDEOS['va-ops'];
  if (job.tier === 'specialist') return ROLE_PREP_VIDEOS.specialist;
  if (job.tier === 'generalist-rlhf' || job.tier === 'domain-specialist') {
    return ROLE_PREP_VIDEOS.rlhf;
  }

  const haystack = `${job.title} ${job.category}`.toLowerCase();

  if (
    (typeof job.maxHourlyUsd === 'number' &&
      job.maxHourlyUsd > 0 &&
      job.maxHourlyUsd <= 14) ||
    /\b(search engine quality rater|search quality|ad relevance|image tagging|ocr label|micro-task)\b/.test(
      haystack
    )
  ) {
    return ROLE_PREP_VIDEOS.starter;
  }

  if (
    job.category === 'Audio & Voice AI' ||
    /\b(voice|audio|speech|prosody|bilingual.*audio|transcription)\b/.test(
      haystack
    )
  ) {
    return ROLE_PREP_VIDEOS.voice;
  }

  if (
    job.category === 'AI Operations' ||
    /\b(virtual assistant|calendar|inbox|sop|automation|crm|support|moderation)\b/.test(
      haystack
    )
  ) {
    return ROLE_PREP_VIDEOS['va-ops'];
  }

  if (
    job.category === 'Engineering' ||
    job.category === 'Prompt Engineering' ||
    job.category === 'Developer Relations' ||
    /\b(engineer|architect|code generation|system design|typescript|python)\b/.test(
      haystack
    )
  ) {
    return ROLE_PREP_VIDEOS.specialist;
  }

  return ROLE_PREP_VIDEOS.rlhf;
}

interface RoleTemplate {
  titleBase: string;
  category: JobCategory;
  specializations: string[];
}

interface TierSpec {
  tier: JobPayTier;
  count: number;
  platforms: string[];
  roleTemplates: RoleTemplate[];
  jobTypes: JobRoleLevel[];
  payBands: Array<[number, number]>;
  experienceForIndex: (idx: number) => ExperienceLevel;
  tagsPool: string[];
  featuredIndices?: number[];
}

const TIER_SPECS: TierSpec[] = [
  // 1. Starter Micro-Tasks, Transcription & Search Rating ($6 - $14 / hr · 50 roles)
  {
    tier: 'starter',
    count: 50,
    platforms: [
      'clickworker',
      'oneforma',
      'crowdgen',
      'peroptyx',
      'usertesting',
    ],
    roleTemplates: [
      {
        titleBase: 'Search Engine Quality Rater',
        category: 'AI Evaluation',
        specializations: [
          'Web Results',
          'Local Intent',
          'Query Relevance',
          'Snippet Quality',
          'Mobile Search',
        ],
      },
      {
        titleBase: 'Ad Relevance Evaluator',
        category: 'AI Evaluation',
        specializations: [
          'Sponsored Links',
          'Shopping Ads',
          'Landing Page Match',
          'Search Intent',
          'Feed Placements',
        ],
      },
      {
        titleBase: 'Image Tagging & Bounding Contributor',
        category: 'AI Operations',
        specializations: [
          'Visual Tagging',
          'Object Bounding',
          'Retail Catalogs',
          'Scene Attributes',
          'Street Imagery',
        ],
      },
      {
        titleBase: 'Short Audio Transcription Specialist',
        category: 'AI Operations',
        specializations: [
          'Short Clips',
          'Audio Memos',
          'Speaker Turns',
          'Clean Verbatim',
          'Punctuation QA',
        ],
      },
      {
        titleBase: 'Website & Mobile UI Feedback Tester',
        category: 'Design & UI',
        specializations: [
          'Mobile Feeds',
          'Checkout Flows',
          'Navigation Clarity',
          'Accessibility Checks',
          'First-Impression QA',
        ],
      },
      {
        titleBase: 'Map Pin & Local POI Verifier',
        category: 'AI Evaluation',
        specializations: [
          'Business Hours',
          'Address Accuracy',
          'Storefront Listings',
          'Transit Stops',
          'Local Maps',
        ],
      },
      {
        titleBase: 'E-Commerce Search Intent Classifier',
        category: 'AI Evaluation',
        specializations: [
          'Shopping Queries',
          'Product Matching',
          'Filter Relevance',
          'Catalog Attributes',
          'Category Tagging',
        ],
      },
      {
        titleBase: 'Social Snippet Moderation Rater',
        category: 'AI Operations',
        specializations: [
          'Policy Compliance',
          'Spam Detection',
          'Comment Context',
          'Feed Safety',
          'Short Posts',
        ],
      },
      {
        titleBase: 'Document OCR Label Reviewer',
        category: 'AI Operations',
        specializations: [
          'Receipt Fields',
          'Invoice Tables',
          'Handwriting QA',
          'Form Key-Values',
          'Scanned PDFs',
        ],
      },
      {
        titleBase: 'App Store Usability Micro-Tasker',
        category: 'Design & UI',
        specializations: [
          'iOS App Flows',
          'Android Onboarding',
          'Search Discovery',
          'Feature Walkthroughs',
          'Micro-Interactions',
        ],
      },
    ],
    jobTypes: ['Freelance', 'Part-time'],
    payBands: [
      [6, 10],
      [7, 11],
      [8, 12],
      [9, 13],
      [10, 14],
    ],
    experienceForIndex: () => 'Starter / No Experience',
    tagsPool: [
      'No Experience Needed',
      'Flexible Hours',
      'Quick Onboarding',
      'Weekly / Biweekly Pay',
      'Micro-Tasks',
    ],
  },

  // 2. Voice, Audio & Bilingual Data Contributors ($12 - $28 / hr · 45 roles)
  {
    tier: 'voice-bilingual',
    count: 45,
    platforms: ['babel', 'telus', 'rws'],
    roleTemplates: [
      {
        titleBase: 'Natural Conversation Voice Contributor',
        category: 'Audio & Voice AI',
        specializations: [
          'Everyday Topics',
          'Conversational Flow',
          'Spontaneous Dialogue',
          'Clean Studio Read',
          'Async Prompts',
        ],
      },
      {
        titleBase: 'Tagalog & English Bilingual Audio Reviewer',
        category: 'Audio & Voice AI',
        specializations: [
          'Bilingual Pairs',
          'Taglish Code-Switching',
          'Pronunciation QA',
          'Regional Accents',
          'Dialogue Fluency',
        ],
      },
      {
        titleBase: 'Spanish & English Dialogue QA Specialist',
        category: 'Audio & Voice AI',
        specializations: [
          'LATAM & US Pairs',
          'Bilingual Tone QA',
          'Conversational Pacing',
          'Translation Fidelity',
          'Acoustic Clarity',
        ],
      },
      {
        titleBase: 'Portuguese Speech Pronunciation Rater',
        category: 'Audio & Voice AI',
        specializations: [
          'PT-BR Phonetics',
          'Regional Dialects',
          'Natural Cadence',
          'Speech Accuracy',
          'Acoustic QA',
        ],
      },
      {
        titleBase: 'Multilingual Prosody & Accent Annotator',
        category: 'AI Training & RLHF',
        specializations: [
          'Stress & Intonation',
          'Regional Dialects',
          'Speaker Clarity',
          'Expressive Tone',
          'Phonetic Labeling',
        ],
      },
      {
        titleBase: 'Voice Assistant Wake-Word Verifier',
        category: 'Audio & Voice AI',
        specializations: [
          'Noise Robustness',
          'False-Trigger QA',
          'Near-Field Mic',
          'Acoustic QA',
          'Command Intents',
        ],
      },
      {
        titleBase: 'Customer Support Call Simulation Speaker',
        category: 'Audio & Voice AI',
        specializations: [
          'Helpdesk Scenarios',
          'Conversational Flow',
          'Empathy & Clarity',
          'Multi-Turn Calls',
          'Everyday Topics',
        ],
      },
      {
        titleBase: 'Podcast & Long-Form Speech Transcriber',
        category: 'AI Training & RLHF',
        specializations: [
          'Multi-Speaker Diarization',
          'Timestamp Alignment',
          'Verbatim Speech QA',
          'Domain Vocabulary',
          'Audio Segmentation',
        ],
      },
      {
        titleBase: 'Bilingual Subtitle Timing & Tone Checker',
        category: 'Audio & Voice AI',
        specializations: [
          'Sync & Framing',
          'Bilingual Pairs',
          'Idiomatic Tone',
          'Dialogue Compression',
          'Caption Readability',
        ],
      },
    ],
    jobTypes: ['Freelance', 'Part-time', 'Contract'],
    payBands: [
      [12, 18],
      [14, 21],
      [15, 24],
      [16, 26],
      [18, 28],
    ],
    experienceForIndex: (idx) =>
      idx % 3 === 2 ? 'Intermediate' : 'Starter / No Experience',
    tagsPool: [
      'Entry-Friendly',
      'Bilingual Audio',
      'Quiet Mic Setup',
      'Voice Recording',
      'Async Shifts',
    ],
    featuredIndices: [0], // Babel Audio featured card
  },

  // 3. Generalist AI Training & RLHF Raters ($18 - $45 / hr · 50 roles)
  {
    tier: 'generalist-rlhf',
    count: 50,
    platforms: [
      'dataannotation',
          'outlier',
      'prolific',
      'alignerr',
      'invisible',
    ],
    roleTemplates: [
      {
        titleBase: 'Generalist AI Response Ranking Rater',
        category: 'AI Training & RLHF',
        specializations: [
          'General Reasoning',
          'Rubric Scoring',
          'No Coding Track',
          'Side-by-Side Ranking',
          'Clarity & Helpfulness',
        ],
      },
      {
        titleBase: 'Fact-Checking & Citation Evaluator',
        category: 'AI Evaluation',
        specializations: [
          'Factuality Focus',
          'Source Verification',
          'General Reasoning',
          'Rubric Scoring',
          'Hallucination Audit',
        ],
      },
      {
        titleBase: 'Rubric Grading & Quality Specialist',
        category: 'AI Training & RLHF',
        specializations: [
          'Rubric Scoring',
          'General Reasoning',
          'Constraint Audits',
          'No Coding Track',
          'Calibration Benchmarks',
        ],
      },
      {
        titleBase: 'Creative Writing & Tone AI Trainer',
        category: 'AI Training & RLHF',
        specializations: [
          'Editorial Tone',
          'Narrative Coherence',
          'Style Rubrics',
          'No Coding Track',
          'Prose & Nuance',
        ],
      },
      {
        titleBase: 'Multi-Turn Dialogue Consistency Reviewer',
        category: 'AI Evaluation',
        specializations: [
          'Context Retention',
          'General Reasoning',
          'Rubric Scoring',
          'Instruction Memory',
          'Conversational QA',
        ],
      },
      {
        titleBase: 'Summarization & Synthesis Grader',
        category: 'AI Evaluation',
        specializations: [
          'Factuality Focus',
          'Editorial Tone',
          'Key-Point Coverage',
          'Rubric Scoring',
          'No Coding Track',
        ],
      },
      {
        titleBase: 'Logical Reasoning Trace Auditor',
        category: 'AI Training & RLHF',
        specializations: [
          'Step-by-Step Logic',
          'General Reasoning',
          'Rubric Scoring',
          'Deductive Validity',
          'Edge-Case Prompts',
        ],
      },
      {
        titleBase: 'Policy Safety & Nuance Calibrator',
        category: 'AI Safety',
        specializations: [
          'Policy Alignment',
          'Refusal Calibration',
          'Safe Helpfulness',
          'Rubric Scoring',
          'Context Nuance',
        ],
      },
      {
        titleBase: 'Instruction-Following Compliance Rater',
        category: 'AI Training & RLHF',
        specializations: [
          'Format Constraints',
          'Rubric Scoring',
          'General Reasoning',
          'Negative Constraints',
          'Prompt Adherence',
        ],
      },
      {
        titleBase: 'Open-Ended Research Prompt Writer',
        category: 'AI Training & RLHF',
        specializations: [
          'General Reasoning',
          'Factuality Focus',
          'Editorial Tone',
          'Multi-Step Synthesis',
          'Rubric Design',
        ],
      },
    ],
    jobTypes: ['Contract', 'Freelance'],
    payBands: [
      [18, 28],
      [20, 32],
      [22, 36],
      [25, 40],
      [28, 45],
    ],
    experienceForIndex: () => 'Intermediate',
    tagsPool: [
      'No Coding Required',
      'RLHF Rubrics',
      'Writing & Research',
      'Self-Paced',
      'USD Hourly',
    ],
    featuredIndices: [0], // DataAnnotation.tech featured card
  },

  // 4. AI Operations, Virtual Assistant & Support ($15 - $40 / hr · 40 roles)
  {
    tier: 'va-ai-ops',
    count: 40,
    platforms: ['micro1', 'belay', 'workingnomads', 'remoteco'],
    roleTemplates: [
      {
        titleBase: 'AI-Assisted Executive Virtual Assistant',
        category: 'AI Operations',
        specializations: [
          'Executive Calendar',
          'Async Inbox Ops',
          'Travel & Briefings',
          'Meeting Summaries',
          'Remote Ops',
        ],
      },
      {
        titleBase: 'Prompt Library & Knowledge Base Organizer',
        category: 'AI Operations',
        specializations: [
          'Notion & Wiki Ops',
          'Prompt Taxonomy',
          'SOP Tagging',
          'Docs & Knowledge',
          'Team Enablement',
        ],
      },
      {
        titleBase: 'Remote Community Moderation Specialist',
        category: 'AI Operations',
        specializations: [
          'Discord & Forums',
          'Async Teams',
          'Member Onboarding',
          'Policy Triage',
          'Community Ops',
        ],
      },
      {
        titleBase: 'No-Code QA Workflow & Automation Tester',
        category: 'AI Evaluation',
        specializations: [
          'Workflow QA',
          'Zapier & Make QA',
          'Webhook Checks',
          'Edge-Case Runs',
          'Ops Automation',
        ],
      },
      {
        titleBase: 'Client Inbox & Calendar Operations Associate',
        category: 'AI Operations',
        specializations: [
          'CRM & Scheduling',
          'Client Support',
          'Follow-Up Queues',
          'Async Teams',
          'Remote Ops',
        ],
      },
      {
        titleBase: 'Async Candidate Onboarding Coordinator',
        category: 'AI Operations',
        specializations: [
          'Talent Pipelines',
          'Docs & CRM',
          'Interview Logistics',
          'Async Teams',
          'Welcome Workflows',
        ],
      },
      {
        titleBase: 'SOP Documentation & Notion Ops Assistant',
        category: 'AI Operations',
        specializations: [
          'Playbook Authoring',
          'Notion Databases',
          'Docs & CRM',
          'Process Audits',
          'Remote Ops',
        ],
      },
      {
        titleBase: 'SaaS Customer Support & Ticket Triage Specialist',
        category: 'AI Evaluation',
        specializations: [
          'Helpdesk Triage',
          'Client Support',
          'Bug Reproduction',
          'Macro Tuning',
          'Async Teams',
        ],
      },
    ],
    jobTypes: ['Contract', 'Part-time', 'Full-time'],
    payBands: [
      [15, 24],
      [18, 28],
      [20, 32],
      [22, 36],
      [25, 40],
    ],
    experienceForIndex: (idx) =>
      idx % 3 === 0 ? 'Starter / No Experience' : 'Intermediate',
    tagsPool: [
      'Virtual Assistant',
      'AI Workflows',
      'Async Support',
      'Remote Ops',
      'No-Code Tools',
    ],
  },

  // 5. Domain Specialists: Finance, Health, Legal & Education ($35 - $65 / hr · 35 roles)
  {
    tier: 'domain-specialist',
    count: 35,
    platforms: ['mercor', 'outlier', 'dataannotation', 'prolific'],
    roleTemplates: [
      {
        titleBase: 'Finance & Accounting AI Rubric Reviewer',
        category: 'AI Evaluation',
        specializations: [
          'Financial Modeling',
          'GAAP & Audit Rubrics',
          'Corporate Finance Track',
          'Valuation & Earnings QA',
          'Financial Compliance',
        ],
      },
      {
        titleBase: 'Healthcare Clinical Reasoning Evaluator',
        category: 'AI Safety',
        specializations: [
          'Clinical Guidelines',
          'Diagnostic Triage QA',
          'Medical Record Synthesis',
          'Patient Safety Rubrics',
          'Clinical Reasoning Track',
        ],
      },
      {
        titleBase: 'Legal Contract & Compliance AI Verifier',
        category: 'AI Evaluation',
        specializations: [
          'Contract Clause Review',
          'Regulatory Compliance',
          'Case Law Citation QA',
          'Policy & Risk Audit',
          'Legal Reasoning Track',
        ],
      },
      {
        titleBase: 'K-12 & University Education AI Grader',
        category: 'AI Training & RLHF',
        specializations: [
          'STEM Curriculum QA',
          'Academic Essay Rubrics',
          'Pedagogy & Tutoring',
          'Quantitative Problem Grading',
          'Student Assessment Track',
        ],
      },
      {
        titleBase: 'Tax & Payroll Policy Accuracy Specialist',
        category: 'AI Evaluation',
        specializations: [
          'US & Global Tax Rules',
          'Payroll Compliance QA',
          'Regulatory Filing Logic',
          'Statutory Calculation Audit',
          'Tax Advisory Track',
        ],
      },
      {
        titleBase: 'Biomedical Literature Citation Auditor',
        category: 'AI Safety',
        specializations: [
          'Peer-Reviewed PubMed QA',
          'Pharmacology & Trials',
          'Clinical Evidence Audit',
          'Biomedical Terminology',
          'Medical Research Track',
        ],
      },
      {
        titleBase: 'Corporate Strategy & Financial Modeling Reviewer',
        category: 'AI Training & RLHF',
        specializations: [
          'M&A & DCF Modeling',
          'Executive Forecast QA',
          'FP&A Scenario Rubrics',
          'Capital Allocation Audit',
          'Financial Strategy Track',
        ],
      },
    ],
    jobTypes: ['Contract', 'Freelance'],
    payBands: [
      [35, 50],
      [38, 54],
      [40, 58],
      [42, 62],
      [45, 65],
    ],
    experienceForIndex: () => 'Specialist',
    tagsPool: [
      'Domain Expert',
      'Rubric Verification',
      'High-Signal Evals',
      'Subject Matter',
      'Async Contract',
    ],
  },

  // 6. AI Engineering & Prompt Architecture ($50 - $85+ / hr · 30 roles)
  {
    tier: 'specialist',
    count: 30,
    platforms: ['micro1', 'mercor', 'turing', 'braintrust'],
    roleTemplates: [
      {
        titleBase: 'Domain Expert AI Architect & RLHF Reviewer',
        category: 'Engineering',
        specializations: [
          'Systems Design',
          'Frontier Evals',
          'Distributed APIs',
          'Architecture Rubrics',
          'Production Trade-Offs',
        ],
      },
      {
        titleBase: 'Senior AI Software Engineer & Model Evaluator',
        category: 'Engineering',
        specializations: [
          'Python & TS',
          'Full-Stack Evals',
          'Unit Test Suites',
          'Systems Design',
          'Production Debugging',
        ],
      },
      {
        titleBase: 'Principal Prompt & Agentic Tooling Architect',
        category: 'Prompt Engineering',
        specializations: [
          'Agentic Tooling',
          'JSON Function Calling',
          'Multi-Agent Flows',
          'Frontier Evals',
          'Tool-Use Schemas',
        ],
      },
      {
        titleBase: 'Python & TypeScript Code Generation Trainer',
        category: 'Engineering',
        specializations: [
          'Python & TS',
          'Code Reasoning',
          'Refactor Benchmarks',
          'Test-Driven Evals',
          'Type Safety QA',
        ],
      },
      {
        titleBase: 'Mathematical Reasoning & Proofs AI Lead',
        category: 'AI Training & RLHF',
        specializations: [
          'Formal Proofs',
          'Discrete & Linear Math',
          'Step-by-Step Verification',
          'Frontier Evals',
          'Symbolic Reasoning',
        ],
      },
      {
        titleBase: 'Distributed RAG & LLM Benchmark Engineer',
        category: 'Prompt Engineering',
        specializations: [
          'Retrieval Pipelines',
          'Systems Design',
          'Frontier Evals',
          'Agentic Tooling',
          'Latency & Recall QA',
        ],
      },
    ],
    jobTypes: ['Contract', 'Full-time'],
    payBands: [
      [50, 75],
      [55, 80],
      [60, 85],
      [65, 90],
      [70, 95],
    ],
    experienceForIndex: () => 'Specialist',
    tagsPool: [
      'Specialist $50+/hr',
      'Code & Math',
      'Prompt Architecture',
      'Frontier Models',
      'Direct Contract',
    ],
    featuredIndices: [0, 1], // micro1 & Mercor featured cards
  },
];

function buildDeterministicCatalog(): JobListing[] {
  const byTier: Record<JobPayTier, JobListing[]> = {
    starter: [],
    'voice-bilingual': [],
    'generalist-rlhf': [],
    'va-ai-ops': [],
    'domain-specialist': [],
    specialist: [],
  };

  const usedTitles = new Set<string>();
  let serial = 1;

  for (const spec of TIER_SPECS) {
    for (let i = 0; i < spec.count; i++) {
      const platformKey = spec.platforms[i % spec.platforms.length];
      const platform = PLATFORMS[platformKey];
      const template = spec.roleTemplates[i % spec.roleTemplates.length];
      const baseTitle = template.titleBase;
      const focus =
        template.specializations[
          Math.floor(i / spec.roleTemplates.length) %
            template.specializations.length
        ];

      let candidateTitle = `${baseTitle} — ${focus}`;
      if (usedTitles.has(candidateTitle)) {
        candidateTitle = `${baseTitle} — ${focus} (${platform.company})`;
      }
      if (usedTitles.has(candidateTitle)) {
        candidateTitle = `${baseTitle} — ${focus} #${i + 1}`;
      }
      usedTitles.add(candidateTitle);

      const [minHourlyUsd, maxHourlyUsd] =
        spec.payBands[i % spec.payBands.length];
      // Real pay is set by each company and often differs, so no figure is shown.
      const payRange = 'See company site for pay';

      const location = TIER1_PLATFORMS.has(platformKey)
        ? (serial + i) % 2 === 0
          ? 'US, CA & UK Remote'
          : 'US & Global Remote'
        : LOCATIONS[(serial + i) % LOCATIONS.length];
      const region = inferRegion(location);
      const category = template.category;
      const jobType = spec.jobTypes[i % spec.jobTypes.length];
      const experienceLevel = spec.experienceForIndex(i);
      const postedAt = POSTED_DATES[(serial + i) % POSTED_DATES.length];
      const isFeatured = Boolean(spec.featuredIndices?.includes(i));

      const tags = [
        spec.tagsPool[i % spec.tagsPool.length],
        spec.tagsPool[(i + 2) % spec.tagsPool.length],
        experienceLevel === 'Starter / No Experience'
          ? 'No Experience Required'
          : focus,
      ];

      const rawRecord: CuratedJobRecord = {
        id: `role-${String(serial).padStart(3, '0')}`,
        title: candidateTitle,
        company: platform.company,
        domain: platform.domain,
        category,
        payRange,
        minHourlyUsd,
        maxHourlyUsd,
        location,
        type: jobType,
        source: 'Verified Direct',
        postedAt,
        applyUrl: resolveApplyUrl(platform.company, platform.applyUrl),
        featured: isFeatured,
        experienceLevel,
        tier: spec.tier,
        tags,
      };

      const listing: JobListing = {
        ...rawRecord,
        companyDomain: resolveBrandDomain(platform.company, platform.domain),
        region,
        minHourlyUsd,
        maxHourlyUsd,
        experienceLevel,
        tier: spec.tier,
        tags,
        payMinUsd: minHourlyUsd * 2080,
        payMaxUsd: maxHourlyUsd * 2080,
        summary: TIER_SUMMARIES[spec.tier],
        stack: [
          ...tags.slice(0, 2),
          ...(CATEGORY_STACKS[category] || []).slice(0, 2),
        ],
        responsibilities: [
          `Complete ${category.toLowerCase()} deliverables for ${platform.company} using documented quality guidelines.`,
          `Collaborate asynchronously with clear written notes across ${location} time zones.`,
          `Maintain high accuracy and timely turnaround on assigned evaluation or support batches.`,
        ],
        requirements: [
          experienceLevel === 'Starter / No Experience'
            ? 'No prior specialized degree or coding experience required—follow clear onboarding rubrics.'
            : experienceLevel === 'Intermediate'
            ? 'Strong analytical reading, reliable internet connection, and consistent attention to detail.'
            : 'Proven domain or engineering expertise with strong evaluation rubric discipline.',
          `Reliable desktop or mobile browser setup and clear written English communication.`,
          `Work authorization compatible with ${location}.`,
        ],
        timezoneNote: `${location} · Async-friendly ${jobType}`,
        prepVideo: resolvePrepVideoForJob({
          tier: spec.tier,
          category,
          title: candidateTitle,
          minHourlyUsd,
          maxHourlyUsd,
        }),
      };

      byTier[spec.tier].push(listing);
      serial += 1;
    }
  }

  // Keep featured spotlight leaders first (micro1 #1, Mercor #2, Babel Audio #3, DataAnnotation.tech #4),
  // then interleave all 6 tiers cleanly so every page mixes Starter through Specialist roles inclusively.
  const featured: JobListing[] = [
    ...byTier.specialist.filter((j) => j.company === 'micro1' && j.featured),
    ...byTier.specialist.filter((j) => j.company !== 'micro1' && j.featured),
    ...byTier['voice-bilingual'].filter((j) => j.featured),
    ...byTier['generalist-rlhf'].filter((j) => j.featured),
  ];

  const featuredIds = new Set(featured.map((j) => j.id));
  const tierQueues: JobListing[][] = [
    byTier.starter.filter((j) => !featuredIds.has(j.id)),
    byTier['voice-bilingual'].filter((j) => !featuredIds.has(j.id)),
    byTier['generalist-rlhf'].filter((j) => !featuredIds.has(j.id)),
    byTier['va-ai-ops'].filter((j) => !featuredIds.has(j.id)),
    byTier['domain-specialist'].filter((j) => !featuredIds.has(j.id)),
    byTier.specialist.filter((j) => !featuredIds.has(j.id)),
  ];

  const ordered: JobListing[] = [...featured];
  let added = true;
  while (added) {
    added = false;
    for (const queue of tierQueues) {
      const nextItem = queue.shift();
      if (nextItem) {
        ordered.push(nextItem);
        added = true;
      }
    }
  }

  return ordered;
}


/**
 * Interleaves listings company by company, so the same company is as far apart as
 * possible. `maxPerCompany` limits how many listings one company can have.
 */
export function spreadByCompany<T extends { company: string }>(
  list: T[],
  _gap = 15,
  maxPerCompany = Infinity
): T[] {
  const groups = new Map<string, T[]>();
  for (const job of list) {
    const key = job.company.trim().toLowerCase();
    const group = groups.get(key) ?? [];
    if (group.length < maxPerCompany) group.push(job);
    groups.set(key, group);
  }
  const queues = [...groups.values()];
  const result: T[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const queue of queues) {
      const next = queue.shift();
      if (next) {
        result.push(next);
        added = true;
      }
    }
  }
  return result;
}

export const REMOTE_JOBS: JobListing[] = spreadByCompany(
  buildDeterministicCatalog(),
  15,
  6
);
