import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { PH_ATS_COMPANIES, fetchCompany, type PhJob } from '../utils/phJobs';

export const PhilippinesJobs: React.FC = () => {
  const [jobs, setJobs] = useState<PhJob[]>([]);
  const [status, setStatus] = useState<'loading' | 'done'>('loading');
  const [checked, setChecked] = useState(0);
  const [limit, setLimit] = useState(30);
  const [company, setCompany] = useState('all');

  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const CACHE_KEY = 'planetai_ph_jobs_v1';
    const TTL = 3 * 60 * 60 * 1000;
    try {
      const raw = window.localStorage.getItem(CACHE_KEY);
      if (raw) {
        const c = JSON.parse(raw);
        if (c && Date.now() - c.at < TTL && Array.isArray(c.jobs)) {
          setJobs(c.jobs);
          setChecked(Number(c.checked) || 0);
          setStatus('done');
          return;
        }
      }
    } catch {
      /* ignore */
    }

    const ctl = new AbortController();
    let alive = true;
    let started = false;

    const run = async () => {
      if (started) return;
      started = true;
      const all: PhJob[] = [];
      let ok = 0;
      let next = 0;
      const worker = async () => {
        while (alive && next < PH_ATS_COMPANIES.length) {
          const c = PH_ATS_COMPANIES[next++];
          try {
            all.push(...(await fetchCompany(c, ctl.signal)));
            ok += 1;
          } catch {
            /* board unavailable */
          }
        }
      };
      await Promise.all(Array.from({ length: 6 }, worker));
      if (!alive) return;
      const seen = new Set<string>();
      const uniq = all.filter((j) => (seen.has(j.id) ? false : (seen.add(j.id), true)));
      uniq.sort((a, b) => b.posted.localeCompare(a.posted));
      setJobs(uniq);
      setChecked(ok);
      setStatus('done');
      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), jobs: uniq, checked: ok }));
      } catch {
        /* ignore */
      }
    };

    const el = rootRef.current;
    let io: IntersectionObserver | null = null;
    if (el && 'IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io?.disconnect();
          void run();
        }
      }, { rootMargin: '400px' });
      io.observe(el);
    } else {
      void run();
    }
    return () => {
      alive = false;
      io?.disconnect();
      ctl.abort();
    };
  }, []);

  const companies = Array.from(new Set(jobs.map((j) => j.company))).sort();
  const shownAll = company === 'all' ? jobs : jobs.filter((j) => j.company === company);

  return (
    <div id="ph-jobs" ref={rootRef} className="scroll-mt-24 space-y-4">
      <div className="max-w-3xl space-y-1">
        <h2 className="font-display text-2xl font-bold text-slate-900">Jobs based in the Philippines</h2>
        <p className="text-sm leading-relaxed text-slate-600">
          Live openings read straight from company job boards (Greenhouse, Lever and Ashby) and kept only when the posting&apos;s location is in the Philippines. Each link goes to the company&apos;s own application page. We do not edit these listings or add pay figures.
        </p>
      </div>
      {status === 'loading' && <p className="text-sm text-slate-500" role="status">Checking company job boards. This can take a few seconds…</p>}
      {status === 'done' && jobs.length === 0 && (
        <p className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          {checked === 0
            ? 'We could not reach the company job boards just now. Please try again later, or browse the Philippines-friendly worldwide roles on the job board.'
            : `No Philippines-based openings were found on the ${checked} company boards we checked right now. Openings change often, so check back, or browse the Philippines-friendly worldwide roles on the job board.`}
        </p>
      )}
      {jobs.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm font-semibold text-slate-700" role="status">
            {shownAll.length} opening{shownAll.length === 1 ? '' : 's'} from {companies.length} compan{companies.length === 1 ? 'y' : 'ies'}
          </p>
          <label className="text-xs font-medium text-slate-600">
            <span className="sr-only">Filter by company</span>
            <select
              value={company}
              onChange={(e) => { setCompany(e.target.value); setLimit(30); }}
              className="min-h-[40px] rounded-full border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
            >
              <option value="all">All companies</option>
              {companies.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
      )}
      {jobs.length > 0 && (
        <ul className="grid gap-3 md:grid-cols-2">
          {shownAll.slice(0, limit).map((j) => (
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
      {jobs.length > 0 && shownAll.length > limit && (
        <button
          type="button"
          onClick={() => setLimit((l) => l + 30)}
          className="min-h-[44px] rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Show more ({shownAll.length - limit} left)
        </button>
      )}
      <p className="text-xs text-slate-500">Always check the employer on its official site and never pay to be hired. Use Scam Shield if an offer feels off.</p>
    </div>
  );
};
