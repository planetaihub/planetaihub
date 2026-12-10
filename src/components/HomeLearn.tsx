import { ArrowRight, BookOpen, FileText, GraduationCap } from 'lucide-react';
import { AI_EDU_BYLINE, AI_EDU_UPDATED, AI_LESSONS, lessonPath } from '../data/aiEducation';
import { CHEAT_BASE, GLOSSARY_BASE, GLOSSARY_PAGES, refPath } from '../data/aiReference';

const go = (e: React.MouseEvent, path: string) => {
  e.preventDefault();
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
};

const FEATURED = ['what-is-ai', 'good-prompts', 'stay-safe'];

export function HomeLearn() {
  const lessons = FEATURED.map((id) => AI_LESSONS.find((l) => l.id === id)).filter(Boolean) as typeof AI_LESSONS;
  const dayIndex = Math.floor(Date.now() / 86_400_000);
  const word = GLOSSARY_PAGES[dayIndex % GLOSSARY_PAGES.length];

  return (
    <section aria-labelledby="home-learn-title" className="no-print bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="home-learn-title" className="flex items-center gap-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              <GraduationCap className="h-6 w-6 text-[#1D4ED8]" aria-hidden="true" /> Learn AI in plain English
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Free lessons for people who are not technical. {AI_EDU_BYLINE}. Updated {AI_EDU_UPDATED}.
            </p>
          </div>
          <a
            href="/ai-education"
            onClick={(e) => go(e, '/ai-education')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#1D4ED8] hover:underline"
          >
            All lessons <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {lessons.map((l) => (
            <a
              key={l.id}
              href={lessonPath(l.id)}
              onClick={(e) => go(e, lessonPath(l.id))}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#1D4ED8]/40"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-[#1D4ED8]">{l.level} · {l.minutes} min read</span>
              <h3 className="mt-2 text-lg font-bold text-slate-900 group-hover:text-[#1D4ED8]">{l.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{l.summary}</p>
            </a>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <a
            href={refPath(word)}
            onClick={(e) => go(e, refPath(word))}
            className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5 hover:border-[#1D4ED8]/40"
          >
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#1D4ED8]">
              <BookOpen className="h-4 w-4" aria-hidden="true" /> AI word of the day
            </span>
            <h3 className="mt-2 text-lg font-bold text-slate-900">{word.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{word.short}</p>
          </a>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#1D4ED8]">
              <FileText className="h-4 w-4" aria-hidden="true" /> Free printable guides
            </span>
            <p className="mt-2 text-sm text-slate-600">
              Prompts to try, what never to share with a chatbot, and how to spot fake content.
            </p>
            <p className="mt-3 text-sm font-semibold">
              <a href={CHEAT_BASE} onClick={(e) => go(e, CHEAT_BASE)} className="mr-5 text-[#1D4ED8] hover:underline">Cheat sheets →</a>
              <a href={GLOSSARY_BASE} onClick={(e) => go(e, GLOSSARY_BASE)} className="text-[#1D4ED8] hover:underline">AI glossary →</a>
            </p>
            <p className="mt-2 text-sm font-semibold">
              <a href="/downloads/30-safe-ai-prompts.pdf" download className="mr-5 text-[#1D4ED8] hover:underline">Free: 30 Safe AI Prompts (PDF)</a>
              <a href="/downloads/ai-for-teachers-and-parents.pdf" download className="text-[#1D4ED8] hover:underline">Free: AI for Teachers and Parents (PDF)</a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
