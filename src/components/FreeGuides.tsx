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
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <BrandLogo className="h-8 w-8 shrink-0" /> Get the weekly AI email
        </h3>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
          One short email a week: a plain-English AI lesson, a safety tip and a few remote job ideas. Free, and you can unsubscribe at any time. Delivered by beehiiv.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <a
            href={`${NEWSLETTER}/subscribe`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
          >
            <Mail className="h-4 w-4" aria-hidden="true" /> Subscribe free
          </a>
          <a href={NEWSLETTER} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#1D4ED8] hover:underline">
            Read past issues
          </a>
        </div>
      </div>
    </section>
  );
}
