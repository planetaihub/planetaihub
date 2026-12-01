import React, { useEffect, useState } from 'react';
import { DollarSign } from 'lucide-react';
import { readJson, writeJson } from '../../../utils/storage';

const DAILY_TAKEHOME_STORAGE_KEY = 'planetai_daily_takehome_v1';

interface DailyTakeHomeInputs {
  hoursWorked: string;
  hourlyRateUsd: string;
}

const DEFAULT_TAKEHOME_INPUTS: DailyTakeHomeInputs = {
  hoursWorked: '4.5',
  hourlyRateUsd: '55',
};

const USD_TO_CAD = 1.38;
const USD_TO_GBP = 0.79;

function formatAmount(amount: number, symbol: string): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${symbol}${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const DailyTakeHomeTaxBar: React.FC = () => {
  const [inputs, setInputs] = useState<DailyTakeHomeInputs>(() =>
    readJson<DailyTakeHomeInputs>(
      DAILY_TAKEHOME_STORAGE_KEY,
      DEFAULT_TAKEHOME_INPUTS
    )
  );

  useEffect(() => {
    writeJson(DAILY_TAKEHOME_STORAGE_KEY, inputs);
  }, [inputs]);

  const hours = Math.max(0, Number.parseFloat(inputs.hoursWorked) || 0);
  const rateUsd = Math.max(0, Number.parseFloat(inputs.hourlyRateUsd) || 0);

  const grossUsd = hours * rateUsd;
  const grossCad = grossUsd * USD_TO_CAD;
  const grossGbp = grossUsd * USD_TO_GBP;

  const irsReserveUsd = grossUsd * 0.25;
  const craReserveCad = grossCad * 0.22;
  const hmrcReserveGbp = grossGbp * 0.2;

  const netUsd = grossUsd - irsReserveUsd;
  const netCad = grossCad - craReserveCad;
  const netGbp = grossGbp - hmrcReserveGbp;

  return (
    <div
      id="daily-net-takehome-bar"
      aria-label="Today's Net Take-Home and Tax Reserve Bar"
      className="no-print rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-[#2563EB]">
              <DollarSign className="h-4 w-4" aria-hidden="true" />
            </span>
            <h4 className="font-display text-sm font-bold text-slate-900">
              💵 Today&apos;s Net Take-Home &amp; Tax Reserve Bar
            </h4>
          </div>
          <p className="text-[11px] text-slate-600">
            Enter today&apos;s shift hours and USD rate for instant US IRS (25%), Canada CRA (22%), and UK HMRC (20%) set-asides.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
          <label className="block">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Hours Worked
            </span>
            <input
              type="number"
              min="0"
              step="0.25"
              value={inputs.hoursWorked}
              onChange={(e) =>
                setInputs((prev) => ({ ...prev, hoursWorked: e.target.value }))
              }
              aria-label="Today's hours worked"
              className="mt-1 h-9 w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-xs font-semibold text-slate-900 tabular-nums focus:border-[#2563EB] focus:outline-none sm:w-28"
            />
          </label>

          <label className="block">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              USD Rate / hr
            </span>
            <input
              type="number"
              min="0"
              step="1"
              value={inputs.hourlyRateUsd}
              onChange={(e) =>
                setInputs((prev) => ({
                  ...prev,
                  hourlyRateUsd: e.target.value,
                }))
              }
              aria-label="Hourly USD rate"
              className="mt-1 h-9 w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-xs font-semibold text-slate-900 tabular-nums focus:border-[#2563EB] focus:outline-none sm:w-28"
            />
          </label>
        </div>
      </div>

      {/* Gross + Tier-1 Tax Reserve Strip */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Gross Today (USD · CAD · GBP)
          </p>
          <p className="mt-1 font-mono text-base font-bold text-slate-900 tabular-nums">
            {formatAmount(grossUsd, '$')} USD
          </p>
          <p className="mt-0.5 font-mono text-[11px] font-medium text-slate-600 tabular-nums">
            {formatAmount(grossCad, 'C$')} CAD · {formatAmount(grossGbp, '£')} GBP
          </p>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
            US IRS Reserve (25%)
          </p>
          <p className="mt-1 font-mono text-base font-bold text-slate-900 tabular-nums">
            {formatAmount(irsReserveUsd, '$')}
            <span className="ml-1 text-[11px] font-normal text-slate-600">
              tax
            </span>
          </p>
          <p className="mt-0.5 font-mono text-[11px] font-semibold text-emerald-700 tabular-nums">
            Net: {formatAmount(netUsd, '$')}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
            Canada CRA Reserve (22%)
          </p>
          <p className="mt-1 font-mono text-base font-bold text-slate-900 tabular-nums">
            {formatAmount(craReserveCad, 'C$')}
            <span className="ml-1 text-[11px] font-normal text-slate-600">
              tax
            </span>
          </p>
          <p className="mt-0.5 font-mono text-[11px] font-semibold text-emerald-700 tabular-nums">
            Net: {formatAmount(netCad, 'C$')}
          </p>
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-800">
            UK HMRC Reserve (20%)
          </p>
          <p className="mt-1 font-mono text-base font-bold text-slate-900 tabular-nums">
            {formatAmount(hmrcReserveGbp, '£')}
            <span className="ml-1 text-[11px] font-normal text-slate-600">
              tax
            </span>
          </p>
          <p className="mt-0.5 font-mono text-[11px] font-semibold text-emerald-700 tabular-nums">
            Net: {formatAmount(netGbp, '£')}
          </p>
        </div>
      </div>
    </div>
  );
};
