import React, { useEffect, useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';
import { PH_FAQ, PH_INTRO, PH_SECTIONS } from '../../data/philippines';
import { HomeNewsletter } from '../HomeToolsNews';
import { REFERRAL_URLS } from '../../utils/referralLinks';
import { AdBanner } from '../AdBanner';
import { PhilippinesJobs } from '../PhilippinesJobs';
import { PhilippinesFilipino } from '../PhilippinesFilipino';
import { PhilippinesEmployers } from '../PhilippinesEmployers';
import { BpoKit } from '../BpoKit';
import { PhilippinesEarn } from '../PhilippinesEarn';
import { PhilippinesVideos } from '../PhilippinesVideos';

interface PhilippinesTabProps {
  onOpenPhRoles?: () => void;
  onOpenScamShield?: () => void;
  onOpenRemoteWork?: () => void;
  onOpenFinance?: () => void;
}

export const PhilippinesTab: React.FC<PhilippinesTabProps> = ({
  onOpenPhRoles,
  onOpenScamShield,
  onOpenRemoteWork,
  onOpenFinance,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(t);
  }, []);

  const clock = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Manila',
        hour: 'numeric',
        minute: '2-digit',
        weekday: 'short',
      }).format(now);
    } catch {
      return '';
    }
  }, [now]);

  const peso = useMemo(() => {
    const a = parseFloat(amount);
    const r = parseFloat(rate);
    if (!(a > 0) || !(r > 0)) return null;
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(a * r);
  }, [amount, rate]);

  return (
    <section aria-labelledby="ph-heading" className="w-full max-w-full space-y-12 overflow-x-hidden pb-12">
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-blue-50/60 p-6 shadow-sm sm:p-10">
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> Philippine time now: {clock}
          </span>
          <h1 id="ph-heading" className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Philippines Remote Work Guide
          </h1>
          <p className="text-base leading-relaxed text-slate-600">{PH_INTRO}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenPhRoles}
              className="min-h-[44px] rounded-full bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
            >
              See Philippines-friendly roles
            </button>
            <button
              type="button"
              onClick={onOpenScamShield}
              className="min-h-[44px] rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Check an offer with Scam Shield
            </button>
          </div>
          <nav aria-label="On this page" className="flex flex-wrap gap-x-4 gap-y-1 pt-2 text-sm">
            <a href="#ph-videos" className="font-semibold text-[#1D4ED8] hover:underline">Video lessons</a>
            <a href="#ph-bpo-kit" className="font-semibold text-[#1D4ED8] hover:underline">BPO career kit</a>
            <a href="#ph-jobs" className="font-semibold text-[#1D4ED8] hover:underline">Jobs in the Philippines</a>
            <a href="#ph-earn" className="font-semibold text-[#1D4ED8] hover:underline">Live earning</a>
            <a href="#ph-employers" className="font-semibold text-[#1D4ED8] hover:underline">Companies hiring</a>
            {PH_SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="font-semibold text-[#1D4ED8] hover:underline">
                {s.heading}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <PhilippinesFilipino />

      <PhilippinesVideos />

      <BpoKit />

      <PhilippinesJobs />

      <PhilippinesEmployers />

      <PhilippinesEarn />

      {PH_SECTIONS.map((s, idx) => (
        <React.Fragment key={s.id}>
          <div id={s.id} className="scroll-mt-24 space-y-4">
            <div className="max-w-3xl space-y-1">
              <h2 className="font-display text-2xl font-bold text-slate-900">{s.heading}</h2>
              <p className="text-sm leading-relaxed text-slate-600">{s.intro}</p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {s.items.map((it) => (
                <article key={it.title} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900">{it.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{it.text}</p>
                </article>
              ))}
            </div>
            {s.id === 'getting-paid' && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
                <h3 className="text-sm font-bold text-slate-900">International and local money apps</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  These are referral links: we may receive a reward if you sign up, at no cost to you. Any offers are what each provider advertises. Terms and conditions apply and offers can end, so read the current terms in the app. Check that the app supports the kind of incoming payment you need before you rely on it for work income.
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                      <img src="/images/wise-logo.png" alt="Wise logo" width="48" height="48" loading="lazy" className="h-12 w-auto rounded-lg" />
                      <h4 className="text-sm font-bold text-slate-900">Wise (international)</h4>
                    </div>
                    <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600">
                      An international money service many freelancers use to receive foreign currency and convert it. Fees, supported currencies, verification and any invite reward are set by Wise, so read the current terms on their site.
                    </p>
                    <a
                      href={REFERRAL_URLS.wise}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1D4ED8] px-4 text-sm font-semibold text-white hover:bg-[#1E40AF]"
                    >
                      Open Wise (referral link)
                    </a>
                  </article>
                  <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                      <img src="/images/one-logo.png" alt="One logo" width="48" height="48" loading="lazy" className="h-12 w-12 rounded-xl" />
                      <h4 className="text-sm font-bold text-slate-900">One (local)</h4>
                    </div>
                    <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600">
                      A money app for everyday spending. New-user offers change, so check the current offer in the app. Referral code: V98HAR.
                    </p>
                    <a
                      href={REFERRAL_URLS.one}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1D4ED8] px-4 text-sm font-semibold text-white hover:bg-[#1E40AF]"
                    >
                      Join One (referral link)
                    </a>
                  </article>
                  <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-3">
                      <img src="/images/maribank-logo.png" alt="MariBank logo" width="48" height="48" loading="lazy" className="h-12 w-12 rounded-xl" />
                      <h4 className="text-sm font-bold text-slate-900">MariBank (local)</h4>
                    </div>
                    <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600">
                      A digital bank app. Sign-up rewards change and have conditions, so check the current offer and T&amp;Cs in the app. Referral code: VA816738.
                    </p>
                    <a
                      href={REFERRAL_URLS.maribank}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1D4ED8] px-4 text-sm font-semibold text-white hover:bg-[#1E40AF]"
                    >
                      Open MariBank (referral link)
                    </a>
                  </article>
                </div>
              </div>
            )}
            {s.id === 'getting-paid' && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-sm font-bold text-slate-900">Quick peso check</h3>
                <p className="mt-1 text-xs text-slate-600">
                  Enter an amount in US dollars and today&apos;s rate from your bank or payment service. We do not supply a rate, because it changes every day.
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <label className="space-y-1 text-xs font-medium text-slate-700">
                    Amount (USD)
                    <input
                      inputMode="decimal"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="e.g. 100"
                      className="input-obsidian h-11 w-full px-3 text-sm"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium text-slate-700">
                    Rate (PHP per 1 USD)
                    <input
                      inputMode="decimal"
                      value={rate}
                      onChange={(e) => setRate(e.target.value)}
                      placeholder="enter today's rate"
                      className="input-obsidian h-11 w-full px-3 text-sm"
                    />
                  </label>
                  <div className="flex items-end">
                    <p className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900" aria-live="polite">
                      {peso ?? 'Result appears here'}
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Fees and the rate your provider uses can lower what you actually receive.{' '}
                  <button type="button" onClick={onOpenFinance} className="font-semibold text-[#1D4ED8] underline">
                    More money tools
                  </button>
                </p>
              </div>
            )}
            {s.id === 'time-zones' && (
              <p className="text-sm">
                <button type="button" onClick={onOpenRemoteWork} className="font-semibold text-[#1D4ED8] underline">
                  Open the time zone overlap planner
                </button>
              </p>
            )}
          </div>
          {idx === 1 && <AdBanner />}
        </React.Fragment>
      ))}

      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">Common questions</h2>
        <dl className="max-w-3xl space-y-4">
          {PH_FAQ.map((f) => (
            <div key={f.q}>
              <dt className="text-sm font-bold text-slate-900">{f.q}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-slate-600">{f.a}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-slate-500">
          This guide is general information, not legal, tax or financial advice. Some links elsewhere on PlanetAI Hub are referral links, and we say so where they appear.
        </p>
      </div>

      <div className="-mx-4 sm:-mx-6">
        <HomeNewsletter />
      </div>
    </section>
  );
};
