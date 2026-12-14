import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { PH_EMPLOYERS, type PhEmployerGroup } from '../data/phEmployers';
import { BrandAvatar } from './BrandAvatar';

const GROUPS: PhEmployerGroup[] = [
  'CX & BPO',
  'IT & shared services',
  'Banking & finance',
  'Remote-first & virtual staffing',
  'Regional hubs',
  'Global in-house centers',
];
const LIMIT = 9;

export const PhilippinesEmployers: React.FC = () => {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const matches = term ? PH_EMPLOYERS.filter((e) => `${e.name} ${e.blurb} ${e.group}`.toLowerCase().includes(term)) : PH_EMPLOYERS;
  return (
  <div id="ph-employers" className="scroll-mt-24 space-y-6">
    <div className="max-w-3xl space-y-1">
      <h2 className="font-display text-2xl font-bold text-slate-900">Companies that hire in the Philippines</h2>
      <p className="text-sm leading-relaxed text-slate-600">
        A starting list of large employers with Philippine operations. Each button opens the company&apos;s own careers page, where you can filter by country or city. We do not list their openings or pay, because those change often and only the company knows them. Roles can be on-site, hybrid or remote, so read each posting. Always apply on the official site and never pay to be hired.
      </p>
    </div>
    <div className="max-w-xl">
      <label className="sr-only" htmlFor="ph-employer-search">Search companies</label>
      <input
        id="ph-employer-search"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search a company, e.g. UNIFIN or Big Outsource"
        className="min-h-[44px] w-full rounded-full border border-slate-300 bg-white px-5 text-sm text-slate-800 shadow-sm"
      />
      {term && (
        <p className="mt-2 text-xs text-slate-500" role="status">
          {matches.length} compan{matches.length === 1 ? 'y' : 'ies'} found
          {matches.length === 0 && '. Try a shorter name, or check the company website directly.'}
        </p>
      )}
    </div>
    {GROUPS.map((g) => {
      const all = matches.filter((e) => e.group === g);
      if (all.length === 0) return null;
      const shown = open[g] || term ? all : all.slice(0, LIMIT);
      return (
      <div key={g} className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">{g}</h3>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((e) => (
            <li key={e.name} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                {e.logo ? (
                  <img src={e.logo} alt="" width={64} height={36} loading="lazy" className="h-9 w-auto shrink-0 rounded-md" />
                ) : (
                  <BrandAvatar name={e.name} domain={e.domain} size="md" />
                )}
                <h4 className="text-sm font-bold text-slate-900">{e.name}</h4>
              </div>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">{e.blurb}</p>
              <a
                href={e.careers}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
              >
                View careers page <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        {!term && all.length > LIMIT && (
          <button
            type="button"
            onClick={() => setOpen((o) => ({ ...o, [g]: !o[g] }))}
            className="min-h-[44px] rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {open[g] ? 'Show fewer' : `Show all ${all.length}`}
          </button>
        )}
      </div>
      );
    })}
  </div>
  );
};
