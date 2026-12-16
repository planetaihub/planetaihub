import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Code2,
  FileText,
  Globe2,
  HeartPulse,
  Landmark,
  Lock,
  MapPin,
  Newspaper,
  PlayCircle,
  Search,
  ShieldAlert,
  Sparkles,
  Timer,
  Users,
  Wallet,
  Wrench,
  Zap,
  GraduationCap,
  LayoutGrid,
} from 'lucide-react';
import type { TabId } from '../types';

interface HubCard {
  tab: TabId;
  title: string;
  text: string;
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

interface HubGroup {
  id: string;
  title: string;
  blurb: string;
  cards: HubCard[];
}

const GROUPS: HubGroup[] = [
  {
    id: 'learn',
    title: 'Learn',
    blurb: 'Understand AI in plain English.',
    cards: [
      { tab: 'ai-education', title: 'AI Education', text: 'Free lessons, a glossary and cheat sheets.', Icon: BookOpen },
      { tab: 'video-academy', title: 'Video Academy', text: 'Short video lessons on AI work and tools.', Icon: PlayCircle },
      { tab: 'va-academy', title: 'VA Academy', text: 'Learn virtual assistant skills step by step.', Icon: GraduationCap },
      { tab: 'editorial-briefings', title: 'Editorial Briefings', text: 'Long-form guides on AI careers and tax.', Icon: Newspaper },
    ],
  },
  {
    id: 'jobs',
    title: 'Jobs & earning',
    blurb: 'Find work and prepare to apply. You finish applying on the company site.',
    cards: [
      { tab: 'jobs', title: 'Remote Jobs', text: 'Job board and featured company spotlights.', Icon: BriefcaseBusiness },
      { tab: 'career-studio', title: 'Career Studio', text: 'Resume builder, interview practice, email drafts.', Icon: FileText },
      { tab: 'live-earning', title: 'Live Earning', text: 'Platforms to explore. Referral links are marked.', Icon: Zap },
      { tab: 'remote-work', title: 'Remote Work Guide', text: 'Set up, schedule and stay professional.', Icon: Users },
      { tab: 'ph-tax', title: 'PH Tax & BIR Desk', text: 'BIR, SSS, PhilHealth and Pag-IBIG explained.', Icon: Landmark },
    ],
  },
  {
    id: 'safe',
    title: 'Stay safe',
    blurb: 'Check before you reply, pay or share.',
    cards: [
      { tab: 'scam-shield', title: 'Scam Shield', text: 'Scan a job message for warning signs.', Icon: ShieldAlert },
      { tab: 'track', title: 'PlanetAI Hub Track', text: 'Safe zones, alerts and a help message. Stays on your device.', Icon: MapPin },
      { tab: 'security-vault', title: 'Security Vault', text: 'Password and privacy tools in your browser.', Icon: Lock },
    ],
  },
  {
    id: 'tools',
    title: 'Tools & life',
    blurb: 'Free tools that run in your browser.',
    cards: [
      { tab: 'ai-assistants', title: 'AI Tools', text: 'Prompt Builder and assistants.', Icon: Sparkles },
      { tab: 'dev-tools', title: 'Dev Tools', text: 'Small utilities for developers.', Icon: Code2 },
      { tab: 'workspace-studio', title: 'Workspace & Docs', text: 'Write and organise documents.', Icon: LayoutGrid },
      { tab: 'productivity', title: 'Productivity', text: 'Timers, planners and time zones.', Icon: Timer },
      { tab: 'finance-docs', title: 'Finance Desk', text: 'Invoices, rate calculators and expenses.', Icon: Wallet },
      { tab: 'health-weather', title: 'Health', text: 'Routine, weather and wellbeing.', Icon: HeartPulse },
    ],
  },
];

interface HubHomeProps {
  onSelectTab: (tab: TabId) => void;
}

export const HubHome: React.FC<HubHomeProps> = ({ onSelectTab }) => {
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();

  const groups = useMemo(
    () =>
      GROUPS.map((g) => ({
        ...g,
        cards: query
          ? g.cards.filter((c) => `${c.title} ${c.text} ${g.title}`.toLowerCase().includes(query))
          : g.cards,
      })).filter((g) => g.cards.length > 0),
    [query]
  );
  const showPh = !query || 'philippines filipino pinoy ph jobs employers bpo'.includes(query) || query.includes('phil');

  return (
    <div id="hub-cards" className="scroll-mt-20 bg-slate-50">
      <section aria-labelledby="hub-welcome-title" className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-8 text-center sm:px-6 sm:py-10">
          <h1 id="hub-welcome-title" className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Welcome to PlanetAI Hub
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            PlanetAI Hub is a free, independent guide for people who want to understand artificial intelligence and find honest online work. There is nothing to sign up for. Learn how AI works in plain English, browse remote jobs gathered from public company job boards, and use free tools to build a resume, practise interviews, check an offer for scams and plan your working hours across time zones.
          </p>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            We do not hire anyone, and we do not promise income. Every application goes to the employer&apos;s own site, and pay is whatever they state. Some platform links on this site are referral links, and we mark them.
          </p>
          <form role="search" className="mx-auto mt-6 flex max-w-lg" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="hub-filter" className="sr-only">Find a feature</label>
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="hub-filter"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Find a feature, for example scam, resume or tax"
                className="min-h-[48px] w-full rounded-full border border-slate-300 bg-white pl-11 pr-5 text-base text-slate-900 placeholder:text-slate-500"
              />
            </div>
          </form>
          <p className="mt-3">
            <button
              type="button"
              onClick={() => onSelectTab('video-academy')}
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:underline"
            >
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              New here? Watch the short video lessons
            </button>
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
        {groups.map((g) => (
          <section key={g.id} aria-labelledby={`hub-${g.id}`}>
            <div className="mb-4">
              <h2 id={`hub-${g.id}`} className="font-display text-2xl font-bold text-slate-900">{g.title}</h2>
              <p className="text-sm text-slate-600">{g.blurb}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-[repeat(auto-fill,minmax(230px,1fr))]">
              {g.cards.map(({ tab, title, text, Icon }) => (
                <a
                  key={tab}
                  href={`/${tab}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectTab(tab);
                  }}
                  className="group flex min-h-[132px] flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:border-[#1D4ED8]/40 hover:shadow-md sm:p-5"
                >
                  <Icon className="h-6 w-6 text-[#1D4ED8]" aria-hidden={true} />
                  <span className="font-display text-base font-bold leading-snug text-slate-900 sm:text-lg">{title}</span>
                  <span className="flex-1 text-xs leading-relaxed text-slate-600 sm:text-sm">{text}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] sm:text-sm">
                    Open <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </section>
        ))}

        {showPh && (
          <a
            href="/philippines"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('philippines');
            }}
            className="flex flex-col gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm hover:shadow-md sm:flex-row sm:items-center sm:p-6"
          >
            <Globe2 className="h-8 w-8 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
            <span className="flex-1">
              <span className="block font-display text-lg font-bold text-slate-900">Working from the Philippines?</span>
              <span className="block text-sm leading-relaxed text-slate-700">
                A guide, live job listings from 77 employers, a BPO interview kit and video lessons, with a Filipino section.
              </span>
            </span>
            <span className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#1D4ED8]">
              Open Philippines <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </a>
        )}

        {query && groups.length === 0 && !showPh && (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
            <Wrench className="mx-auto mb-2 h-5 w-5 text-slate-400" aria-hidden="true" />
            Nothing matches &ldquo;{q}&rdquo;. Try a shorter word.
          </p>
        )}
      </div>
    </div>
  );
};
