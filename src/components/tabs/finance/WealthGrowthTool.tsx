import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, TrendingUp } from 'lucide-react';

const usd = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const compactUsd = (n: number) => {
  if (n >= 1_000_000) return `$${+(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${+(n / 1_000).toFixed(n >= 100_000 ? 0 : 1)}K`;
  return `$${Math.round(n)}`;
};

const niceMax = (v: number) => {
  const raw = Math.max(v, 1) / 4;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / pow;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow;
  return step * 4;
};

interface Point {
  year: number;
  cash: number;
  invested: number;
}

function project(daily: number, years: number, annualPct: number): Point[] {
  const monthly = (daily * 365) / 12;
  const r = annualPct / 100 / 12;
  const pts: Point[] = [];
  let bal = 0;
  for (let m = 0; m <= years * 12; m += 1) {
    if (m > 0) bal = bal * (1 + r) + monthly;
    if (m % 12 === 0) pts.push({ year: m / 12, cash: monthly * m, invested: bal });
  }
  return pts;
}

const H = 300;
const PAD = { l: 52, r: 14, t: 16, b: 30 };

export const WealthGrowthTool: React.FC = () => {
  const [daily, setDaily] = useState(5);
  const [years, setYears] = useState(30);
  const [rate, setRate] = useState(8);
  const [hover, setHover] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [width, setWidth] = useState(640);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setWidth(Math.max(260, el.clientWidth)));
    ro.observe(el);
    setWidth(Math.max(260, el.clientWidth));
    return () => ro.disconnect();
  }, []);

  const pts = useMemo(() => project(daily, years, rate), [daily, years, rate]);
  const last = pts[pts.length - 1];
  const growth = last.invested - last.cash;

  const yMax = niceMax(Math.max(last.invested, last.cash) * 1.05);
  const iw = width - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const x = (yr: number) => PAD.l + (yr / years) * iw;
  const y = (v: number) => PAD.t + ih - (v / yMax) * ih;
  const line = (key: 'cash' | 'invested') =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.year).toFixed(1)},${y(p[key]).toFixed(1)}`).join(' ');
  const area = `${line('invested')} L${x(years).toFixed(1)},${y(0)} L${x(0)},${y(0)} Z`;
  const yTicks = [0, 1, 2, 3, 4].map((i) => (yMax / 4) * i);
  const xStep = years <= 10 ? 1 : years <= 20 ? 2 : 5;
  const xTicks = pts.filter((p) => p.year % xStep === 0);
  const hp = hover === null ? null : pts[hover];

  const summary = `Saving $${daily}/day for ${years} years at ${rate}% grows to ${usd(last.invested)} vs. ${usd(last.cash)} in cash! (Illustrative estimate, not a guarantee.)`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = summary;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        /* ignore */
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const yr = ((px - PAD.l) / iw) * years;
    setHover(Math.min(pts.length - 1, Math.max(0, Math.round(yr))));
  };

  const slider = (
    id: string,
    label: string,
    value: number,
    min: number,
    max: number,
    unit: string,
    set: (n: number) => void
  ) => (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-slate-700">{label}</label>
        <output htmlFor={id} className="font-mono text-sm font-bold text-slate-900">{unit === '$' ? `$${value}` : `${value}${unit}`}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="mt-3 h-6 w-full cursor-pointer accent-[#1D4ED8]"
      />
      <div className="flex justify-between text-[11px] text-slate-500">
        <span>{unit === '$' ? `$${min}` : `${min}${unit === '%' ? '%' : ''}`}</span>
        <span>{unit === '$' ? `$${max}` : `${max}${unit === '%' ? '%' : ' yrs'}`}</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
          <TrendingUp className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-display text-xl font-bold text-slate-900">Wealth Gap &amp; Compound Growth Calculator</h3>
          <p className="text-xs text-slate-600">See how small daily savings can grow over time. Amounts in USD.</p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {slider('wg-daily', 'Daily contribution', daily, 1, 100, '$', setDaily)}
        {slider('wg-years', 'Time horizon', years, 5, 40, ' yrs', setYears)}
        {slider('wg-rate', 'Expected annual return', rate, 1, 15, '%', setRate)}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" aria-live="polite">
        <div className="min-h-[84px] rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Total cash saved (0% return)</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900">{usd(last.cash)}</p>
        </div>
        <div className="min-h-[84px] rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-xs font-semibold text-emerald-800">Projected invested value (monthly compounding)</p>
          <p className="mt-1 font-mono text-xl font-bold text-emerald-700">{usd(last.invested)}</p>
        </div>
        <div className="min-h-[84px] rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Total compound growth earned</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900">{usd(growth)}</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <div className="mb-2 flex flex-wrap gap-4 px-1 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5"><span className="inline-block h-0.5 w-5 bg-emerald-500" />Invested growth</span>
          <span className="inline-flex items-center gap-1.5"><span className="inline-block h-0 w-5 border-t-2 border-dashed border-slate-400" />Cash saved</span>
        </div>
        <div ref={wrapRef} className="relative h-[300px] w-full overflow-hidden">
          <svg
            width={width}
            height={H}
            role="img"
            aria-label={`Line chart: ${summary}`}
            className="block touch-pan-y"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          >
            <defs>
              <linearGradient id="wg-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {yTicks.map((t) => (
              <g key={t}>
                <line x1={PAD.l} x2={width - PAD.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeWidth="1" />
                <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#64748b">{compactUsd(t)}</text>
              </g>
            ))}
            {xTicks.map((p) => (
              <text key={p.year} x={x(p.year)} y={H - 8} textAnchor="middle" fontSize="11" fill="#64748b">{p.year}y</text>
            ))}
            <path d={area} fill="url(#wg-fill)" />
            <path d={line('cash')} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 5" />
            <path d={line('invested')} fill="none" stroke="#10b981" strokeWidth="2.5" />
            {hp && (
              <g>
                <line x1={x(hp.year)} x2={x(hp.year)} y1={PAD.t} y2={PAD.t + ih} stroke="#cbd5e1" strokeWidth="1" />
                <circle cx={x(hp.year)} cy={y(hp.invested)} r="4" fill="#10b981" />
                <circle cx={x(hp.year)} cy={y(hp.cash)} r="4" fill="#94a3b8" />
              </g>
            )}
          </svg>
          {hp && (
            <div
              className="pointer-events-none absolute top-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md"
              style={{ left: Math.min(Math.max(x(hp.year) - 70, 4), width - 150) }}
            >
              <p className="font-semibold text-slate-900">Year {hp.year}</p>
              <p className="text-emerald-700">Invested: {usd(hp.invested)}</p>
              <p className="text-slate-600">Cash: {usd(hp.cash)}</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={copy}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
        >
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          <span className="inline-block min-w-[88px] text-left">{copied ? 'Copied!' : 'Copy Result'}</span>
        </button>
        <p className="min-w-0 flex-1 text-xs leading-relaxed text-slate-500">
          Illustration only, not financial advice or a promise of returns. Real returns vary and can be negative. Assumes a steady daily contribution (365 days a year, added monthly), a constant annual return compounded monthly, and no fees or taxes.
        </p>
      </div>
    </div>
  );
};
