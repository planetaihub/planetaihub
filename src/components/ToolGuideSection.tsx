import React from 'react';
import { HelpCircle, ListChecks, Lightbulb } from 'lucide-react';
import { TOOL_GUIDES, type ToolGuideTab } from '../data/toolGuides';
import { AdBanner } from './AdBanner';

interface ToolGuideSectionProps {
  tab: ToolGuideTab;
}

export const ToolGuideSection: React.FC<ToolGuideSectionProps> = ({ tab }) => {
  const g = TOOL_GUIDES[tab];
  return (
    <>
      <article
        aria-labelledby="tool-guide-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <h2 id="tool-guide-heading" className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl text-balance">
          {g.heading}
        </h2>
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">
          {g.intro.map((p) => <p key={p.slice(0, 30)}>{p}</p>)}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <section aria-labelledby="tool-guide-steps">
            <h3 id="tool-guide-steps" className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <ListChecks className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" /> Step by step
            </h3>
            <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
              {g.steps.map((s) => <li key={s.slice(0, 30)}>{s}</li>)}
            </ol>
          </section>
          <section aria-labelledby="tool-guide-tips">
            <h3 id="tool-guide-tips" className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <Lightbulb className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" /> Good to know
            </h3>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
              {g.tips.map((t) => <li key={t.slice(0, 30)}>{t}</li>)}
            </ul>
          </section>
        </div>

        {g.deepDive?.map((d) => (
          <section key={d.heading} className="mt-6">
            <h3 className="font-display text-base font-bold text-slate-900">{d.heading}</h3>
            <div className="mt-2 space-y-3 text-sm leading-relaxed text-slate-700">
              {d.text.map((t) => <p key={t.slice(0, 30)}>{t}</p>)}
            </div>
          </section>
        ))}

        <section aria-labelledby="tool-guide-faq" className="mt-6">
          <h3 id="tool-guide-faq" className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
            <HelpCircle className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" /> Frequently asked questions
          </h3>
          <dl className="mt-2 space-y-3">
            {g.faq.map((f) => (
              <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <dt className="text-sm font-bold text-slate-900">{f.q}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate-600">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        {g.note && <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-900">{g.note}</p>}
      </article>

      {/* One manual AdSense unit, placed below the written guide */}
      <div className="no-print">
        <AdBanner />
      </div>
    </>
  );
};
