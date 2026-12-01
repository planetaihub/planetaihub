import React, { useEffect, useState } from 'react';
import {
  Calculator,
  Check,
  Copy,
  FileText,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { readJson, STORAGE_KEYS, writeJson } from '../../../utils/storage';
import { DailyTakeHomeTaxBar } from './DailyTakeHomeTaxBar';
import {
  DEFAULT_PAYOUT_METHOD_ID,
  GLOBAL_PAYOUT_METHODS,
  getPayoutMethodById,
  type PayoutMethodId,
} from './payoutMethods';

type CurrencyCode = 'USD' | 'CAD' | 'GBP';

interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  pillLabel: string;
  rateFromUsd: number;
  taxLabel: string;
  reserveHint: string;
  defaultNotes: string;
}

const CURRENCY_OPTIONS: Record<CurrencyCode, CurrencyConfig> = {
  USD: {
    code: 'USD',
    symbol: '$',
    pillLabel: 'USD $',
    rateFromUsd: 1,
    taxLabel: '1099 Tax Set-Aside Estimator',
    reserveHint: 'Move to dedicated quarterly IRS 1099 tax savings',
    defaultNotes: 'Payable in USD via ACH, Wise, or Wire Transfer.',
  },
  CAD: {
    code: 'CAD',
    symbol: 'C$',
    pillLabel: 'CAD C$',
    rateFromUsd: 1.38,
    taxLabel: 'T2125 Tax Set-Aside Estimator',
    reserveHint: 'Move to dedicated CRA T2125 quarterly tax & CPP savings',
    defaultNotes: 'Payable in CAD via Interac e-Transfer, EFT, Wise, or Wire.',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    pillLabel: 'GBP £',
    rateFromUsd: 0.79,
    taxLabel: 'Self-Assessment Tax Set-Aside Estimator',
    reserveHint: 'Move to dedicated HMRC Self-Assessment payment-on-account savings',
    defaultNotes: 'Payable in GBP via Faster Payments, BACS, Wise, or Wire.',
  },
};

const CURRENCY_ORDER: CurrencyCode[] = ['USD', 'CAD', 'GBP'];

interface QuickTaxInvoiceState {
  currency: CurrencyCode;
  grossUsd: string;
  taxPct: 25 | 30;
  invoiceNumber: string;
  issueDate: string;
  dueTerms: string;
  fromName: string;
  fromEmail: string;
  clientName: string;
  clientEmail: string;
  serviceDescription: string;
  hoursOrQty: string;
  hourlyRateUsd: string;
  payoutMethod: PayoutMethodId;
  paymentNotes: string;
}

const DEFAULT_STATE: QuickTaxInvoiceState = {
  currency: 'USD',
  grossUsd: '3200',
  taxPct: 25,
  invoiceNumber: 'INV-2026-001',
  issueDate: new Date().toISOString().slice(0, 10),
  dueTerms: 'Net 7',
  fromName: '',
  fromEmail: '',
  clientName: '',
  clientEmail: '',
  serviceDescription: 'Remote AI Evaluation & Prompt Engineering Sprint',
  hoursOrQty: '40',
  hourlyRateUsd: '80',
  payoutMethod: DEFAULT_PAYOUT_METHOD_ID,
  paymentNotes: CURRENCY_OPTIONS.USD.defaultNotes,
};

function formatCurrency(val: number, currency: CurrencyCode): string {
  const safeVal = Number.isFinite(val) ? val : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeVal);
  return `${CURRENCY_OPTIONS[currency].symbol}${formatted}`;
}

function convertNumericString(
  raw: string,
  fromCurrency: CurrencyCode,
  toCurrency: CurrencyCode
): string {
  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed)) return raw;
  const converted =
    (parsed / CURRENCY_OPTIONS[fromCurrency].rateFromUsd) *
    CURRENCY_OPTIONS[toCurrency].rateFromUsd;
  const rounded = Math.round(converted * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

export const QuickInvoiceTaxTool: React.FC = () => {
  const [state, setState] = useState<QuickTaxInvoiceState>(() => {
    const saved = readJson<Partial<QuickTaxInvoiceState>>(
      STORAGE_KEYS.FINANCE_QUICK_TAX_INVOICE,
      {}
    );
    const validCurrency: CurrencyCode =
      saved.currency === 'CAD' || saved.currency === 'GBP'
        ? saved.currency
        : 'USD';
    return {
      ...DEFAULT_STATE,
      ...saved,
      currency: validCurrency,
      payoutMethod: getPayoutMethodById(saved.payoutMethod).id,
    };
  });
  const [copiedInvoice, setCopiedInvoice] = useState(false);

  useEffect(() => {
    writeJson(STORAGE_KEYS.FINANCE_QUICK_TAX_INVOICE, state);
  }, [state]);

  const activeCurrency = CURRENCY_OPTIONS[state.currency];
  const activePayoutMethod = getPayoutMethodById(state.payoutMethod);
  const grossNum = Math.max(0, Number.parseFloat(state.grossUsd) || 0);
  const taxReserve = (grossNum * state.taxPct) / 100;
  const netTakeHome = Math.max(0, grossNum - taxReserve);

  const qtyNum = Math.max(0, Number.parseFloat(state.hoursOrQty) || 0);
  const rateNum = Math.max(0, Number.parseFloat(state.hourlyRateUsd) || 0);
  const invoiceTotal = qtyNum * rateNum;

  const updateField = <K extends keyof QuickTaxInvoiceState>(
    key: K,
    value: QuickTaxInvoiceState[K]
  ) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const handleCurrencySwitch = (nextCurrency: CurrencyCode) => {
    setState((prev) => {
      if (prev.currency === nextCurrency) return prev;
      const isDefaultNote = Object.values(CURRENCY_OPTIONS).some(
        (cfg) => cfg.defaultNotes === prev.paymentNotes.trim()
      );
      return {
        ...prev,
        currency: nextCurrency,
        grossUsd: convertNumericString(prev.grossUsd, prev.currency, nextCurrency),
        hourlyRateUsd: convertNumericString(
          prev.hourlyRateUsd,
          prev.currency,
          nextCurrency
        ),
        paymentNotes: isDefaultNote
          ? CURRENCY_OPTIONS[nextCurrency].defaultNotes
          : prev.paymentNotes,
      };
    });
  };

  const handleCopyInvoice = () => {
    const lines = [
      `INVOICE ${state.invoiceNumber || 'DRAFT'} (${state.currency})`,
      `Date: ${state.issueDate} | Terms: ${state.dueTerms}`,
      '',
      `From: ${state.fromName || 'Independent Contractor'}${state.fromEmail ? ` (${state.fromEmail})` : ''}`,
      `Bill To: ${state.clientName || 'Client Organization'}${state.clientEmail ? ` (${state.clientEmail})` : ''}`,
      '',
      `Service: ${state.serviceDescription || 'Consulting Services'}`,
      `Quantity / Hours: ${qtyNum} x ${formatCurrency(rateNum, state.currency)}`,
      `TOTAL DUE (${state.currency}): ${formatCurrency(invoiceTotal, state.currency)}`,
      '',
      `Payout Method: ${activePayoutMethod.label}`,
      `Payment Instructions: ${state.paymentNotes}`,
    ].join('\n');

    navigator.clipboard?.writeText(lines);
    setCopiedInvoice(true);
    window.setTimeout(() => setCopiedInvoice(false), 2200);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    setState({
      ...DEFAULT_STATE,
      issueDate: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Quick {state.currency} Invoice &amp; Tax Set-Aside
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Model your contractor tax reserve (25% or 30%) and generate a copyable or printable {state.currency} client invoice (1 USD = 1.38 CAD · 1 USD = 0.79 GBP).
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Invoice and tax currency"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1"
          >
            {CURRENCY_ORDER.map((code) => {
              const meta = CURRENCY_OPTIONS[code];
              const isSelected = state.currency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleCurrencySwitch(code)}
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
            onClick={handleReset}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Today's Net Take-Home & Tier-1 Tax Reserve Bar */}
      <DailyTakeHomeTaxBar />

      {/* 1. Quick Tax Reserve Calculator */}
      <div className="no-print rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
            <h4 className="font-display text-sm font-bold text-slate-900">
              {activeCurrency.taxLabel}
            </h4>
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {([25, 30] as const).map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => updateField('taxPct', pct)}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  state.taxPct === pct
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {pct}% Reserve
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="quick-gross-currency"
                className="text-xs font-semibold text-slate-700"
              >
                Gross {state.currency} Earnings
              </label>
              {invoiceTotal > 0 && (
                <button
                  type="button"
                  onClick={() => updateField('grossUsd', String(invoiceTotal))}
                  className="text-[11px] font-semibold text-[#1D4ED8] hover:underline"
                >
                  Sync Invoice ({formatCurrency(invoiceTotal, state.currency)})
                </button>
              )}
            </div>
            <div className="relative mt-2">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-sm font-semibold text-slate-400">
                {activeCurrency.symbol}
              </span>
              <input
                id="quick-gross-currency"
                type="number"
                min="0"
                step="50"
                value={state.grossUsd}
                onChange={(e) => updateField('grossUsd', e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-8 font-mono text-sm font-semibold text-slate-900 focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
            <p className="text-xs font-semibold text-[#1D4ED8]">
              Tax Set-Aside ({state.taxPct}%)
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {formatCurrency(taxReserve, state.currency)}
            </p>
            <p className="mt-1 text-[11px] text-slate-600">
              {activeCurrency.reserveHint}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="text-xs font-semibold text-emerald-800">
              Estimated Net Take-Home
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-emerald-950 tabular-nums">
              {formatCurrency(netTakeHome, state.currency)}
            </p>
            <p className="mt-1 text-[11px] text-emerald-800">
              Available after {state.taxPct}% tax reserve
            </p>
          </div>
        </div>
      </div>

      {/* 2. Clean Client Invoice Builder & Live Printable Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="no-print space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <FileText className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
            <h4 className="font-display text-sm font-bold text-slate-900">
              Invoice Details ({state.currency})
            </h4>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">
                Invoice #
              </label>
              <input
                type="text"
                value={state.invoiceNumber}
                onChange={(e) => updateField('invoiceNumber', e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">
                Issue Date
              </label>
              <input
                type="date"
                value={state.issueDate}
                onChange={(e) => updateField('issueDate', e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">
                Due Terms
              </label>
              <select
                value={state.dueTerms}
                onChange={(e) => updateField('dueTerms', e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
              >
                <option value="Upon Receipt">Upon Receipt</option>
                <option value="Net 7">Net 7</option>
                <option value="Net 15">Net 15</option>
                <option value="Net 30">Net 30</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">
                Your Name / Studio
              </label>
              <input
                type="text"
                placeholder="Alex Rivera Consulting"
                value={state.fromName}
                onChange={(e) => updateField('fromName', e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">
                Your Email
              </label>
              <input
                type="email"
                placeholder="alex@domain.com"
                value={state.fromEmail}
                onChange={(e) => updateField('fromEmail', e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">
                Client / Company
              </label>
              <input
                type="text"
                placeholder="Acme AI Labs"
                value={state.clientName}
                onChange={(e) => updateField('clientName', e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">
                Client Billing Email
              </label>
              <input
                type="email"
                placeholder="ap@acme.ai"
                value={state.clientEmail}
                onChange={(e) => updateField('clientEmail', e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600">
              Service Description
            </label>
            <input
              type="text"
              value={state.serviceDescription}
              onChange={(e) => updateField('serviceDescription', e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">
                Hours / Units
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={state.hoursOrQty}
                onChange={(e) => updateField('hoursOrQty', e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600">
                Rate ({state.currency} {activeCurrency.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={state.hourlyRateUsd}
                onChange={(e) => updateField('hourlyRateUsd', e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="quick-payout-method"
              className="block text-[11px] font-semibold text-slate-600"
            >
              Payout / Payment Method
            </label>
            <select
              id="quick-payout-method"
              value={state.payoutMethod}
              onChange={(e) =>
                updateField('payoutMethod', getPayoutMethodById(e.target.value).id)
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-900 focus:border-[#2563EB] focus:outline-none"
            >
              {GLOBAL_PAYOUT_METHODS.map((method) => (
                <option key={method.id} value={method.id}>
                  {method.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600">
              Payment Instructions
            </label>
            <input
              type="text"
              value={state.paymentNotes}
              onChange={(e) => updateField('paymentNotes', e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        {/* Live Copyable / Printable Preview */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-5 lg:col-span-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  {state.currency} Contractor Invoice
                </p>
                <p className="font-mono text-base font-bold text-slate-900">
                  {state.invoiceNumber || 'INV-DRAFT'}
                </p>
              </div>
              <div className="text-right text-[11px] text-slate-500">
                <p>Issued: {state.issueDate}</p>
                <p className="font-semibold text-slate-700">{state.dueTerms}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  From
                </p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {state.fromName || 'Your Name / Studio'}
                </p>
                {state.fromEmail && (
                  <p className="text-slate-500">{state.fromEmail}</p>
                )}
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Bill To
                </p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {state.clientName || 'Client Organization'}
                </p>
                {state.clientEmail && (
                  <p className="text-slate-500">{state.clientEmail}</p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">
                    {state.serviceDescription || 'Remote Contractor Services'}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                    {qtyNum} hrs/units × {formatCurrency(rateNum, state.currency)}
                  </p>
                </div>
                <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {formatCurrency(invoiceTotal, state.currency)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-3">
              <span className="text-xs font-semibold text-slate-600">
                Total Due ({state.currency})
              </span>
              <span className="font-mono text-xl font-bold text-[#1D4ED8] tabular-nums">
                {formatCurrency(invoiceTotal, state.currency)}
              </span>
            </div>

            <div className="space-y-1 text-[11px] leading-relaxed text-slate-600">
              <p>
                <span className="font-semibold text-slate-800">Payout Method:</span>{' '}
                {activePayoutMethod.label}
              </p>
              {state.paymentNotes && (
                <p className="text-slate-500">{state.paymentNotes}</p>
              )}
            </div>
          </div>

          <div className="no-print mt-4 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleCopyInvoice}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-100"
            >
              {copiedInvoice ? (
                <>
                  <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <span className="text-emerald-700">Copied Invoice</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                  <span>Copy Invoice Text</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
