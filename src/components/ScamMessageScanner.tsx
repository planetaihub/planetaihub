import React, { useMemo, useState } from 'react';
import { ScanSearch } from 'lucide-react';
import { SCAN_RULES, SCAN_SAMPLE } from '../data/scamShield';

type Rating = 'empty' | 'safe' | 'caution' | 'high';

export const ScamMessageScanner: React.FC = () => {
  const [text, setText] = useState('');

  const result = useMemo(() => {
    const trimmed = text.trim();
    if (trimmed.length < 15) return { rating: 'empty' as Rating, hits: [] as typeof SCAN_RULES };
    const hits = SCAN_RULES.filter((rule) => rule.patterns.some((p) => p.test(trimmed)));
    const critical = hits.filter((h) => h.severity === 'critical').length;
    let rating: Rating = 'safe';
    if (critical > 0 || hits.length >= 3) rating = 'high';
    else if (hits.length > 0) rating = 'caution';
    return { rating, hits };
  }, [text]);

  const styles: Record<Exclude<Rating, 'empty'>, { box: string; label: string; note: string }> = {
    safe: {
      box: 'border-emerald-200 bg-emerald-50 text-emerald-900',
      label: 'Safe (no red flags found in this text)',
      note: 'This only means none of our keywords matched. It does not prove the offer is real. Always confirm the company and recruiter on the official careers page.',
    },
    caution: {
      box: 'border-amber-200 bg-amber-50 text-amber-900',
      label: 'Caution',
      note: 'One or two warning signs were found. Verify the employer independently before you share details or continue.',
    },
    high: {
      box: 'border-red-200 bg-red-50 text-red-900',
      label: 'High Risk',
      note: 'Stop and do not pay or share personal details. Verify the company through an independent source.',
    },
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
          <ScanSearch className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" /> Paste a message to scan
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Paste a job post or a recruiter message. The check runs in your browser: nothing is sent or stored.
        </p>
      </div>
      <label htmlFor="scam-scan-input" className="sr-only">Job post or recruiter message</label>
      <textarea
        id="scam-scan-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        placeholder="Paste the job post or message here..."
        className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-800 focus:border-[#1D4ED8] focus:outline-none"
      />
      <div className="flex flex-wrap gap-3 text-xs font-semibold">
        <button type="button" onClick={() => setText(SCAN_SAMPLE)} className="text-[#1D4ED8] underline">Try an example</button>
        {text && <button type="button" onClick={() => setText('')} className="text-slate-500 underline">Clear</button>}
      </div>
      {result.rating !== 'empty' && (
        <div className={`space-y-2 rounded-xl border p-4 ${styles[result.rating].box}`} role="status" aria-live="polite">
          <p className="font-display text-lg font-bold">Safety rating: {styles[result.rating].label}</p>
          {result.hits.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {result.hits.map((h) => (
                <li key={h.id}>{h.reason}</li>
              ))}
            </ul>
          )}
          <p className="text-xs opacity-80">{styles[result.rating].note} This tool is a guide only and not legal advice.</p>
        </div>
      )}
    </div>
  );
};
