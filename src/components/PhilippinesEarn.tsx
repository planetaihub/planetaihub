import React from 'react';
import { ExternalLink } from 'lucide-react';
import { PARTNERS } from './FeaturedPartners';

export const PhilippinesEarn: React.FC = () => (
  <div id="ph-earn" className="scroll-mt-24 space-y-4">
    <div className="max-w-3xl space-y-1">
      <h2 className="font-display text-2xl font-bold text-slate-900">Live earning platforms</h2>
      <p className="text-sm leading-relaxed text-slate-600">
        Flexible online platforms we list alongside regular jobs. Availability, pay and device requirements differ by platform and by country, so read each platform&apos;s own page before you sign up. We do not promise earnings.
      </p>
    </div>
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {PARTNERS.map((p) => (
        <li key={p.name} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <img src={p.image} alt={`${p.name} preview`} loading="lazy" className={`h-40 w-full object-cover ${p.position}`} />
          <div className="flex flex-1 flex-col p-4">
            <h3 className="text-base font-bold text-slate-900">{p.name}</h3>
            <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600">{p.blurb}</p>
            <p className="mt-2 text-xs font-medium text-slate-500">{p.note}</p>
            <a
              href={p.url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
            >
              {p.cta} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </li>
      ))}
    </ul>
    <p className="text-xs text-slate-500">
      Referral links: we may earn a reward if you sign up. It costs you nothing. Check each platform for supported countries, current pay and payout rules.
    </p>
  </div>
);
