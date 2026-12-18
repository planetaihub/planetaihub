import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  LayoutDashboard,
  LocateFixed,
  Lock,
  MapPin,
  Phone,
  ScanSearch,
  ShieldAlert,
  Siren,
  Unlock,
} from 'lucide-react';
import { ScamMessageScanner } from '../ScamMessageScanner';

type Severity = 'info' | 'warning' | 'critical';
type CallKind = 'incoming' | 'outgoing' | 'missed';

interface Zone {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radius: number;
  inside: boolean | null;
}
interface AlertItem {
  id: string;
  at: number;
  severity: Severity;
  text: string;
  resolved: boolean;
}
interface CallItem {
  id: string;
  at: number;
  who: string;
  kind: CallKind;
  minutes: number;
}
interface Settings {
  emergencyNumber: string;
  pinHash: string;
  pinSalt: string;
}
interface Store {
  zones: Zone[];
  alerts: AlertItem[];
  calls: CallItem[];
  settings: Settings;
}
interface Fix {
  lat: number;
  lng: number;
  accuracy: number;
  speed: number | null;
  at: number;
}

const KEY = 'planetai-track-v1';
const EMPTY: Store = {
  zones: [],
  alerts: [],
  calls: [],
  settings: { emergencyNumber: '', pinHash: '', pinSalt: '' },
};

const load = (): Store => {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<Store>;
    return {
      zones: Array.isArray(parsed.zones) ? parsed.zones : [],
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : [],
      calls: Array.isArray(parsed.calls) ? parsed.calls : [],
      settings: { ...EMPTY.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return EMPTY;
  }
};

const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

const distanceM = (aLat: number, aLng: number, bLat: number, bLng: number) => {
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(bLat - aLat);
  const dLng = rad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

const sha256 = async (text: string) => {
  const data = new TextEncoder().encode(text);
  const buf = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

const fmtTime = (t: number) => new Date(t).toLocaleString();

const SECTIONS = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'location', label: 'Location', Icon: LocateFixed },
  { id: 'zones', label: 'Safe zones', Icon: MapPin },
  { id: 'sos', label: 'Emergency', Icon: Siren },
  { id: 'calls', label: 'Call log', Icon: Phone },
  { id: 'scan', label: 'Scam scanner', Icon: ScanSearch },
  { id: 'alerts', label: 'Alerts', Icon: Bell },
  { id: 'lock', label: 'Lock', Icon: Lock },
] as const;
type SectionId = (typeof SECTIONS)[number]['id'];

const card = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm';
const btn =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#1D4ED8] px-5 text-sm font-semibold text-white hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50';
const btnLight =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-900 hover:border-[#1D4ED8] hover:text-[#1D4ED8]';
const input =
  'min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900';

export const TrackTab: React.FC = () => {
  const [store, setStore] = useState<Store>(load);
  const [section, setSection] = useState<SectionId>('dashboard');
  const [unlocked, setUnlocked] = useState(() => !load().settings.pinHash);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [newPin, setNewPin] = useState('');
  const [fix, setFix] = useState<Fix | null>(null);
  const [mapType, setMapType] = useState<'m' | 'k' | 'h'>('m');
  const [tracking, setTracking] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [battery, setBattery] = useState<string>('Not available in this browser');
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const watchRef = useRef<number | null>(null);
  const storeRef = useRef(store);
  storeRef.current = store;

  const [zoneName, setZoneName] = useState('');
  const [zoneRadius, setZoneRadius] = useState('150');
  const [callWho, setCallWho] = useState('');
  const [callKind, setCallKind] = useState<CallKind>('incoming');
  const [callMinutes, setCallMinutes] = useState('1');
  const [sosMsg, setSosMsg] = useState('');

  const persist = useCallback((next: Store) => {
    setStore(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage may be blocked; the page still works for this visit */
    }
  }, []);

  const addAlert = useCallback(
    (severity: Severity, text: string) => {
      const cur = storeRef.current;
      const item: AlertItem = { id: uid(), at: Date.now(), severity, text, resolved: false };
      persist({ ...cur, alerts: [item, ...cur.alerts].slice(0, 200) });
    },
    [persist]
  );

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  useEffect(() => {
    const nav = navigator as Navigator & {
      getBattery?: () => Promise<{ level: number; charging: boolean }>;
    };
    if (typeof nav.getBattery === 'function') {
      nav
        .getBattery()
        .then((b) => setBattery(`${Math.round(b.level * 100)}%${b.charging ? ' (charging)' : ''}`))
        .catch(() => undefined);
    }
  }, []);

  const checkZones = useCallback(
    (f: Fix) => {
      const cur = storeRef.current;
      let changed = false;
      const alertsToAdd: AlertItem[] = [];
      const zones = cur.zones.map((z) => {
        const inside = distanceM(f.lat, f.lng, z.lat, z.lng) <= z.radius;
        if (z.inside !== null && z.inside !== inside) {
          changed = true;
          alertsToAdd.push({
            id: uid(),
            at: Date.now(),
            severity: 'info',
            text: `${inside ? 'Entered' : 'Left'} safe zone "${z.name}".`,
            resolved: false,
          });
        }
        if (z.inside !== inside) changed = true;
        return { ...z, inside };
      });
      if (changed) persist({ ...cur, zones, alerts: [...alertsToAdd, ...cur.alerts].slice(0, 200) });
    },
    [persist]
  );

  const stopTracking = useCallback(() => {
    if (watchRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchRef.current);
    }
    watchRef.current = null;
    setTracking(false);
  }, []);

  const startTracking = () => {
    setGeoError('');
    if (!('geolocation' in navigator)) {
      setGeoError('This browser does not support location.');
      return;
    }
    setTracking(true);
    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const f: Fix = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          speed: pos.coords.speed,
          at: pos.timestamp,
        };
        setGeoError('');
        setFix(f);
        checkZones(f);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError('Location permission was denied. Allow location for this site in your browser settings, then try again.');
          stopTracking();
        } else {
          setGeoError('Could not get a location update just now. Track keeps trying while this page is open.');
        }
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
    );
  };

  useEffect(() => () => stopTracking(), [stopTracking]);

  const addZone = () => {
    const name = zoneName.trim();
    const radius = Math.max(20, Math.min(5000, Number(zoneRadius) || 150));
    if (!name || !fix) return;
    const z: Zone = { id: uid(), name, lat: fix.lat, lng: fix.lng, radius, inside: true };
    persist({ ...store, zones: [...store.zones, z] });
    setZoneName('');
  };

  const addCall = () => {
    const who = callWho.trim();
    if (!who) return;
    const c: CallItem = {
      id: uid(),
      at: Date.now(),
      who,
      kind: callKind,
      minutes: Math.max(0, Number(callMinutes) || 0),
    };
    persist({ ...store, calls: [c, ...store.calls].slice(0, 300) });
    setCallWho('');
  };

  const callStats = useMemo(() => {
    const total = store.calls.reduce((n, c) => n + c.minutes, 0);
    const byKind = (k: CallKind) => store.calls.filter((c) => c.kind === k).length;
    const missedBy: Record<string, number> = {};
    store.calls.filter((c) => c.kind === 'missed').forEach((c) => {
      missedBy[c.who] = (missedBy[c.who] || 0) + 1;
    });
    const repeated = Object.entries(missedBy).filter(([, n]) => n >= 3);
    return { total, incoming: byKind('incoming'), outgoing: byKind('outgoing'), missed: byKind('missed'), repeated };
  }, [store.calls]);

  const prepareSos = async () => {
    const where = fix
      ? `My location: https://www.google.com/maps?q=${fix.lat.toFixed(6)},${fix.lng.toFixed(6)} (accuracy about ${Math.round(fix.accuracy)} m, ${fmtTime(fix.at)}).`
      : 'My location is not available yet.';
    const msg = `I need help. ${where}`;
    setSosMsg(msg);
    addAlert('critical', 'Emergency message prepared. Nothing is sent automatically.');
    const nav = navigator as Navigator & { share?: (d: { text: string }) => Promise<void> };
    if (typeof nav.share === 'function') {
      try {
        await nav.share({ text: msg });
      } catch {
        /* the person closed the share sheet */
      }
    }
  };

  const setPin = async () => {
    if (!/^\d{4}$/.test(newPin)) {
      setPinError('Enter exactly 4 digits.');
      return;
    }
    const salt = uid();
    const hash = await sha256(`${salt}:${newPin}`);
    persist({ ...store, settings: { ...store.settings, pinHash: hash, pinSalt: salt } });
    setNewPin('');
    setPinError('');
    setUnlocked(true);
  };

  const tryUnlock = async () => {
    const hash = await sha256(`${store.settings.pinSalt}:${pinInput}`);
    if (hash === store.settings.pinHash) {
      setUnlocked(true);
      setPinInput('');
      setPinError('');
    } else {
      setPinError('That PIN is not correct.');
    }
  };

  const resetAll = () => {
    if (!window.confirm('Delete all Track data stored in this browser, including your PIN? This cannot be undone.')) return;
    stopTracking();
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    setStore(EMPTY);
    setUnlocked(true);
    setFix(null);
    setPinInput('');
    setPinError('');
  };

  const openAlerts = store.alerts.filter((a) => !a.resolved);
  const hasPin = Boolean(store.settings.pinHash);

  const intro = (
    <header className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#1D4ED8]">Personal safety toolkit</p>
      <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">PlanetAI Hub Track</h2>
      <p className="max-w-3xl text-base leading-relaxed text-slate-600">
        A free safety dashboard that runs in your browser: see your location, set safe zones, keep a call log, check suspicious messages and track alerts. Everything is stored only on this device.
      </p>
      <p className="max-w-3xl rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
        Track is a helper, not a security service. It only works while this page is open, it cannot read your phone&apos;s call history, and it does not contact emergency services or anyone else on its own. In an emergency, call your local emergency number.
      </p>
    </header>
  );

  if (hasPin && !unlocked) {
    return (
      <section aria-labelledby="track-lock-title" className="space-y-6">
        {intro}
        <div className={`${card} max-w-md space-y-3`}>
          <h3 id="track-lock-title" className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
            <Lock className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" /> Dashboard locked
          </h3>
          <label className="block text-sm font-medium text-slate-700" htmlFor="track-pin">
            Enter your 4-digit PIN
          </label>
          <input
            id="track-pin"
            type="password"
            inputMode="numeric"
            maxLength={4}
            autoComplete="off"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void tryUnlock();
            }}
            className={input}
          />
          {pinError && (
            <p role="alert" className="text-sm font-medium text-red-700">
              {pinError}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => void tryUnlock()} className={btn}>
              <Unlock className="h-4 w-4" aria-hidden="true" /> Unlock
            </button>
            <button type="button" onClick={resetAll} className={btnLight}>
              Forgot PIN? Erase data
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="track-title" className="space-y-6">
      <div id="track-title">{intro}</div>

      <nav aria-label="Track sections" className="flex flex-wrap gap-2">
        {SECTIONS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            aria-pressed={section === id}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${
              section === id
                ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                : 'border-slate-300 bg-white text-slate-900 hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
            {id === 'alerts' && openAlerts.length > 0 && (
              <span className="rounded-full bg-white/90 px-1.5 text-xs font-bold text-slate-900">{openAlerts.length}</span>
            )}
          </button>
        ))}
      </nav>

      {section === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { t: 'Location', v: tracking ? (fix ? 'Tracking on' : 'Waiting for a fix') : 'Tracking off' },
              { t: 'Safe zones', v: `${store.zones.length} saved` },
              { t: 'Open alerts', v: String(openAlerts.length) },
              { t: 'Battery', v: battery },
              { t: 'Connection', v: online ? 'Online' : 'Offline' },
              { t: 'PIN lock', v: hasPin ? 'On' : 'Off' },
            ].map((x) => (
              <div key={x.t} className={card}>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{x.t}</p>
                <p className="mt-1 font-display text-xl font-bold text-slate-900">{x.v}</p>
              </div>
            ))}
          </div>
          <div className={card}>
            <h3 className="font-display text-lg font-bold text-slate-900">Recent alerts</h3>
            {store.alerts.length === 0 ? (
              <p className="mt-2 text-sm text-slate-600">No alerts yet.</p>
            ) : (
              <ul className="mt-2 space-y-2 text-sm text-slate-700">
                {store.alerts.slice(0, 3).map((a) => (
                  <li key={a.id}>
                    <span className="font-semibold">{fmtTime(a.at)}:</span> {a.text}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {section === 'location' && (
        <div className={`${card} space-y-4`}>
          <h3 className="font-display text-xl font-bold text-slate-900">Browser location</h3>
          <p className="text-sm leading-relaxed text-slate-600">
            Uses your browser&apos;s standard location feature, only after you press Start and allow it. It updates while this page stays open and is not sent to any server.
          </p>
          <div className="flex flex-wrap gap-3">
            {!tracking ? (
              <button type="button" onClick={startTracking} className={btn}>
                <LocateFixed className="h-4 w-4" aria-hidden="true" /> Start tracking
              </button>
            ) : (
              <button type="button" onClick={stopTracking} className={btnLight}>
                Stop tracking
              </button>
            )}
          </div>
          {geoError && (
            <p role="alert" className="text-sm font-medium text-red-700">
              {geoError}
            </p>
          )}
          {fix && (
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-500">Latitude, longitude</dt><dd className="font-mono font-semibold text-slate-900">{fix.lat.toFixed(5)}, {fix.lng.toFixed(5)}</dd></div>
              <div><dt className="text-slate-500">Accuracy</dt><dd className="font-semibold text-slate-900">about {Math.round(fix.accuracy)} m</dd></div>
              <div><dt className="text-slate-500">Speed</dt><dd className="font-semibold text-slate-900">{fix.speed === null || Number.isNaN(fix.speed) ? 'Not reported' : `${(fix.speed * 3.6).toFixed(1)} km/h`}</dd></div>
              <div><dt className="text-slate-500">Battery</dt><dd className="font-semibold text-slate-900">{battery}</dd></div>
              <div><dt className="text-slate-500">Last update</dt><dd className="font-semibold text-slate-900">{fmtTime(fix.at)}</dd></div>
              <div>
                <dt className="text-slate-500">Map</dt>
                <dd>
                  <a className="font-semibold text-[#1D4ED8] hover:underline" href={`https://www.google.com/maps?q=${fix.lat.toFixed(6)},${fix.lng.toFixed(6)}`} target="_blank" rel="noopener noreferrer">
                    Open in Google Maps
                  </a>
                </dd>
              </div>
            </dl>
          )}
          {fix && (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Map view">
                {([
                  ['m', 'Standard map'],
                  ['k', 'Satellite'],
                  ['h', 'Hybrid'],
                ] as Array<['m' | 'k' | 'h', string]>).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={mapType === k}
                    onClick={() => setMapType(k)}
                    className={`inline-flex min-h-[44px] items-center rounded-full border px-4 text-sm font-semibold ${
                      mapType === k ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white' : 'border-slate-300 bg-white text-slate-900 hover:border-[#1D4ED8]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <iframe
                title="Your location on Google Maps"
                src={`https://maps.google.com/maps?q=${fix.lat.toFixed(4)},${fix.lng.toFixed(4)}&z=17&t=${mapType}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-72 w-full rounded-xl border border-slate-200 sm:h-96"
              />
              <p className="text-xs text-slate-500">
                The map is loaded from Google Maps, so Google receives your position to draw it. Your Track data itself stays in this browser. Map imagery and views may vary by area.
              </p>
            </div>
          )}
        </div>
      )}

      {section === 'zones' && (
        <div className={`${card} space-y-4`}>
          <h3 className="font-display text-xl font-bold text-slate-900">Safe zones</h3>
          <p className="text-sm leading-relaxed text-slate-600">
            Stand where you want the zone to be (home, office), start tracking, then save it. Track adds an alert when you enter or leave while this page is open.
          </p>
          <div className="grid gap-3 sm:grid-cols-[1fr_140px_auto]">
            <div>
              <label htmlFor="zone-name" className="mb-1 block text-xs font-semibold text-slate-700">Zone name</label>
              <input id="zone-name" className={input} value={zoneName} onChange={(e) => setZoneName(e.target.value)} placeholder="Home" />
            </div>
            <div>
              <label htmlFor="zone-radius" className="mb-1 block text-xs font-semibold text-slate-700">Radius (m)</label>
              <input id="zone-radius" className={input} inputMode="numeric" value={zoneRadius} onChange={(e) => setZoneRadius(e.target.value.replace(/\D/g, ''))} />
            </div>
            <div className="flex items-end">
              <button type="button" onClick={addZone} disabled={!fix || !zoneName.trim()} className={btn}>
                Save at my location
              </button>
            </div>
          </div>
          {!fix && <p className="text-sm text-slate-600">Start tracking in the Location section first, so Track knows where you are.</p>}
          {store.zones.length > 0 && (
            <ul className="divide-y divide-slate-200 text-sm">
              {store.zones.map((z) => (
                <li key={z.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <span>
                    <span className="font-semibold text-slate-900">{z.name}</span>{' '}
                    <span className="text-slate-600">· {z.radius} m · {z.inside === null ? 'not checked yet' : z.inside ? 'you are inside' : 'you are outside'}</span>
                  </span>
                  <button type="button" onClick={() => persist({ ...store, zones: store.zones.filter((q) => q.id !== z.id) })} className={btnLight}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {section === 'sos' && (
        <div className={`${card} space-y-4`}>
          <h3 className="font-display text-xl font-bold text-slate-900">Emergency help</h3>
          <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-relaxed text-red-900">
            This does not call or alert anyone by itself. In danger, call your local emergency number first.
          </p>
          <div>
            <label htmlFor="sos-number" className="mb-1 block text-xs font-semibold text-slate-700">Your emergency number (saved on this device)</label>
            <input
              id="sos-number"
              className={`${input} max-w-xs`}
              inputMode="tel"
              value={store.settings.emergencyNumber}
              onChange={(e) => persist({ ...store, settings: { ...store.settings, emergencyNumber: e.target.value.replace(/[^\d+*#]/g, '') } })}
              placeholder="Type your local number"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            {store.settings.emergencyNumber ? (
              <a className={btn} href={`tel:${store.settings.emergencyNumber}`}>
                <Phone className="h-4 w-4" aria-hidden="true" /> Call {store.settings.emergencyNumber}
              </a>
            ) : (
              <span className="text-sm text-slate-600">Add your number to get a one-tap call button.</span>
            )}
            <button type="button" onClick={() => void prepareSos()} className={btnLight}>
              <Siren className="h-4 w-4" aria-hidden="true" /> Prepare a help message with my location
            </button>
          </div>
          {sosMsg && (
            <div className="space-y-2">
              <label htmlFor="sos-msg" className="block text-xs font-semibold text-slate-700">Message to send yourself, a friend or family</label>
              <textarea id="sos-msg" readOnly value={sosMsg} rows={3} className={`${input} py-2`} />
              <a className={btnLight} href={`sms:?&body=${encodeURIComponent(sosMsg)}`}>
                Open in messages
              </a>
            </div>
          )}
        </div>
      )}

      {section === 'calls' && (
        <div className={`${card} space-y-4`}>
          <h3 className="font-display text-xl font-bold text-slate-900">Call log (entered by you)</h3>
          <p className="text-sm leading-relaxed text-slate-600">
            Websites cannot read your phone&apos;s call history. Add calls you want to keep track of, such as suspicious numbers, and Track will count them and point out simple patterns.
          </p>
          <div className="grid gap-3 sm:grid-cols-[1fr_150px_110px_auto]">
            <div>
              <label htmlFor="call-who" className="mb-1 block text-xs font-semibold text-slate-700">Number or name</label>
              <input id="call-who" className={input} value={callWho} onChange={(e) => setCallWho(e.target.value)} />
            </div>
            <div>
              <label htmlFor="call-kind" className="mb-1 block text-xs font-semibold text-slate-700">Type</label>
              <select id="call-kind" className={input} value={callKind} onChange={(e) => setCallKind(e.target.value as CallKind)}>
                <option value="incoming">Incoming</option>
                <option value="outgoing">Outgoing</option>
                <option value="missed">Missed</option>
              </select>
            </div>
            <div>
              <label htmlFor="call-min" className="mb-1 block text-xs font-semibold text-slate-700">Minutes</label>
              <input id="call-min" className={input} inputMode="numeric" value={callMinutes} onChange={(e) => setCallMinutes(e.target.value.replace(/\D/g, ''))} />
            </div>
            <div className="flex items-end">
              <button type="button" onClick={addCall} disabled={!callWho.trim()} className={btn}>Add</button>
            </div>
          </div>
          <p className="text-sm text-slate-700">
            {store.calls.length} entries · {callStats.incoming} incoming · {callStats.outgoing} outgoing · {callStats.missed} missed · {callStats.total} minutes in total
          </p>
          {callStats.repeated.length > 0 && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              Pattern: 3 or more missed calls from {callStats.repeated.map(([w]) => w).join(', ')}. If you do not know the number, do not call back, and check it with the Scam scanner or the official source.
            </p>
          )}
          {store.calls.length > 0 && (
            <ul className="divide-y divide-slate-200 text-sm">
              {store.calls.slice(0, 20).map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span><span className="font-semibold text-slate-900">{c.who}</span> · {c.kind} · {c.minutes} min · {fmtTime(c.at)}</span>
                  <button type="button" onClick={() => persist({ ...store, calls: store.calls.filter((q) => q.id !== c.id) })} className="min-h-[44px] px-2 text-sm font-semibold text-[#1D4ED8] hover:underline">
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {section === 'scan' && (
        <div className="space-y-3">
          <p className="text-sm leading-relaxed text-slate-600">
            Paste a suspicious text or message. The scanner checks it against common scam and phishing patterns. It is a keyword check, not proof either way.
          </p>
          <ScamMessageScanner />
        </div>
      )}

      {section === 'alerts' && (
        <div className={`${card} space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-xl font-bold text-slate-900">Alert center</h3>
            <button type="button" onClick={() => persist({ ...store, alerts: store.alerts.filter((a) => !a.resolved) })} className={btnLight}>
              Clear resolved
            </button>
          </div>
          {store.alerts.length === 0 ? (
            <p className="text-sm text-slate-600">No alerts yet. Zone changes and emergency messages you prepare appear here.</p>
          ) : (
            <ul className="divide-y divide-slate-200 text-sm">
              {store.alerts.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <span className={a.resolved ? 'text-slate-500' : 'text-slate-900'}>
                    <span
                      className={`mr-2 rounded-full px-2 py-0.5 text-xs font-bold uppercase ${
                        a.severity === 'critical' ? 'bg-red-100 text-red-800' : a.severity === 'warning' ? 'bg-amber-100 text-amber-900' : 'bg-blue-100 text-blue-900'
                      }`}
                    >
                      {a.severity}
                    </span>
                    {a.text} <span className="text-slate-500">· {fmtTime(a.at)}</span>
                  </span>
                  {!a.resolved && (
                    <button type="button" onClick={() => persist({ ...store, alerts: store.alerts.map((q) => (q.id === a.id ? { ...q, resolved: true } : q)) })} className={btnLight}>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Mark resolved
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {section === 'lock' && (
        <div className={`${card} space-y-4`}>
          <h3 className="font-display text-xl font-bold text-slate-900">PIN lock</h3>
          <p className="text-sm leading-relaxed text-slate-600">
            A 4-digit PIN hides this dashboard when you reopen it. It is a convenience lock for casual snooping, not encryption: someone with full access to this browser could still reach the stored data.
          </p>
          {!hasPin ? (
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label htmlFor="new-pin" className="mb-1 block text-xs font-semibold text-slate-700">Choose a 4-digit PIN</label>
                <input id="new-pin" type="password" inputMode="numeric" maxLength={4} autoComplete="new-password" className={`${input} w-40`} value={newPin} onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))} />
              </div>
              <button type="button" onClick={() => void setPin()} className={btn}>
                <Lock className="h-4 w-4" aria-hidden="true" /> Turn on lock
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setUnlocked(false)} className={btn}>
                <Lock className="h-4 w-4" aria-hidden="true" /> Lock now
              </button>
              <button type="button" onClick={() => persist({ ...store, settings: { ...store.settings, pinHash: '', pinSalt: '' } })} className={btnLight}>
                Turn off lock
              </button>
            </div>
          )}
          {pinError && (
            <p role="alert" className="text-sm font-medium text-red-700">
              {pinError}
            </p>
          )}
          <div className="border-t border-slate-200 pt-4">
            <button type="button" onClick={resetAll} className={btnLight}>
              Erase all Track data on this device
            </button>
          </div>
        </div>
      )}

      <p className="flex items-start gap-2 text-sm leading-relaxed text-slate-600">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
        Privacy: all logs, location data, safe zones and settings are stored only in your browser&apos;s local storage on this device. PlanetAI Hub does not receive them. Clearing your browser data erases them.
      </p>
    </section>
  );
};
