import { Download, Mail } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const NEWSLETTER = 'https://planetaihub-newsletter.beehiiv.com';

const GUIDES = [
  {
    title: '30 Safe AI Prompts',
    text: 'Copy-and-fill prompts for learning, writing, work and daily life, plus a "what not to share" checklist.',
    href: '/downloads/30-safe-ai-prompts.pdf',
  },
  {
    title: 'AI for Teachers and Parents',
    text: 'Prompts, safe habits, a printable family agreement and warning signs to act on.',
    href: '/downloads/ai-for-teachers-and-parents.pdf',
  },
];

export function FreeGuides() {
  return (
    <section aria-labelledby="free-guides-title" className="no-print space-y-5">
      <div>
        <h2 id="free-guides-title" className="font-display text-2xl font-bold text-slate-900">Free guides and weekly newsletter</h2>
        <p className="mt-1 text-sm text-slate-600">
          Download the guides now with no sign-up. The newsletter sends one short "AI in plain words" email a week.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {GUIDES.map((g) => (
          <a
            key={g.href}
            href={g.href}
            download
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-[#1D4ED8]/40"
          >
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#1D4ED8]">
              <Download className="h-4 w-4" aria-hidden="true" /> Free PDF
            </span>
            <h3 className="mt-2 text-lg font-bold text-slate-900 group-hover:text-[#1D4ED8]">{g.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{g.text}</p>
          </a>
        ))}
      </div>
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1E3A8A] via-[#1D4ED8] to-[#2563EB] p-6 text-white shadow-lg sm:p-10">
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4 sm:gap-5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white p-2 shadow-md sm:h-16 sm:w-16">
              <BrandLogo className="h-full w-full" />
            </span>
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-100">PlanetAI Hub newsletter</p>
              <h3 className="mt-1 font-display text-2xl font-bold leading-tight sm:text-3xl">Get the weekly AI email</h3>
              <p className="mt-2 text-sm leading-relaxed text-blue-50 sm:text-base">
                One short email a week: a plain-English AI lesson, a safety tip and a few remote job ideas. Free, and you can unsubscribe at any time. Delivered by beehiiv.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-3 sm:flex-row sm:items-center md:flex-col md:items-end">
            <a
              href={`${NEWSLETTER}/subscribe`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white px-6 py-2 text-base font-bold text-[#1D4ED8] shadow-md hover:bg-blue-50"
            >
              <Mail className="h-5 w-5" aria-hidden="true" /> Subscribe free
            </a>
            <a href={NEWSLETTER} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-white underline decoration-white/60 underline-offset-4 hover:decoration-white">
              Read past issues
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
