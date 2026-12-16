import type { TabId } from '../types';

export const LEGAL_SEO_DATA: Record<'about' | 'contact' | 'privacy' | 'terms', { title: string; description: string }> = {
  about: {
    title: 'About PlanetAI Hub — Free AI Career Guide & Education',
    description: 'PlanetAI Hub is an independent guide to remote AI careers, free AI tools and plain-language AI education. Learn who we are and how the site works.',
  },
  contact: {
    title: 'Contact PlanetAI Hub',
    description: 'Get in touch with the PlanetAI Hub team with questions, corrections or partnership enquiries.',
  },
  privacy: {
    title: 'Privacy Policy | PlanetAI Hub',
    description: 'How PlanetAI Hub handles data, cookies, advertising (Google AdSense) and referral links.',
  },
  terms: {
    title: 'Terms of Service | PlanetAI Hub',
    description: 'The terms for using PlanetAI Hub, including our disclaimers about job listings, referral links and third-party sites.',
  },
};

export const SUITE_SEO_DATA: Record<TabId, { title: string; description: string }> = {
  home: {
    title: 'PlanetAI Hub — Free AI Education, Remote Jobs, Scam Safety & Tools',
    description: 'A free, independent hub for learning AI, finding honest remote work, checking job scams and using free browser tools. No sign-up.',
  },
  jobs: {
    title: 'PlanetAI Hub — Remote AI Jobs, Free AI Tools & AI Education',
    description:
      'Learn AI in plain language, explore remote AI and tech role profiles with live openings, and find free tools. Check each company\'s own site for current pay.',
  },
  'career-studio': {
    title: 'Remote Career Studio — Resume Builder & Interview Prep | PlanetAI Hub',
    description:
      'Free ATS-friendly resume builder with photo upload, STAR method interview prep, AI rubric scoring, and custom email drafter.',
  },
  'ai-assistants': {
    title: 'Curated AI Assistants & Developer Copilots | PlanetAI Hub',
    description:
      'Explore cutting-edge AI assistants, coding copilots, and voice synthesis utilities for remote workflows.',
  },
  'dev-tools': {
    title: 'B2B Cloud Egress Estimator & Developer Utilities | PlanetAI Hub',
    description:
      'Free cloud egress and storage cost estimator, offline JWT token inspector, JSON/YAML formatter, and visual cron schedule simulator.',
  },
  'finance-docs': {
    title: 'Freelance Finance Desk & Remote Insurance Estimator | PlanetAI Hub',
    description:
      'USD contractor business insurance estimator, W-2 vs 1099 true-rate comparator, contract late-fee calculator, and printable invoices.',
  },
  productivity: {
    title: 'Remote Productivity Workspace & Focus Suite | PlanetAI Hub',
    description:
      'Pomodoro focus timer, ambient workspace background audio, offline notes, calendar events, and contractor calculators.',
  },
  'health-weather': {
    title: 'Remote Ergonomics & Digital Wellness Hub | PlanetAI Hub',
    description:
      'Desk ergonomics guide, 20-20-20 screen break timers, BMI vitals tracker, and real-time local weather forecasts.',
  },
  'live-earning': {
    title: 'Live Remote Earning Opportunities & Microtasks | PlanetAI Hub',
    description:
      'Remote microtasking, AI data labeling contracts, voice recording jobs, and daily payout opportunities worldwide.',
  },
  'video-academy': {
    title: 'PlanetAI Video Academy — Remote AI Interview Masterclasses | PlanetAI Hub',
    description:
      'Curated video masterclasses on passing AI screening rounds, STAR behavioral interviews, and RLHF grading benchmarks.',
  },
  'scam-shield': {
    title: 'Scam Shield — Check a Job or Online Offer for Red Flags | PlanetAI Hub',
    description: 'Free scam checker for job offers, task scams, fake recruiters and AI voice fakes. Tick the warning signs, learn how to verify an employer, and what to do if it already happened.',
  },
  'ph-tax': {
    title: 'PH Tax & BIR Desk — Freelancer Tax, SSS, PhilHealth & Pag-IBIG Guide | PlanetAI Hub',
    description: 'A plain-English guide for Filipinos: BIR registration, the 8% option vs graduated rates, SSS, PhilHealth and Pag-IBIG contributions, and a free estimator.',
  },
  track: {
    title: 'PlanetAI Hub Track — Free Personal Safety Dashboard, Safe Zones & Scam Scanner | PlanetAI Hub',
    description: 'A free browser-based safety dashboard: view your location, set safe zones, keep a call log, scan suspicious messages and track alerts. Data stays on your device.',
  },
  philippines: {
    title: 'Philippines Remote Work Guide — Getting Paid, Tax Basics, Scams | PlanetAI Hub',
    description: 'A plain-English guide for Filipinos starting remote or online work: getting paid from abroad, tax awareness, time zones, scams to avoid, and Philippines-friendly roles.',
  },
  'remote-work': {
    title: 'Remote Work Starter Guide — Time Zone Planner & Templates | PlanetAI Hub',
    description: 'A practical guide to starting remote work: time zone planner, workspace setup, copy-ready message templates and a first-30-days plan.',
  },
  'ai-education': {
    title: 'AI Education for Beginners — How AI Works & Which Assistants to Use | PlanetAI Hub',
    description:
      'Plain-language AI lessons: what AI is, how it started, how chatbots work, the main AI assistants, good prompts and staying safe. No tech background needed.',
  },
  'va-academy': {
    title: 'Virtual Assistant Academy & Remote Ops Certification | PlanetAI Hub',
    description:
      'Comprehensive training pathways, SOP templates, and toolkits for remote virtual assistants and operations specialists.',
  },
  'security-vault': {
    title: 'Client-Side Security Vault & Password Generator | PlanetAI Hub',
    description:
      'Zero-knowledge password generator, cryptographic entropy meter, and AES-encrypted local storage for remote credentials.',
  },
  'editorial-briefings': {
    title: '21 Editorial AI Briefings & Remote Work Field Notes | PlanetAI Hub',
    description:
      'Deep-dive editorial guides covering RLHF evaluation rubrics, studio voice acoustics, structured prompt schemas, and remote USD, CAD & GBP contractor math.',
  },
  'workspace-studio': {
    title: 'Workspace & Docs Studio — Notion, Trello, ClickUp & Canva Tools | PlanetAI Hub',
    description:
      'Browser-local Notion workspace builder, Trello kanban board, ClickUp sprint planner, GoHighLevel CRM, Monday grid, Canva banner studio, Docs, Sheets & Slides.',
  },
};
