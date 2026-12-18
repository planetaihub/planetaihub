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
      <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="max-w-2xl">
          <h2 id="home-news-title" className="flex items-center gap-3 font-display text-xl font-bold text-slate-900 sm:text-2xl">
            <BrandLogo className="h-9 w-9 shrink-0" />
            One short AI email a week
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            A plain-English lesson and a safety tip, with a few remote work ideas. Free, and you can unsubscribe at any time.
          </p>
        </div>
        <a
          href="https://planetaihub-newsletter.beehiiv.com/subscribe"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#1D4ED8] px-6 text-sm font-bold text-white hover:bg-[#1E40AF]"
        >
          Subscribe free <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  </section>
);
