import React, { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { PH_ATS_COMPANIES, fetchCompany, type PhJob } from '../utils/phJobs';

export const PhilippinesJobs: React.FC = () => {
  const [jobs, setJobs] = useState<PhJob[]>([]);
  const [status, setStatus] = useState<'loading' | 'done'>('loading');
  const [checked, setChecked] = useState(0);

  useEffect(() => {
    const ctl = new AbortController();
    let alive = true;
    (async () => {
      const res = await Promise.allSettled(PH_ATS_COMPANIES.map((c) => fetchCompany(c, ctl.signal)));
      if (!alive) return;
      const all: PhJob[] = [];
      let ok = 0;
      for (const r of res) {
        if (r.status === 'fulfilled') {
          ok += 1;
          all.push(...r.value);
        }
      }
      all.sort((a, b) => b.posted.localeCompare(a.posted));
      setJobs(all);
      setChecked(ok);
      setStatus('done');
    })();
    return () => {
      alive = false;
      ctl.abort();
    };
  }, []);

  return (
    <div id="ph-jobs" className="scroll-mt-24 space-y-4">
      <div className="max-w-3xl space-y-1">
        <h2 className="font-display text-2xl font-bold text-slate-900">Jobs based in the Philippines</h2>
        <p className="text-sm leading-relaxed text-slate-600">
          Live openings read straight from company job boards (Greenhouse, Lever and Ashby) and kept only when the posting&apos;s location is in the Philippines. Each link goes to the company&apos;s own application page. We do not edit these listings or add pay figures.
        </p>
      </div>
      {status === 'loading' && <p className="text-sm text-slate-500" role="status">Checking company job boards…</p>}
      {status === 'done' && jobs.length === 0 && (
        <p className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          {checked === 0
            ? 'We could not reach the company job boards just now. Please try again later, or browse the Philippines-friendly worldwide roles on the job board.'
            : `No Philippines-based openings were found on the ${checked} company boards we checked right now. Openings change often, so check back, or browse the Philippines-friendly worldwide roles on the job board.`}
        </p>
      )}
      {jobs.length > 0 && (
        <ul className="grid gap-3 md:grid-cols-2">
          {jobs.slice(0, 30).map((j) => (
            <li key={j.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900">{j.title}</h3>
              <p className="mt-1 text-xs text-slate-600">
                {j.company} · {j.location}
                {j.posted ? ` · updated ${j.posted}` : ''}
              </p>
              <a
                href={j.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
              >
                Apply on company site <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-slate-500">Always check the employer on its official site and never pay to be hired. Use Scam Shield if an offer feels off.</p>
    </div>
  );
};
