import React, { useEffect, useState } from 'react';
import { Clock, Globe } from 'lucide-react';

export interface Tier1ClockCity {
  id: 'ny-toronto' | 'san-francisco' | 'london';
  label: string;
  timeZone: string;
  timeDisplay: string;
  zoneAbbr: string;
  dateDisplay: string;
}

export interface Tier1ClockSnapshot {
  cities: Tier1ClockCity[];
  isGoldenOverlapLive: boolean;
  overlapSummary: string;
  nextWindowNote: string;
}

function formatZoneParts(now: Date, timeZone: string) {
  const timeDisplay = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(now);

  const dateDisplay = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(now);

  const tzParts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'short',
  }).formatToParts(now);
  const zoneAbbr =
    tzParts.find((part) => part.type === 'timeZoneName')?.value || '';

  return { timeDisplay, dateDisplay, zoneAbbr };
}

function getZoneHourMinute(
  now: Date,
  timeZone: string
): { hour: number; minute: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);

  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  return {
    hour: Number.isFinite(hour) ? hour : 0,
    minute: Number.isFinite(minute) ? minute : 0,
  };
}

export function getTier1ClockSnapshot(
  now: Date = new Date()
): Tier1ClockSnapshot {
  const ny = formatZoneParts(now, 'America/New_York');
  const sf = formatZoneParts(now, 'America/Los_Angeles');
  const lon = formatZoneParts(now, 'Europe/London');

  const nyClock = getZoneHourMinute(now, 'America/New_York');
  const nyTotalMins = nyClock.hour * 60 + nyClock.minute;
  const overlapStartMins = 8 * 60; // 8:00 AM Eastern
  const overlapEndMins = 12 * 60; // 12:00 PM Eastern

  const isGoldenOverlapLive =
    nyTotalMins >= overlapStartMins && nyTotalMins < overlapEndMins;

  let nextWindowNote = '';
  if (isGoldenOverlapLive) {
    const minsRemaining = overlapEndMins - nyTotalMins;
    const hrsLeft = Math.floor(minsRemaining / 60);
    const minsLeft = minsRemaining % 60;
    nextWindowNote = `${hrsLeft > 0 ? `${hrsLeft}h ` : ''}${minsLeft}m left in window`;
  } else {
    const minsUntil =
      (overlapStartMins - nyTotalMins + 24 * 60) % (24 * 60);
    const hrsUntil = Math.floor(minsUntil / 60);
    const minsRemainder = minsUntil % 60;
    nextWindowNote = `Next window in ${hrsUntil}h ${minsRemainder}m`;
  }

  return {
    cities: [
      {
        id: 'ny-toronto',
        label: 'New York / Toronto',
        timeZone: 'America/New_York',
        timeDisplay: ny.timeDisplay,
        zoneAbbr: ny.zoneAbbr || 'EST',
        dateDisplay: ny.dateDisplay,
      },
      {
        id: 'san-francisco',
        label: 'San Francisco',
        timeZone: 'America/Los_Angeles',
        timeDisplay: sf.timeDisplay,
        zoneAbbr: sf.zoneAbbr || 'PST',
        dateDisplay: sf.dateDisplay,
      },
      {
        id: 'london',
        label: 'London',
        timeZone: 'Europe/London',
        timeDisplay: lon.timeDisplay,
        zoneAbbr: lon.zoneAbbr || 'GMT',
        dateDisplay: lon.dateDisplay,
      },
    ],
    isGoldenOverlapLive,
    overlapSummary: isGoldenOverlapLive
      ? 'US–UK Golden Overlap LIVE (8:00 AM–12:00 PM EST / 1:00–5:00 PM GMT)'
      : 'Off-Peak Overlap (8:00 AM–12:00 PM EST / 1:00–5:00 PM GMT)',
    nextWindowNote,
  };
}

export const Tier1TeamClocksStrip: React.FC = () => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const snapshot = getTier1ClockSnapshot(now);

  return (
    <div
      id="tier1-team-clocks"
      aria-label="Live Tier-1 Client Clocks and Overlap Strip"
      className="no-print rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-2xs"
    >
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <div className="inline-flex items-center gap-2 shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-[#2563EB]">
              <Globe className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-xs font-bold tracking-tight text-slate-900 sm:text-sm">
                🌍 Live Tier-1 Client Clocks &amp; Overlap Strip
              </h3>
              <p className="text-[11px] text-slate-500">
                US East · US West · UK shift sync
              </p>
            </div>
          </div>

          <div
            className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-snug ${
              snapshot.isGoldenOverlapLive
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${
                snapshot.isGoldenOverlapLive ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <span>
              {snapshot.isGoldenOverlapLive
                ? 'US–UK Golden Overlap LIVE · 8 AM–12 PM EST / 1–5 PM GMT'
                : `US–UK Golden Overlap: 8 AM–12 PM EST / 1–5 PM GMT · ${snapshot.nextWindowNote}`}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 xl:shrink-0">
          {snapshot.cities.map((city) => (
            <div
              key={city.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5"
            >
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold text-slate-700">
                  {city.label}
                </p>
                <p className="text-[10px] text-slate-500">
                  {city.dateDisplay} · {city.zoneAbbr}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0 font-mono text-xs font-bold text-[#1D4ED8] tabular-nums">
                <Clock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                <span>{city.timeDisplay}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
