import React, { useMemo, useState } from 'react';
import { ExternalLink, Landmark } from 'lucide-react';
import {
  DESK_AGENCIES,
  DESK_BIR_STEPS,
  DESK_COMPARE,
  DESK_FAQ,
  DESK_LINKS,
  DESK_PROFILES,
  PH_DESK_ASOF,
  TAX_BRACKETS,
  graduatedTax,
  monthlyContribs,
  peso,
} from '../../data/phDesk';
import { AdBanner } from '../AdBanner';

type Kind = 'employee' | 'freelancer';

const card = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm';
const field = 'min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900';

export const PhDeskTab: React.FC = () => {
  const [kind, setKind] = useState<Kind>('freelancer');
  const [monthly, setMonthly] = useState('40000');
  const [expenses, setExpenses] = useState('');

  const m = Number(monthly) || 0;
  const exp = Number(expenses) || 0;

  const calc = useMemo(() => {
    const gross = m * 12;
    if (kind === 'employee') {
      const c = monthlyContribs(m, false);
      const monthlyTotal = c.sss + c.philhealth + c.pagibig;
      const taxable = Math.max(0, gross - monthlyTotal * 12);
      const tax = graduatedTax(taxable);
      return { employee: { c, monthlyTotal, tax, takeHome: m - monthlyTotal - tax / 12 } };
    }
    const c = monthlyContribs(m, true);
    const monthlyTotal = c.sss + c.philhealth + c.pagibig;
    const eight = gross <= 3000000 ? Math.max(0, gross - 250000) * 0.08 : null;
    const osd = graduatedTax(gross * 0.6) + gross * 0.03;
    const itemized = graduatedTax(Math.max(0, gross - exp - monthlyTotal * 12)) + gross * 0.03;
    const options = [
      { name: '8% option', tax: eight, note: eight === null ? 'Not available above PHP 3,000,000 in gross receipts.' : 'No percentage tax.' },
      { name: 'Graduated rates with 40% OSD', tax: osd, note: 'Includes 3% percentage tax on gross receipts.' },
      { name: 'Graduated rates with actual expenses', tax: itemized, note: 'Uses the expenses you entered and your contributions. Includes 3% percentage tax.' },
    ];
    const valid = options.filter((o) => o.tax !== null) as Array<{ name: string; tax: number; note: string }>;
    const best = valid.length ? valid.reduce((a, b) => (b.tax < a.tax ? b : a)).name : '';
    return { freelancer: { c, monthlyTotal, options, best, gross } };
  }, [kind, m, exp]);

  return (
    <section aria-labelledby="phdesk-title" className="space-y-10">
      <header className="space-y-3">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#1D4ED8]">
          <Landmark className="h-4 w-4" aria-hidden="true" /> For workers in the Philippines
        </p>
        <h2 id="phdesk-title" className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          PH Tax &amp; BIR Desk
        </h2>
        <p className="max-w-3xl text-base leading-relaxed text-slate-600">
          A plain-English guide to BIR registration, income tax options and the three government contributions: SSS, PhilHealth and Pag-IBIG. Use the estimator to compare options before you talk to the BIR or an accountant.
        </p>
        <p className="max-w-3xl rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
          General information only, not legal, tax or financial advice. Rates in this page were checked in {PH_DESK_ASOF} and can change. Confirm every figure with the BIR, SSS, PhilHealth, Pag-IBIG or a licensed accountant before you file or pay.
        </p>
      </header>

      <div className="space-y-4">
        <h3 className="font-display text-2xl font-bold text-slate-900">Which one are you?</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {DESK_PROFILES.map((p) => (
            <div key={p.title} className={card}>
              <p className="font-display text-lg font-bold text-slate-900">{p.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-display text-2xl font-bold text-slate-900">SSS, PhilHealth and Pag-IBIG</h3>
        <div className="grid gap-4 lg:grid-cols-3">
          {DESK_AGENCIES.map((a) => (
            <article key={a.id} className={`${card} flex flex-col gap-3`}>
              <div>
                <p className="font-display text-xl font-bold text-slate-900">{a.name}</p>
                <p className="text-xs text-slate-500">{a.full}</p>
              </div>
              <p className="text-sm leading-relaxed text-slate-600">{a.what}</p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                {a.benefits.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <p className="text-sm leading-relaxed text-slate-700"><span className="font-semibold">Rate:</span> {a.rateNote}</p>
              <p className="text-sm leading-relaxed text-slate-700"><span className="font-semibold">If you are self-employed:</span> {a.selfEmployed}</p>
              <a href={a.site} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline">
                {a.siteLabel} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-display text-2xl font-bold text-slate-900">BIR basics for freelancers</h3>
        <ol className="grid gap-4 md:grid-cols-2">
          {DESK_BIR_STEPS.map((s, i) => (
            <li key={s.title} className={card}>
              <p className="font-display text-lg font-bold text-slate-900">{i + 1}. {s.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="grid gap-4 md:grid-cols-2">
          {DESK_COMPARE.map((c) => (
            <div key={c.label} className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
              <p className="font-display text-lg font-bold text-slate-900">{c.label}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{c.text}</p>
            </div>
          ))}
        </div>
      </div>

      <AdBanner />

      <div className="space-y-4">
        <h3 className="font-display text-2xl font-bold text-slate-900">Estimator</h3>
        <div className={`${card} space-y-5`}>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Type of worker">
            {([
              ['freelancer', 'Freelancer or self-employed'],
              ['employee', 'Employee'],
            ] as Array<[Kind, string]>).map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={kind === k}
                onClick={() => setKind(k)}
                className={`inline-flex min-h-[44px] items-center rounded-full border px-5 text-sm font-semibold ${
                  kind === k ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white' : 'border-slate-300 bg-white text-slate-900 hover:border-[#1D4ED8]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="desk-monthly" className="mb-1 block text-xs font-semibold text-slate-700">
                {kind === 'employee' ? 'Monthly gross pay (PHP)' : 'Average monthly gross receipts (PHP)'}
              </label>
              <input id="desk-monthly" className={field} inputMode="numeric" value={monthly} onChange={(e) => setMonthly(e.target.value.replace(/\D/g, ''))} />
            </div>
            {kind === 'freelancer' && (
              <div>
                <label htmlFor="desk-exp" className="mb-1 block text-xs font-semibold text-slate-700">Yearly business expenses with receipts (PHP, optional)</label>
                <input id="desk-exp" className={field} inputMode="numeric" value={expenses} onChange={(e) => setExpenses(e.target.value.replace(/\D/g, ''))} />
              </div>
            )}
          </div>

          {calc.employee && (
            <div className="space-y-3 text-sm text-slate-700" aria-live="polite">
              <p>Your monthly contributions (employee share): SSS {peso(calc.employee.c.sss)} · PhilHealth {peso(calc.employee.c.philhealth)} · Pag-IBIG {peso(calc.employee.c.pagibig)} · total {peso(calc.employee.monthlyTotal)}</p>
              <p>Estimated yearly income tax on salary: <span className="font-semibold text-slate-900">{peso(calc.employee.tax)}</span> (about {peso(calc.employee.tax / 12)} a month)</p>
              <p>Estimated monthly take-home after these: <span className="font-semibold text-slate-900">{peso(calc.employee.takeHome)}</span></p>
              <p className="text-xs text-slate-500">Does not include the PHP 90,000 limit on tax-free 13th month and other benefits, other deductions or exemptions, or your employer&apos;s own share.</p>
            </div>
          )}

          {calc.freelancer && (
            <div className="space-y-4 text-sm text-slate-700" aria-live="polite">
              <p>Your monthly contributions if you pay them yourself: SSS {peso(calc.freelancer.c.sss)} · PhilHealth {peso(calc.freelancer.c.philhealth)} · Pag-IBIG {peso(calc.freelancer.c.pagibig)} · total {peso(calc.freelancer.monthlyTotal)}</p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-300 text-xs uppercase tracking-wide text-slate-500">
                      <th className="py-2 pr-3">Way to be taxed</th>
                      <th className="py-2 pr-3">Estimated tax per year</th>
                      <th className="py-2">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calc.freelancer.options.map((o) => (
                      <tr key={o.name} className="border-b border-slate-200 align-top">
                        <td className="py-2 pr-3 font-semibold text-slate-900">{o.name}{o.name === calc.freelancer.best ? ' (lowest here)' : ''}</td>
                        <td className="py-2 pr-3">{o.tax === null ? 'Not available' : peso(o.tax)}</td>
                        <td className="py-2 text-slate-600">{o.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-500">
                Gross receipts per year: {peso(calc.freelancer.gross)}. This compares methods only. Eligibility, other income, VAT and the filing deadlines are your responsibility to confirm. Contributions here use your gross receipts as the basis, which may differ from what each agency asks you to declare.
              </p>
            </div>
          )}
        </div>

        <details className={card}>
          <summary className="min-h-[44px] cursor-pointer text-sm font-semibold text-slate-900">Rates used by the estimator (checked {PH_DESK_ASOF})</summary>
          <div className="mt-3 space-y-3 text-sm text-slate-700">
            <p>Income tax (graduated, from 2023), annual taxable income:</p>
            <ul className="list-disc space-y-1 pl-5">
              {TAX_BRACKETS.map((b, i) => (
                <li key={i}>
                  {b.upTo === Infinity ? `Over ${peso(b.over)}` : `Up to ${peso(b.upTo)}`}: {peso(b.base)} plus {Math.round(b.rate * 100)}% of the excess over {peso(b.over)}
                </li>
              ))}
            </ul>
            <p>SSS 15% of the monthly salary credit (PHP 5,000 to 35,000). PhilHealth 5% of income between PHP 10,000 and 100,000. Pag-IBIG 2% of up to PHP 10,000. 8% option: gross receipts up to PHP 3,000,000, with a PHP 250,000 deduction for purely self-employed people.</p>
          </div>
        </details>
      </div>

      <div className="space-y-4">
        <h3 className="font-display text-2xl font-bold text-slate-900">Questions</h3>
        <div className="space-y-3">
          {DESK_FAQ.map((f) => (
            <details key={f.q} className={card}>
              <summary className="min-h-[44px] cursor-pointer text-sm font-semibold text-slate-900">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-display text-2xl font-bold text-slate-900">Official sites</h3>
        <ul className="flex flex-wrap gap-3">
          {DESK_LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-900 hover:border-[#1D4ED8] hover:text-[#1D4ED8]">
                {l.label} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
