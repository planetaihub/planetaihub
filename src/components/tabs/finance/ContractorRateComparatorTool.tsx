import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  DollarSign,
  HelpCircle,
  Info,
  Percent,
  Scale,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { DailyTakeHomeTaxBar } from './DailyTakeHomeTaxBar';

type CurrencyCode = 'USD' | 'CAD' | 'GBP';

interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  pillLabel: string;
  rateFromUsd: number;
}

const CURRENCY_CONFIG: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', pillLabel: 'USD $', rateFromUsd: 1 },
  CAD: { code: 'CAD', symbol: 'C$', pillLabel: 'CAD C$', rateFromUsd: 1.38 },
  GBP: { code: 'GBP', symbol: '£', pillLabel: 'GBP £', rateFromUsd: 0.79 },
};

const CURRENCY_ORDER: CurrencyCode[] = ['USD', 'CAD', 'GBP'];

export const ContractorRateComparatorTool: React.FC = () => {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [w2Salary, setW2Salary] = useState<number>(120_000);
  const [daysOffPerYear, setDaysOffPerYear] = useState<number>(25); // Vacation + Holidays + Sick
  const [billableHoursPerWeek, setBillableHoursPerWeek] = useState<number>(32); // remaining for non-billable admin
  const [monthlyHealthCost, setMonthlyHealthCost] = useState<number>(550);
  const [employer401kMatch, setEmployer401kMatch] = useState<number>(4); // 4% match
  const [annualTechOverhead, setAnnualTechOverhead] = useState<number>(4_200); // laptop, SaaS, accountant
  const [riskProfitBuffer, setRiskProfitBuffer] = useState<number>(15); // 15% risk buffer
  const [copied, setCopied] = useState(false);

  const currencyMeta = CURRENCY_CONFIG[currency];
  const convertUsd = (usdValue: number) => usdValue * currencyMeta.rateFromUsd;
  const formatWhole = (usdValue: number) =>
    `${currencyMeta.symbol}${Math.round(convertUsd(usdValue)).toLocaleString()}`;
  const formatHourly = (usdValue: number) =>
    `${currencyMeta.symbol}${convertUsd(usdValue).toFixed(2)}`;
  const formatCompactK = (usdValue: number) =>
    `${currencyMeta.symbol}${Math.round(convertUsd(usdValue) / 1000)}K`;

  // Financial Math Engine (computed in USD baseline and converted cleanly per active currency)
  const comparison = useMemo(() => {
    // 1. W-2 Nominal Hourly (Standard 2,080 hours = 52 weeks * 40 hours)
    const nominalW2Hourly = w2Salary / 2080;

    // 2. Contractor Billable Hours per Year
    // Total weeks: 52 - (daysOffPerYear / 5)
    const weeksWorked = Math.max(30, 52 - daysOffPerYear / 5);
    const totalBillableHours = Math.round(weeksWorked * billableHoursPerWeek);

    // 3. Costs borne by W-2 Employer that Contractor must pay out of pocket:
    // A. Employer Half of Payroll Tax / FICA (7.65%)
    const employerFicaCost = w2Salary * 0.0765;

    // B. Health / Dental / Vision Insurance
    const annualHealthCost = monthlyHealthCost * 12;

    // C. Lost Retirement Employer Contribution
    const lost401kMatch = w2Salary * (employer401kMatch / 100);

    // D. Tech, Hardware Depreciation, Accountant, SaaS
    const overheadCost = annualTechOverhead;

    // Total extra cash required for contractor break-even
    const totalAddedOverhead =
      employerFicaCost + annualHealthCost + lost401kMatch + overheadCost;

    // Target Gross Contractor Revenue needed to equal W-2 Take-Home
    const breakEvenGrossRevenue = w2Salary + totalAddedOverhead;

    // Break-even hourly rate
    const breakEvenHourly =
      totalBillableHours > 0 ? breakEvenGrossRevenue / totalBillableHours : 0;

    // Recommended Target Rate with Risk / Profit buffer (15%)
    const targetHourly = breakEvenHourly * (1 + riskProfitBuffer / 100);
    const targetGrossRevenue = targetHourly * totalBillableHours;

    // Multiplier relative to nominal W-2
    const multiplier = nominalW2Hourly > 0 ? targetHourly / nominalW2Hourly : 1.5;

    return {
      nominalW2Hourly,
      weeksWorked: Math.round(weeksWorked),
      totalBillableHours,
      employerFicaCost,
      annualHealthCost,
      lost401kMatch,
      overheadCost,
      totalAddedOverhead,
      breakEvenGrossRevenue,
      breakEvenHourly,
      targetHourly,
      targetGrossRevenue,
      multiplier,
    };
  }, [
    w2Salary,
    daysOffPerYear,
    billableHoursPerWeek,
    monthlyHealthCost,
    employer401kMatch,
    annualTechOverhead,
    riskProfitBuffer,
  ]);

  const handleCopyNegotiationNote = async () => {
    const text = `Contractor Rate Calculation & Justification (PlanetAI Hub Benchmark · ${currency})
Benchmark W-2 Equivalent Salary: ${formatWhole(w2Salary)} ${currency}
Billable Hours Capacity: ${comparison.totalBillableHours} hrs/yr (${comparison.weeksWorked} active weeks @ ${billableHoursPerWeek} billable hrs/wk)

Overhead & Benefit Equivalence Breakdown:
- Extra Self-Employment / Employer Payroll Tax Match (7.65%): ${formatWhole(comparison.employerFicaCost)}/yr
- Out-of-Pocket Health & Dental Insurance: ${formatWhole(comparison.annualHealthCost)}/yr (${formatWhole(monthlyHealthCost)}/mo)
- Unfunded Retirement Match (${employer401kMatch}%): ${formatWhole(comparison.lost401kMatch)}/yr
- Hardware, Software Subscriptions & CPA Ops: ${formatWhole(comparison.overheadCost)}/yr
Total Contractor Added Burden: ${formatWhole(comparison.totalAddedOverhead)}/yr

Rate Outputs (${currency}):
- Nominal Employee Wage: ${formatHourly(comparison.nominalW2Hourly)}/hr
- Absolute Break-Even Contractor Rate: ${formatHourly(comparison.breakEvenHourly)}/hr
- Recommended Market Target Rate (+${riskProfitBuffer}% risk buffer): ${formatHourly(comparison.targetHourly)}/hr (${comparison.multiplier.toFixed(2)}x Multiplier)`;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between border-b border-slate-200 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
            Contractor Rate Structuring ({currency})
          </span>
          <h3 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl text-balance">
            Independent Contractor vs. W-2 Employee True-Rate Comparator
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Determine the exact hourly {currency} contractor rate needed to match a salaried role after self-employment taxes, health insurance, unpaid PTO, and overhead (1 USD = 1.38 CAD · 1 USD = 0.79 GBP).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
          <div
            role="group"
            aria-label="Rate comparator currency"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1"
          >
            {CURRENCY_ORDER.map((code) => {
              const meta = CURRENCY_CONFIG[code];
              const isSelected = currency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  aria-pressed={isSelected}
                  className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  {meta.pillLabel}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCopyNegotiationNote}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                <span className="text-emerald-700">Copied Calculation</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-slate-500" />
                <span>Copy Rate Justification</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Today's Net Take-Home & Tier-1 Tax Reserve Bar */}
      <DailyTakeHomeTaxBar />

      {/* KPI Spotlight Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Nominal W-2 */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Nominal Base Rate
          </span>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-700 tabular-nums">
            {formatHourly(comparison.nominalW2Hourly)}
            <span className="text-xs font-normal text-slate-500">/hr</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            On {formatWhole(w2Salary)} (2,080 hrs)
          </p>
        </div>

        {/* Break-Even Contractor */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Break-Even Contractor Rate
          </span>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {formatHourly(comparison.breakEvenHourly)}
            <span className="text-xs font-normal text-slate-500">/hr</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">Zero margin / net zero parity</p>
        </div>

        {/* Recommended Target Rate */}
        <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 shadow-2xs">
          <span className="text-[11px] font-semibold text-[#1D4ED8] uppercase tracking-wider">
            Recommended Target Rate
          </span>
          <div className="mt-1 font-mono text-2xl font-bold text-[#1D4ED8] tabular-nums">
            {formatHourly(comparison.targetHourly)}
            <span className="text-xs font-normal text-blue-700">/hr</span>
          </div>
          <p className="mt-1 text-[11px] text-blue-900 font-medium">
            Includes {riskProfitBuffer}% safety buffer ({currency})
          </p>
        </div>

        {/* Multiplier */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 shadow-2xs">
          <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider">
            Contractor Multiplier
          </span>
          <div className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {comparison.multiplier.toFixed(2)}x
          </div>
          <p className="mt-1 text-[11px] text-emerald-900 font-medium">
            Rule of thumb: 1.50x to 1.75x
          </p>
        </div>
      </div>

      {/* Interactive Controls Split Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left Column: Salary & PTO */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <DollarSign className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
            <h4 className="text-sm font-bold text-slate-900">
              Salaried Baseline &amp; Time Allocation ({currency})
            </h4>
          </div>

          {/* W-2 Salary Slider */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="w2-slider" className="font-semibold text-slate-700">
                Salaried Benchmark ({currency})
              </label>
              <span className="font-mono font-bold text-[#1D4ED8] tabular-nums">
                {formatWhole(w2Salary)}
              </span>
            </div>
            <input
              id="w2-slider"
              type="range"
              min={40_000}
              max={250_000}
              step={5_000}
              value={w2Salary}
              onChange={(e) => setW2Salary(Number(e.target.value))}
              className="mt-2 w-full accent-[#1D4ED8]"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>{formatCompactK(40_000)}</span>
              <span>{formatCompactK(100_000)}</span>
              <span>{formatCompactK(180_000)}</span>
              <span>{formatCompactK(250_000)}</span>
            </div>
          </div>

          {/* Unpaid Days Off / PTO */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="pto-slider" className="font-semibold text-slate-700">
                Desired Annual Non-Working Days (Vacation + Holidays + Sick)
              </label>
              <span className="font-mono font-bold text-[#1D4ED8] tabular-nums">
                {daysOffPerYear} days ({Math.round(daysOffPerYear / 5)} weeks)
              </span>
            </div>
            <input
              id="pto-slider"
              type="range"
              min={10}
              max={45}
              step={1}
              value={daysOffPerYear}
              onChange={(e) => setDaysOffPerYear(Number(e.target.value))}
              className="mt-2 w-full accent-[#1D4ED8]"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>10 days (2 wks)</span>
              <span>25 days (5 wks)</span>
              <span>45 days (9 wks)</span>
            </div>
          </div>

          {/* Billable Hours per Week */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="billable-slider" className="font-semibold text-slate-700">
                Target Billable Hours per Week (Rest is unpaid admin / proposals)
              </label>
              <span className="font-mono font-bold text-[#1D4ED8] tabular-nums">
                {billableHoursPerWeek} hrs/wk ({comparison.totalBillableHours} hrs/yr)
              </span>
            </div>
            <input
              id="billable-slider"
              type="range"
              min={20}
              max={40}
              step={1}
              value={billableHoursPerWeek}
              onChange={(e) => setBillableHoursPerWeek(Number(e.target.value))}
              className="mt-2 w-full accent-[#1D4ED8]"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>20 hrs (Part-time)</span>
              <span>30-32 hrs (Realistic)</span>
              <span>40 hrs (Maximum)</span>
            </div>
          </div>
        </div>

        {/* Right Column: Overhead & Benefits Burden */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Scale className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
            <h4 className="text-sm font-bold text-slate-900">
              Benefits &amp; Business Expenses ({currency})
            </h4>
          </div>

          {/* Monthly Health Insurance */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="health-slider" className="font-semibold text-slate-700">
                Monthly Private Health &amp; Dental Insurance Premium
              </label>
              <span className="font-mono font-bold text-[#1D4ED8] tabular-nums">
                {formatWhole(monthlyHealthCost)}/mo ({formatWhole(monthlyHealthCost * 12)}/yr)
              </span>
            </div>
            <input
              id="health-slider"
              type="range"
              min={250}
              max={1_200}
              step={25}
              value={monthlyHealthCost}
              onChange={(e) => setMonthlyHealthCost(Number(e.target.value))}
              className="mt-2 w-full accent-[#1D4ED8]"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>{formatWhole(250)}/mo</span>
              <span>{formatWhole(550)}/mo</span>
              <span>{formatWhole(900)}/mo</span>
              <span>{formatWhole(1_200)}/mo</span>
            </div>
          </div>

          {/* Annual Tech & Overhead */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="overhead-slider" className="font-semibold text-slate-700">
                Annual Tech, Hardware &amp; Accountant Overhead
              </label>
              <span className="font-mono font-bold text-[#1D4ED8] tabular-nums">
                {formatWhole(annualTechOverhead)}/yr
              </span>
            </div>
            <input
              id="overhead-slider"
              type="range"
              min={1_000}
              max={12_000}
              step={200}
              value={annualTechOverhead}
              onChange={(e) => setAnnualTechOverhead(Number(e.target.value))}
              className="mt-2 w-full accent-[#1D4ED8]"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>{formatWhole(1_000)}</span>
              <span>{formatWhole(4_000)} (Standard)</span>
              <span>{formatWhole(8_000)}</span>
              <span>{formatWhole(12_000)}</span>
            </div>
          </div>

          {/* Profit & Risk Buffer */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="risk-slider" className="font-semibold text-slate-700">
                Risk &amp; Bench Gap Premium Margin
              </label>
              <span className="font-mono font-bold text-emerald-700 tabular-nums">
                +{riskProfitBuffer}% Buffer
              </span>
            </div>
            <input
              id="risk-slider"
              type="range"
              min={0}
              max={30}
              step={5}
              value={riskProfitBuffer}
              onChange={(e) => setRiskProfitBuffer(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>0% (Break-even)</span>
              <span>15% (Recommended)</span>
              <span>30% (High Volatility)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Equivalence Breakdown Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
          <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            W-2 Employee vs. 1099 Contractor Economic Balance Sheet ({currency})
          </span>
        </div>

        <div className="overflow-x-auto scroll-touch">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-600 font-semibold">
                <th scope="col" className="px-5 py-3">Financial Category</th>
                <th scope="col" className="px-4 py-3 text-right">Salaried Employee</th>
                <th scope="col" className="px-4 py-3 text-right">Remote Contractor</th>
                <th scope="col" className="px-5 py-3 text-right">Contractor Burden / Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-slate-700">
              <tr>
                <td className="px-5 py-3 font-sans font-medium text-slate-900">Gross Baseline Pay</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatWhole(w2Salary)}</td>
                <td className="px-4 py-3 text-right tabular-nums font-bold text-slate-900">
                  {formatWhole(comparison.targetGrossRevenue)}
                </td>
                <td className="px-5 py-3 text-right tabular-nums text-emerald-700 font-bold">
                  +{formatWhole(comparison.targetGrossRevenue - w2Salary)}
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-sans font-medium text-slate-900">Employer Payroll Tax Match (7.65%)</td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-500">Paid by Employer</td>
                <td className="px-4 py-3 text-right tabular-nums text-rose-700">
                  -{formatWhole(comparison.employerFicaCost)}
                </td>
                <td className="px-5 py-3 text-right tabular-nums text-rose-700 font-semibold">
                  +{formatWhole(comparison.employerFicaCost)} out-of-pocket
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-sans font-medium text-slate-900">Health &amp; Dental Insurance</td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-500">Subsidized (~80%)</td>
                <td className="px-4 py-3 text-right tabular-nums text-rose-700">
                  -{formatWhole(comparison.annualHealthCost)}
                </td>
                <td className="px-5 py-3 text-right tabular-nums text-rose-700 font-semibold">
                  +{formatWhole(comparison.annualHealthCost)} out-of-pocket
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-sans font-medium text-slate-900">Retirement Plan Match ({employer401kMatch}%)</td>
                <td className="px-4 py-3 text-right tabular-nums text-emerald-700">
                  +{formatWhole(comparison.lost401kMatch)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-500">Self-funded Retirement</td>
                <td className="px-5 py-3 text-right tabular-nums text-rose-700 font-semibold">
                  +{formatWhole(comparison.lost401kMatch)} missed benefit
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-sans font-medium text-slate-900">Hardware &amp; Professional Tools</td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-500">Company Laptop &amp; SaaS</td>
                <td className="px-4 py-3 text-right tabular-nums text-rose-700">
                  -{formatWhole(comparison.overheadCost)}
                </td>
                <td className="px-5 py-3 text-right tabular-nums text-rose-700 font-semibold">
                  +{formatWhole(comparison.overheadCost)} overhead
                </td>
              </tr>
              <tr className="bg-slate-50/70 font-bold">
                <td className="px-5 py-3.5 font-sans text-slate-900">Effective Hourly Billing Rate</td>
                <td className="px-4 py-3.5 text-right tabular-nums text-slate-700">
                  {formatHourly(comparison.nominalW2Hourly)}/hr
                </td>
                <td className="px-4 py-3.5 text-right tabular-nums text-[#1D4ED8] text-sm">
                  {formatHourly(comparison.targetHourly)}/hr
                </td>
                <td className="px-5 py-3.5 text-right tabular-nums text-[#1D4ED8]">
                  {comparison.multiplier.toFixed(2)}x Multiplier
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
