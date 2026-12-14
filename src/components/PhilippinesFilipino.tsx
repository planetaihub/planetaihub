import React from 'react';
import { PH_TL } from '../data/philippines';

export const PhilippinesFilipino: React.FC = () => (
  <section lang="fil" aria-labelledby="ph-tl-title" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
    <h2 id="ph-tl-title" className="font-display text-2xl font-bold text-slate-900">{PH_TL.heading}</h2>
    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">{PH_TL.intro}</p>
    <ul className="mt-4 max-w-3xl list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600">
      {PH_TL.tips.map((t) => <li key={t}>{t}</li>)}
    </ul>
    <dl className="mt-5 max-w-3xl space-y-3">
      {PH_TL.faq.map((f) => (
        <div key={f.q}>
          <dt className="text-sm font-bold text-slate-900">{f.q}</dt>
          <dd className="mt-0.5 text-sm leading-relaxed text-slate-600">{f.a}</dd>
        </div>
      ))}
    </dl>
  </section>
);
