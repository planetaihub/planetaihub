import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Laptop } from 'lucide-react';
import { FIRST_30, SELF_CHECK, SETUP_ITEMS, TEMPLATES, TIME_ZONES } from '../../data/remoteWork';
import { AdBanner } from '../AdBanner';

interface RemoteWorkTabProps {
  onOpenScamShield?: () => void;
  onOpenJobs?: () => void;
  onOpenHealth?: () => void;
}

// Offset of a time zone from UTC in minutes at a given moment
const offsetMinutes = (zone: string, at: Date): number => {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(at);
    const g = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
    const asUtc = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second'));
    return Math.round((asUtc - at.getTime()) / 60000);
  } catch {
    return 0;
  }
};

const fmtTime = (zone: string, at: Date): string => {
  try {
    return new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit', weekday: 'short' }).format(at);
  } catch {
    return '';
  }
};

const localHour = (utcHour: number, offset: number) => ((Math.floor((utcHour * 60 + offset) / 60) % 24) + 24) % 24;

const detectZone = (): string => {
  try {
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return z || 'Asia/Manila';
  } catch {
    return 'Asia/Manila';
  }
};

export const RemoteWorkTab: React.FC<RemoteWorkTabProps> = ({ onOpenScamShield, onOpenJobs, onOpenHealth }) => {
  const detected = useMemo(detectZone, []);
  const zoneOptions = useMemo(
    () => (TIME_ZONES.some((z) => z.id === detected) ? TIME_ZONES : [{ id: detected, label: `Your time zone (${detected})` }, ...TIME_ZONES]),
    [detected]
  );
  const [mine, setMine] = useState(detected);
  const [team, setTeam] = useState('America/New_York');
  const [now, setNow] = useState(() => new Date());
  const [checked, setChecked] = useState<number[]>([]);

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(t);
  }, []);

  const offMine = offsetMinutes(mine, now);
  const offTeam = offsetMinutes(team, now);
  const hours = Array.from({ length: 24 }, (_, utc) => {
    const a = localHour(utc, offMine);
    const b = localHour(utc, offTeam);
    return { utc, mine: a, team: b, both: a >= 9 && a < 17 && b >= 9 && b < 17 };
  }).sort((x, y) => x.mine - y.mine);
  const overlap = hours.filter((h) => h.both);
  const overlapText = overlap.length
    ? `${String(overlap[0].mine).padStart(2, '0')}:00 to ${String((overlap[overlap.length - 1].mine + 1) % 24).padStart(2, '0')}:00 your time (${overlap.length} hour${overlap.length > 1 ? 's' : ''})`
    : 'No overlap in 09:00 to 17:00 hours. Agree on flexible hours or asynchronous updates.';

  return (
    <section aria-labelledby="remote-heading" className="w-full max-w-full space-y-12 overflow-x-hidden pb-12">
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-emerald-50/60 p-6 shadow-sm sm:p-10">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-800">
            <Laptop className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Remote Work Starter Guide</span>
          </div>
          <h1 id="remote-heading" className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Get ready to work remotely, step by step
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            A practical guide for people starting remote or online work: set up your space, plan across time zones,
            write clear updates, and settle in during your first month. Free, with no sign-up.
          </p>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold text-slate-900">Time zone planner</h2>
        </div>
        <p className="text-sm text-slate-600">Pick your time zone and your team's. Highlighted hours are when both of you are inside a 09:00 to 17:00 working day.</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs font-semibold text-slate-600">
            Your time zone
            <select value={mine} onChange={(e) => setMine(e.target.value)} className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-900">
              {zoneOptions.map((z) => <option key={z.id} value={z.id}>{z.label}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-600">
            Team or client time zone
            <select value={team} onChange={(e) => setTeam(e.target.value)} className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-900">
              {zoneOptions.map((z) => <option key={z.id} value={z.id}>{z.label}</option>)}
            </select>
          </label>
        </div>
        <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <p className="rounded-xl bg-slate-50 p-3 text-slate-700">Now for you: <strong>{fmtTime(mine, now)}</strong></p>
          <p className="rounded-xl bg-slate-50 p-3 text-slate-700">Now for them: <strong>{fmtTime(team, now)}</strong></p>
        </div>
        <div className="overflow-x-auto">
          <div className="grid min-w-[560px] gap-1 sm:min-w-0" style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }} aria-label="24 hour overlap chart">
            {hours.map((h) => (
              <div
                key={h.utc}
                title={`${String(h.mine).padStart(2, '0')}:00 you, ${String(h.team).padStart(2, '0')}:00 them`}
                className={`rounded-md py-1.5 text-center text-[10px] font-semibold ${h.both ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'}`}
              >
                {String(h.mine).padStart(2, '0')}
              </div>
            ))}
          </div>
        </div>
        <p className="text-sm font-semibold text-slate-800">Overlap: {overlapText}</p>
        <p className="text-xs text-slate-500">Numbers show your local hour. Daylight saving can shift this at certain times of year, and zones with half-hour offsets (such as India) are approximate, so check before scheduling.</p>
      </div>

      <AdBanner />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-xl font-bold text-slate-900">Is remote work right for you?</h2>
          <ul className="space-y-2">
            {SELF_CHECK.map((s, i) => (
              <li key={s}>
                <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-700">
                  <input type="checkbox" checked={checked.includes(i)} onChange={() => setChecked((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]))} className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600" />
                  <span>{s}</span>
                </label>
              </li>
            ))}
          </ul>
          <p className="text-sm font-semibold text-emerald-800">{checked.length} of {SELF_CHECK.length} ticked</p>
          <p className="text-xs text-slate-500">Anything unticked is a skill you can build, not a reason to give up.</p>
        </div>
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-xl font-bold text-slate-900">Your first 30 days</h2>
          <ol className="space-y-3">
            {FIRST_30.map((f) => (
              <li key={f.when} className="text-sm text-slate-700"><span className="font-bold text-[#1D4ED8]">{f.when}:</span> {f.text}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">Set up your workspace</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SETUP_ITEMS.map((s) => (
            <article key={s.title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-display text-base font-bold text-slate-900">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.text}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">Message templates you can copy</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {TEMPLATES.map((t) => (
            <article key={t.title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-display text-base font-bold text-slate-900">{t.title}</h3>
              <p className="mt-1.5 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">{t.text}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        <span>Next steps:</span>
        {onOpenJobs && <button type="button" onClick={onOpenJobs} className="font-semibold text-[#1D4ED8] hover:underline">Browse remote job profiles</button>}
        {onOpenScamShield && <button type="button" onClick={onOpenScamShield} className="font-semibold text-[#1D4ED8] hover:underline">Check an offer with Scam Shield</button>}
        {onOpenHealth && <button type="button" onClick={onOpenHealth} className="font-semibold text-[#1D4ED8] hover:underline">Health and break tools</button>}
      </div>
    </section>
  );
};
