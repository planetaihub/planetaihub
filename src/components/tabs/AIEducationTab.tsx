import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, ChevronDown, Clock, ExternalLink, GraduationCap, History, XCircle } from 'lucide-react';
import {
  AI_EDU_BYLINE,
  AI_EDU_UPDATED,
  AI_GLOSSARY,
  AI_LESSONS,
  AI_MODELS,
  AI_QUIZ,
  AI_CHANNELS,
  AI_VIDEOS,
  AI_TIMELINE,
  findLesson,
  lessonIdFromPath,
  lessonPath,
  lessonSeo,
} from '../../data/aiEducation';
import { AdBanner } from '../AdBanner';
import { setPageMeta } from '../../utils/runtimeMeta';
import { SUITE_SEO_DATA } from '../../data/seo';
import { CHEAT_BASE, GLOSSARY_BASE, refRouteFromPath } from '../../data/aiReference';
import { AIReferenceView } from './AIReferenceView';
import { FreeGuides } from '../FreeGuides';

interface AIEducationTabProps {
  onOpenAssistants?: () => void;
  onOpenJobs?: () => void;
  onOpenWealthCalculator?: () => void;
}

const LEVEL_STYLE: Record<string, string> = {
  'Start here': 'border-emerald-200 bg-emerald-50 text-emerald-800',
  'Go deeper': 'border-blue-200 bg-blue-50 text-blue-800',
  'Stay safe': 'border-amber-200 bg-amber-50 text-amber-800',
  'Use it': 'border-violet-200 bg-violet-50 text-violet-800',
};

export const AIEducationTab: React.FC<AIEducationTabProps> = ({ onOpenAssistants, onOpenJobs, onOpenWealthCalculator }) => {
  const [ref, setRef] = useState(() => (typeof window !== 'undefined' ? refRouteFromPath(window.location.pathname) : null));
  const [openId, setOpenId] = useState<string | null>(() =>
    typeof window !== 'undefined' ? lessonIdFromPath(window.location.pathname) ?? AI_LESSONS[0].id : AI_LESSONS[0].id
  );

  // Each lesson has its own address, title and description
  const selectLesson = (id: string | null) => {
    setOpenId(id);
    const lesson = findLesson(id);
    const path = lesson ? lessonPath(lesson.id) : '/ai-education';
    if (window.location.pathname !== path) window.history.pushState(null, '', path);
    if (lesson) setPageMeta({ ...lessonSeo(lesson), path });
    else setPageMeta({ ...SUITE_SEO_DATA['ai-education'], path });
  };

  useEffect(() => {
    // Direct visit to a lesson address: scroll to it and set its page details
    const id = lessonIdFromPath(window.location.pathname);
    const lesson = findLesson(id);
    if (lesson) {
      setPageMeta({ ...lessonSeo(lesson), path: lessonPath(lesson.id) });
      window.setTimeout(() => document.getElementById(`lesson-${lesson.id}`)?.scrollIntoView({ block: 'start' }), 300);
    }
    const onPop = () => {
      setRef(refRouteFromPath(window.location.pathname));
      const popId = lessonIdFromPath(window.location.pathname);
      if (window.location.pathname.startsWith('/ai-education')) setOpenId(popId ?? null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [showAllVideos, setShowAllVideos] = useState(false);
  const shownVideos = showAllVideos ? AI_VIDEOS : AI_VIDEOS.slice(0, 4);
  const [filter, setFilter] = useState<string>('All');
  const visibleLessons = filter === 'All' ? AI_LESSONS : AI_LESSONS.filter((l) => l.level === filter);
  const answered = Object.keys(picked).length;
  const score = AI_QUIZ.reduce((n, q, i) => (picked[i] === q.answer ? n + 1 : n), 0);

  if (ref) {
    return (
      <AIReferenceView
        initial={ref}
        onClose={() => {
          window.history.pushState(null, '', '/ai-education');
          setPageMeta({ ...SUITE_SEO_DATA['ai-education'], path: '/ai-education' });
          setRef(null);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  return (
    <section aria-labelledby="ai-edu-heading" className="w-full max-w-full space-y-12 overflow-x-hidden pb-12">
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-blue-50/80 p-6 shadow-sm sm:p-10">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
            <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>AI Education</span>
          </div>
          <h1 id="ai-edu-heading" className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Understand AI, no tech background needed
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Short, plain-language lessons on what AI is, how it started, which assistants exist, and how to use them
            well and safely. Free to read, no sign-up.
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
            <a href="#ai-lessons" className="rounded-full bg-[#1D4ED8] px-4 py-2 text-white hover:bg-[#1E40AF]">Start learning</a>
            <a href="#ai-timeline" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50">How AI started</a>
            <a href="#ai-models" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50">Meet the assistants</a>
          </div>
        </div>
      </div>

      <div id="ai-videos" className="scroll-mt-24 space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">Watch: AI in under 30 seconds</h2>
        <p className="max-w-3xl text-sm text-slate-600">Short captioned videos. They play without sound.</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shownVideos.map((v) => (
            <article key={v.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <video
                controls
                playsInline
                preload="none"
                poster={v.poster}
                className="aspect-[9/16] w-full bg-slate-900 object-contain"
                aria-label={v.title}
              >
                <source src={v.file} type="video/mp4" />
              </video>
              <div className="space-y-1 p-4">
                <h3 className="font-display text-base font-bold text-slate-900">{v.title}</h3>
                <p className="text-xs text-slate-500">{v.seconds} seconds</p>
                <p className="text-sm text-slate-600">{v.summary}</p>
              </div>
            </article>
 ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {AI_VIDEOS.length > 4 && (
            <button type="button" onClick={() => setShowAllVideos((v) => !v)} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              {showAllVideos ? 'Show fewer videos' : `Show all ${AI_VIDEOS.length} videos`}
            </button>
          )}
          <span className="text-slate-500">Follow for new ones:</span>
          <a href={AI_CHANNELS.youtube} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#1D4ED8] hover:underline">YouTube</a>
          <a href={AI_CHANNELS.tiktok} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#1D4ED8] hover:underline">TikTok</a>
        </div>
      </div>

      <div id="ai-lessons" className="scroll-mt-24 space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">Lessons</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter lessons">
          {['All', 'Start here', 'Go deeper', 'Use it', 'Stay safe'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filter === f ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="space-y-3">
          {visibleLessons.map((l) => {
            const open = openId === l.id;
            return (
              <article key={l.id} id={`lesson-${l.id}`} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white shadow-xs">
                <button
                  type="button"
                  onClick={() => selectLesson(open ? null : l.id)}
                  aria-expanded={open}
                  className="flex w-full items-start justify-between gap-4 p-5 text-left"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                      <span className="text-slate-400">Lesson {AI_LESSONS.indexOf(l) + 1}</span>
                      <span className={`rounded-full border px-2.5 py-0.5 ${LEVEL_STYLE[l.level]}`}>{l.level}</span>
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {l.minutes} min read
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900">{l.title}</h3>
                    <p className="text-sm text-slate-600">{l.summary}</p>
                  </div>
                  <ChevronDown className={`mt-1 h-5 w-5 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                {open && (
                  <div className="space-y-4 border-t border-slate-100 px-5 pb-5 pt-4">
                    {l.paragraphs.map((p) => (
                      <p key={p.slice(0, 24)} className="text-sm leading-relaxed text-slate-700">{p}</p>
                    ))}
                    {l.youtubeId && (
                      <div className="mx-auto aspect-[9/16] max-h-[520px] overflow-hidden rounded-xl bg-black">
                        <iframe
                          title={`${l.title} (video)`}
                          src={`https://www.youtube-nocookie.com/embed/${l.youtubeId}?rel=0&playsinline=1`}
                          loading="lazy"
                          allow="accelerometer; encrypted-media; picture-in-picture"
                          allowFullScreen
                          className="h-full w-full"
                        />
                      </div>
                    )}
                    <p className="text-xs text-slate-500">{AI_EDU_BYLINE} · Updated {AI_EDU_UPDATED}</p>
                    <p className="text-xs text-slate-500">
                      Link to this lesson:{' '}
                      <a href={lessonPath(l.id)} onClick={(e) => e.preventDefault()} className="font-semibold text-[#1D4ED8] hover:underline">
                        planetaihub.com{lessonPath(l.id)}
                      </a>
                    </p>
                    <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">Key takeaways</p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                        {l.takeaways.map((t) => <li key={t}>{t}</li>)}
                      </ul>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      <nav aria-labelledby="lesson-index-heading" className="space-y-3">
        <h2 id="lesson-index-heading" className="font-display text-xl font-bold text-slate-900">All lessons</h2>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {AI_LESSONS.map((l) => (
            <li key={l.id}>
              <a
                href={lessonPath(l.id)}
                onClick={(e) => {
                  e.preventDefault();
                  selectLesson(l.id);
                  setFilter('All');
                  window.setTimeout(() => document.getElementById(`lesson-${l.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
                }}
                className="block rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-blue-300 hover:text-[#1D4ED8]"
              >
                {l.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <AdBanner />

      <section id="ai-wealth" aria-labelledby="ai-wealth-title" className="scroll-mt-24 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Short lesson · Money</p>
        <h2 id="ai-wealth-title" className="mt-1 font-display text-2xl font-bold text-slate-900">
          How AI &amp; Remote Workers Build Wealth (Interactive Math)
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-700">
          AI tools and remote work can open new ways to earn, but what you keep depends on a simple habit: saving a little, often. Compound growth means your earnings start earning too, so time does much of the work. Pay depends on the job and nothing here is guaranteed, but the math of steady saving is the same for everyone.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold text-slate-500">Example: $5 a day for 30 years, kept as cash</p>
            <div className="mt-2 h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-slate-400" style={{ width: '24%' }} /></div>
            <p className="mt-1 font-mono text-sm font-bold text-slate-900">about $54,750</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-white p-4">
            <p className="text-xs font-semibold text-emerald-800">Same savings at an assumed 8% a year, compounded monthly</p>
            <div className="mt-2 h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-emerald-500" style={{ width: '100%' }} /></div>
            <p className="mt-1 font-mono text-sm font-bold text-emerald-700">about $226,659</p>
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500">An illustration, not a prediction or advice. Real returns vary and can be negative.</p>
        <button
          type="button"
          onClick={onOpenWealthCalculator}
          className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
        >
          Try the Wealth Gap &amp; Compound Growth Calculator
        </button>
      </section>

      <div id="ai-timeline" className="scroll-mt-24 space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold text-slate-900">How AI started: a short timeline</h2>
        </div>
        <ol className="relative space-y-4 border-l-2 border-blue-100 pl-5">
          {AI_TIMELINE.map((e) => (
            <li key={e.year} className="relative">
              <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-[#1D4ED8]" aria-hidden="true" />
              <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">{e.year}</p>
              <h3 className="font-display text-base font-bold text-slate-900">{e.title}</h3>
              <p className="text-sm leading-relaxed text-slate-600">{e.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <div id="ai-models" className="scroll-mt-24 space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">Meet the main AI assistants</h2>
        <p className="max-w-3xl text-sm text-slate-600">
          These are well-known options. Features and free plans change often, so check each official site. Trying two
          or three on the same question is the best way to find what suits you.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AI_MODELS.map((m) => (
            <article key={m.name} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-slate-900">{m.name}</h3>
                  {m.open && <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600">Open weights</span>}
                </div>
                <p className="text-xs font-semibold text-slate-500">by {m.maker}</p>
                <p className="text-sm leading-relaxed text-slate-600">{m.text}</p>
              </div>
              <a href={m.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline">
                Visit official site <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
        {onOpenAssistants && (
          <button type="button" onClick={onOpenAssistants} className="text-sm font-semibold text-[#1D4ED8] hover:underline">
            See the full AI assistants directory →
          </button>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold text-slate-900">AI words made simple</h2>
        </div>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {AI_GLOSSARY.map((g) => (
            <div key={g.term} className="rounded-xl border border-slate-200 bg-white p-4">
              <dt className="text-sm font-bold text-slate-900">{g.term}</dt>
              <dd className="mt-1 text-sm text-slate-600">{g.meaning}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm font-semibold">
          {[
            { href: GLOSSARY_BASE, label: 'Browse the full AI glossary →' },
            { href: CHEAT_BASE, label: 'Printable AI cheat sheets →' },
          ].map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => {
                e.preventDefault();
                window.history.pushState(null, '', l.href);
                setRef(refRouteFromPath(l.href));
              }}
              className="mr-5 text-[#1D4ED8] hover:underline"
            >
              {l.label}
            </a>
          ))}
        </p>
      </div>

      <FreeGuides />

      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">Quick check: 5 questions</h2>
        <div className="space-y-4">
          {AI_QUIZ.map((q, i) => {
            const chosen = picked[i];
            const done = chosen !== undefined;
            return (
              <fieldset key={q.q} className="rounded-2xl border border-slate-200 bg-white p-5">
                <legend className="px-1 text-sm font-bold text-slate-900">{i + 1}. {q.q}</legend>
                <div className="mt-3 space-y-2">
                  {q.options.map((o, oi) => {
                    const isRight = oi === q.answer;
                    const isChosen = chosen === oi;
                    return (
                      <button
                        key={o}
                        type="button"
                        disabled={done}
                        onClick={() => setPicked((p) => ({ ...p, [i]: oi }))}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${
                          done && isRight ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                          : done && isChosen ? 'border-red-300 bg-red-50 text-red-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/40'
                        }`}
                      >
                        <span>{o}</span>
                        {done && isRight && <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />}
                        {done && isChosen && !isRight && <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
                {done && <p className="mt-3 text-sm text-slate-600">{q.why}</p>}
              </fieldset>
            );
          })}
        </div>
        {answered === AI_QUIZ.length && (
          <p className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm font-semibold text-[#1D4ED8]" role="status">
            You scored {score} out of {AI_QUIZ.length}.{' '}
            <button type="button" onClick={() => setPicked({})} className="underline">Try again</button>
          </p>
        )}
      </div>

      {onOpenJobs && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Want to put what you learned to use? Browse{' '}
          <button type="button" onClick={onOpenJobs} className="font-semibold text-[#1D4ED8] hover:underline">AI-related job profiles and live openings</button>.
        </div>
      )}
    </section>
  );
};
