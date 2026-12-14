import React from 'react';
import { ArrowRight, MapPin } from 'lucide-react';

export const HomePhilippines: React.FC = () => (
  <section aria-labelledby="home-ph-title" className="no-print bg-slate-50 py-8 sm:py-10">
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-blue-200 bg-white p-6 shadow-sm">
        <div className="max-w-2xl">
          <h2 id="home-ph-title" className="flex items-center gap-2 font-display text-xl font-bold text-slate-900 sm:text-2xl">
            <MapPin className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" /> Jobs in the Philippines
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            Live openings from company job boards, a free BPO career kit with resume, scripts and a mock call, video lessons, and a guide to getting paid and spotting scams. Trabaho online para sa mga Pilipino.
          </p>
        </div>
        <a
          href="/philippines"
          onClick={(e) => {
            e.preventDefault();
            window.history.pushState(null, '', '/philippines');
            window.dispatchEvent(new PopStateEvent('popstate'));
            window.scrollTo({ top: 0 });
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
        >
          Open the Philippines guide <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  </section>
);
