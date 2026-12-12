import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  BPO_ASSESSMENT_TIPS, BPO_COVER_LETTERS, BPO_QUESTIONS, BPO_RESUME_TEMPLATE, BPO_RESUME_TIPS,
  BPO_SCRIPTS, MOCK_SCENARIOS, type KitTemplate,
} from '../data/bpoKit';

type Panel = 'resume' | 'cover' | 'scripts' | 'interview' | 'mock';
const PANELS: Array<{ id: Panel; label: string }> = [
  { id: 'resume', label: 'Resume' },
  { id: 'cover', label: 'Cover letters' },
  { id: 'scripts', label: 'Call scripts' },
  { id: 'interview', label: 'Interview questions' },
  { id: 'mock', label: 'Mock call' },
];

const CopyBlock: React.FC<{ t: KitTemplate }> = ({ t }) => {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(t.body);
      setDone(true);
      window.setTimeout(() => setDone(false), 1800);
    } catch { /* clipboard unavailable */ }
  };
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-slate-900">{t.title}</h4>
          <p className="text-xs text-slate-500">{t.when}</p>
        </div>
        <button type="button" onClick={copy} className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">
          {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          {done ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="mt-3 max-w-full whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-slate-700">{t.body}</pre>
    </article>
  );
};

const MockCall: React.FC = () => {
  const [sid, setSid] = useState(MOCK_SCENARIOS[0].id);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const sc = MOCK_SCENARIOS.find((s) => s.id === sid) || MOCK_SCENARIOS[0];
  const finished = step >= sc.steps.length;
  const cur = sc.steps[step];
  const sIdx = MOCK_SCENARIOS.findIndex((m) => m.id === sc.id);
  const order = cur ? cur.options.map((_, i) => (i + step + sIdx) % cur.options.length) : [];
  const reset = (id: string) => { setSid(id); setStep(0); setPicked(null); setScore(0); };
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">Read what the customer says, pick the best reply, and read the coaching. It runs in your browser and nothing is saved or sent. Replace the [brackets] with what your company&apos;s process says.</p>
      <div role="group" aria-label="Choose a scenario" className="flex flex-wrap gap-2">
        {MOCK_SCENARIOS.map((s) => (
          <button key={s.id} type="button" aria-pressed={sid === s.id} onClick={() => reset(s.id)}
            className={`min-h-[40px] rounded-full border px-3.5 text-xs font-semibold ${sid === s.id ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}>
            {s.title} <span className="opacity-70">· {s.level}</span>
          </button>
        ))}
      </div>
      {!finished && cur && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Step {step + 1} of {sc.steps.length}</p>
          <p className="mt-2 rounded-xl bg-slate-100 p-3 text-sm font-medium text-slate-800">Customer: {cur.customer}</p>
          <p className="mt-3 text-xs font-semibold text-slate-500">Your reply:</p>
          <div className="mt-2 space-y-2">
            {order.map((i) => { const o = cur.options[i]; return (
              <button key={i} type="button" disabled={picked !== null} onClick={() => { setPicked(i); if (o.good) setScore((x) => x + 1); }}
                className={`block min-h-[44px] w-full rounded-xl border p-3 text-left text-sm ${picked === null ? 'border-slate-300 bg-white hover:bg-slate-50' : o.good ? 'border-emerald-400 bg-emerald-50' : picked === i ? 'border-rose-300 bg-rose-50' : 'border-slate-200 bg-white opacity-70'}`}>
                {o.text}
              </button>
            ); })}
          </div>
          {picked !== null && (
            <div className="mt-3" role="status">
              <p className="text-sm text-slate-700"><strong>{cur.options[picked].good ? 'Good reply. ' : 'Not the best reply. '}</strong>{cur.options[picked].feedback}</p>
              <button type="button" onClick={() => { setStep(step + 1); setPicked(null); }} className="mt-3 min-h-[44px] rounded-full bg-[#1D4ED8] px-5 text-sm font-semibold text-white hover:bg-[#1E40AF]">
                {step + 1 < sc.steps.length ? 'Next' : 'See result'}
              </button>
            </div>
          )}
        </div>
      )}
      {finished && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" role="status">
          <p className="text-sm font-bold text-slate-900">You chose the best reply {score} of {sc.steps.length} times.</p>
          <p className="mt-1 text-sm text-slate-600">Good calls follow the same pattern: acknowledge, verify, solve step by step, set expectations, and close politely. Try another scenario or run this one again.</p>
          <button type="button" onClick={() => reset(sc.id)} className="mt-3 min-h-[44px] rounded-full border border-slate-300 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Try again</button>
        </div>
      )}
    </div>
  );
};

export const BpoKit: React.FC = () => {
  const [panel, setPanel] = useState<Panel>('resume');
  return (
    <div id="ph-bpo-kit" className="scroll-mt-24 space-y-4">
      <div className="max-w-3xl space-y-1">
        <h2 className="font-display text-2xl font-bold text-slate-900">BPO career kit</h2>
        <p className="text-sm leading-relaxed text-slate-600">
          Free, copy-ready material for customer service, technical support, chat and back-office applications in the Philippines. Fill in the [brackets] with your own true details, and never copy an example word for word. Interviewers can tell.
        </p>
      </div>
      <div role="tablist" aria-label="BPO career kit" className="flex flex-wrap gap-2">
        {PANELS.map((p) => (
          <button key={p.id} role="tab" type="button" aria-selected={panel === p.id} onClick={() => setPanel(p.id)}
            className={`min-h-[40px] rounded-full border px-4 text-xs font-semibold ${panel === p.id ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}>
            {p.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="space-y-3">
        {panel === 'resume' && (
          <>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-600">{BPO_RESUME_TIPS.map((t) => <li key={t}>{t}</li>)}</ul>
            <CopyBlock t={{ id: 'resume', title: 'BPO resume template', when: 'One page, plain text.', body: BPO_RESUME_TEMPLATE }} />
          </>
        )}
        {panel === 'cover' && <div className="grid gap-3 lg:grid-cols-2">{BPO_COVER_LETTERS.map((t) => <CopyBlock key={t.id} t={t} />)}</div>}
        {panel === 'scripts' && (
          <>
            <p className="text-sm text-slate-600">Sample phrases for practice. Your employer will give you its own required script and compliance wording, so follow that on the job.</p>
            <div className="grid gap-3 lg:grid-cols-2">{BPO_SCRIPTS.map((t) => <CopyBlock key={t.id} t={t} />)}</div>
          </>
        )}
        {panel === 'interview' && (
          <>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-600">{BPO_ASSESSMENT_TIPS.map((t) => <li key={t}>{t}</li>)}</ul>
            <div className="space-y-2">
              {BPO_QUESTIONS.map((q) => (
                <details key={q.q} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <summary className="cursor-pointer text-sm font-bold text-slate-900">{q.q}</summary>
                  <div className="mt-2 space-y-1.5 text-sm leading-relaxed text-slate-600">
                    <p><strong>Why they ask:</strong> {q.why}</p>
                    <p><strong>Tip:</strong> {q.tip}</p>
                    <p><strong>Answer outline (make it your own):</strong> {q.sample}</p>
                  </div>
                </details>
              ))}
            </div>
          </>
        )}
        {panel === 'mock' && <MockCall />}
      </div>
    </div>
  );
};
