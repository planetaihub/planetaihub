import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { IF_HAPPENED, RED_FLAGS, SCAM_TYPES, VERIFY_STEPS } from '../../data/scamShield';
import { AdBanner } from '../AdBanner';
import { ScamMessageScanner } from '../ScamMessageScanner';

interface ScamShieldTabProps {
  onOpenEducation?: () => void;
  onOpenJobs?: () => void;
}

export const ScamShieldTab: React.FC<ScamShieldTabProps> = ({ onOpenEducation, onOpenJobs }) => {
  const [checked, setChecked] = useState<string[]>([]);

  const result = useMemo(() => {
    const flags = RED_FLAGS.filter((f) => checked.includes(f.id));
    const critical = flags.filter((f) => f.critical).length;
    if (flags.length === 0) {
      return { tone: 'none', title: 'Tick anything that matches your situation', text: 'Nothing selected yet. Even with no red flags, always verify an employer on its own official site.' };
    }
    if (critical > 0) {
      return { tone: 'high', title: 'High risk: stop and do not pay or share details', text: 'Asking for money, gift cards, crypto, a deposit, or your ID and bank details up front are classic scam signs. Pause contact and verify through an independent source.' };
    }
    if (flags.length >= 3) {
      return { tone: 'high', title: 'Likely a scam', text: 'Several warning signs together are a strong signal. Do not continue until you have verified the company independently.' };
    }
    return { tone: 'mid', title: 'Be careful: verify before you go further', text: 'One or two flags do not prove a scam, but check the company and the recruiter carefully using the steps below.' };
  }, [checked]);

  const toggle = (id: string) =>
    setChecked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  const toneClass =
    result.tone === 'high' ? 'border-red-200 bg-red-50 text-red-900'
    : result.tone === 'mid' ? 'border-amber-200 bg-amber-50 text-amber-900'
    : 'border-slate-200 bg-slate-50 text-slate-700';

  return (
    <section aria-labelledby="scam-heading" className="w-full max-w-full space-y-12 overflow-x-hidden pb-12">
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-red-50/60 p-6 shadow-sm sm:p-10">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-red-700">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Scam Shield</span>
          </div>
          <h1 id="scam-heading" className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Check a job or online offer for scam warning signs
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Remote work and AI are popular, and scammers know it. Tick what matches your situation to see how risky it
            looks. Nothing you tick leaves your browser.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <fieldset className="space-y-2 lg:col-span-3">
          <legend className="mb-2 font-display text-xl font-bold text-slate-900">Which of these apply?</legend>
          {RED_FLAGS.map((f) => {
            const on = checked.includes(f.id);
            return (
              <label
                key={f.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition-colors ${
                  on ? 'border-red-300 bg-red-50/60' : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <input type="checkbox" checked={on} onChange={() => toggle(f.id)} className="mt-0.5 h-4 w-4 shrink-0 accent-red-600" />
                <span className="text-slate-700">{f.text}</span>
              </label>
            );
          })}
          {checked.length > 0 && (
            <button type="button" onClick={() => setChecked([])} className="text-xs font-semibold text-slate-500 underline">Clear all</button>
          )}
        </fieldset>

        <div className="lg:col-span-2">
          <div className={`space-y-2 rounded-2xl border p-5 lg:sticky lg:top-24 ${toneClass}`} role="status" aria-live="polite">
            <div className="flex items-center gap-2">
              {result.tone === 'none' ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : <AlertTriangle className="h-5 w-5" aria-hidden="true" />}
              <h2 className="font-display text-lg font-bold">{result.title}</h2>
            </div>
            <p className="text-sm leading-relaxed">{result.text}</p>
            <p className="text-xs opacity-75">This is a guide, not proof either way, and not legal advice.</p>
          </div>
        </div>
      </div>

      <ScamMessageScanner />

      <AdBanner />

      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">Common scams to know</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SCAM_TYPES.map((s) => (
            <article key={s.title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-display text-base font-bold text-slate-900">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.text}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-xl font-bold text-slate-900">How to verify an employer</h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
            {VERIFY_STEPS.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </div>
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-xl font-bold text-slate-900">If it already happened</h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
            {IF_HAPPENED.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        <span>Keep learning:</span>
        {onOpenEducation && <button type="button" onClick={onOpenEducation} className="font-semibold text-[#1D4ED8] hover:underline">AI Education: using AI safely</button>}
        {onOpenJobs && <button type="button" onClick={onOpenJobs} className="font-semibold text-[#1D4ED8] hover:underline">Browse remote job profiles</button>}
      </div>
    </section>
  );
};
