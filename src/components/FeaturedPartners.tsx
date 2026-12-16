import { ExternalLink } from 'lucide-react';
import { REFERRAL_URLS } from '../utils/referralLinks';

interface FeaturedPartnersProps {
  onSeeAll?: () => void;
}

export const PARTNERS = [
  {
    name: 'Loggy3',
    image: '/images/loggy3-card.jpg',
    blurb: 'A desktop app that records your screen while you use your computer normally. Windows and macOS.',
    note: 'Referral code: 794MC8',
    url: 'https://loggy3.com',
    cta: 'Visit Loggy3',
    position: 'object-top',
  },
  {
    name: 'GlooTrain',
    image: '/images/glootrain-card.jpg',
    blurb: 'A paid research study using eye-tracking and computer-use sessions. A Mac and an iPhone are required.',
    note: 'Check the site for current pay and requirements',
    url: REFERRAL_URLS.glootrain,
    cta: 'Visit GlooTrain',
    position: 'object-top',
  },
  {
    name: 'Crowtado',
    image: '/images/crowtado-card.jpg',
    blurb: 'Record everyday tasks and conversations on your phone. Each task shows its requirements and pay before you start.',
    note: 'Crowtado states it never charges contributors a fee',
    url: REFERRAL_URLS.crowtado,
    cta: 'Visit Crowtado',
    position: 'object-center',
  },
];

export function FeaturedPartners({ onSeeAll }: FeaturedPartnersProps) {
  return (
    <section aria-labelledby="featured-partners-title" className="no-print bg-white py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="featured-partners-title" className="text-xl font-bold text-slate-900 sm:text-2xl">
              Featured platforms
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Remote platforms we list. Always read each platform&apos;s own terms and current pay before you join.
            </p>
          </div>
          {onSeeAll && (
            <button
              type="button"
              onClick={onSeeAll}
              className="text-sm font-semibold text-[#1D4ED8] hover:underline"
            >
              See all platforms
            </button>
          )}
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PARTNERS.map((p) => (
            <article key={p.name} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <img src={p.image} alt={`${p.name} preview`} loading="lazy" className={`h-48 w-full object-cover ${p.position}`} />
              <div className="p-5">
                <h3 className="text-lg font-bold text-slate-900">{p.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{p.blurb}</p>
                <p className="mt-2 text-xs font-medium text-slate-500">{p.note}</p>
                <a
                  href={p.url}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
                >
                  {p.cta} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Referral links: we may earn a reward if you sign up. It costs you nothing and we do not promise earnings.
        </p>
      </div>
    </section>
  );
}
