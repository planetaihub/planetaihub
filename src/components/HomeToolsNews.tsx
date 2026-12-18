import React from 'react';
import { BrandLogo } from './BrandLogo';
import { ArrowRight } from 'lucide-react';
import type { TabId } from '../types';

const TOOL_LINKS: Array<{ label: string; tab: TabId }> = [
  { label: 'Prompt Builder', tab: 'ai-assistants' },
  { label: 'Scam Message Scanner', tab: 'scam-shield' },
  { label: 'Resume and interview studio', tab: 'career-studio' },
  { label: 'Rate calculators', tab: 'finance-docs' },
  { label: 'Safety dashboard (Track)', tab: 'track' },
  { label: 'Developer tools', tab: 'dev-tools' },
  { label: 'Live earning platforms', tab: 'live-earning' },
];

export const HomeTools: React.FC<{ onSelectTab: (tab: TabId) => void }> = ({ onSelectTab }) => (
  <section aria-labelledby="home-tools-title" className="no-print bg-white py-10">
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <h2 id="home-tools-title" className="font-display text-2xl font-bold text-slate-900">Free tools</h2>
      <div className="mt-4 flex flex-wrap gap-3">
        {TOOL_LINKS.map((t) => (
          <button
            key={t.label}
            type="button"
            onClick={() => onSelectTab(t.tab)}
            className="inline-flex min-h-[44px] items-center rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-900 transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  </section>
);

export const HomeNewsletter: React.FC = () => (
  <section aria-labelledby="home-news-title" className="no-print bg-slate-50 pb-10 pt-2">
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <div className="flex flex-col gap-6 rounded-3xl bg-gradient-to-br from-[#1E3A8A] via-[#1D4ED8] to-[#2563EB] p-6 text-white shadow-lg sm:p-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4 sm:gap-5">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white p-2 shadow-md sm:h-16 sm:w-16">
            <BrandLogo className="h-full w-full" />
          </span>
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-100">PlanetAI Hub newsletter</p>
            <h2 id="home-news-title" className="mt-1 font-display text-2xl font-bold leading-tight sm:text-3xl">One short AI email a week</h2>
            <p className="mt-2 text-sm leading-relaxed text-blue-50 sm:text-base">
              A plain-English lesson and a safety tip, with a few remote work ideas. Free, and you can unsubscribe at any time.
            </p>
          </div>
        </div>
        <a
          href="https://planetaihub-newsletter.beehiiv.com/subscribe"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[48px] shrink-0 items-center gap-2 self-start rounded-full bg-white px-6 text-base font-bold text-[#1D4ED8] shadow-md hover:bg-blue-50 md:self-auto"
        >
          Subscribe free <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </a>
      </div>
    </div>
  </section>
);
