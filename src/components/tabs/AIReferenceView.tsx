import React, { useEffect, useState } from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { AI_EDU_BYLINE, AI_EDU_UPDATED, AI_LESSONS, lessonPath } from '../../data/aiEducation';
import {
  CHEAT_BASE,
  CHEAT_SHEETS,
  GLOSSARY_BASE,
  GLOSSARY_PAGES,
  RefPage,
  findRef,
  refPath,
  refRouteFromPath,
  refSeo,
} from '../../data/aiReference';
import { setPageMeta } from '../../utils/runtimeMeta';
import { AdBanner } from '../AdBanner';

interface Props {
  initial: { kind: 'glossary' | 'cheat'; id: string | null };
  onClose: () => void;
}

const go = (path: string) => {
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
};

export const AIReferenceView: React.FC<Props> = ({ initial, onClose }) => {
  const [route, setRoute] = useState(initial);

  useEffect(() => {
    const onPop = () => {
      const r = refRouteFromPath(window.location.pathname);
      if (r) setRoute(r);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const page = findRef(route.kind, route.id);

  useEffect(() => {
    if (page) {
      setPageMeta({ ...refSeo(page), path: refPath(page) });
    } else {
      const base = route.kind === 'glossary' ? GLOSSARY_BASE : CHEAT_BASE;
      const title = route.kind === 'glossary' ? 'AI Glossary: AI words in plain English' : 'Printable AI cheat sheets';
      const description =
        route.kind === 'glossary'
          ? 'Plain-English meanings of AI words such as prompt, token, hallucination, LLM and AI agent, each with a simple example.'
          : 'Free one-page AI cheat sheets: prompts to try, what not to share with a chatbot, how to spot fake content and study tips.';
      setPageMeta({ title: `${title} | PlanetAI Hub`, description, path: base });
    }
    window.scrollTo({ top: 0 });
  }, [page, route.kind]);

  const link = (path: string) => ({
    href: path,
    onClick: (e: React.MouseEvent) => {
      e.preventDefault();
      go(path);
    },
  });

  const list: RefPage[] = route.kind === 'glossary' ? GLOSSARY_PAGES : CHEAT_SHEETS;
  const listTitle = route.kind === 'glossary' ? 'AI Glossary' : 'AI Cheat Sheets';

  return (
    <article className="mx-auto w-full max-w-3xl space-y-8 pb-12">
      <nav aria-label="Breadcrumb" className="no-print flex flex-wrap items-center gap-2 text-sm">
        <a
          href="/ai-education"
          onClick={(e) => {
            e.preventDefault();
            onClose();
          }}
          className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> AI Education
        </a>
        <span className="text-slate-400">/</span>
        {page ? (
          <a {...link(route.kind === 'glossary' ? GLOSSARY_BASE : CHEAT_BASE)} className="font-semibold text-[#1D4ED8] hover:underline">
            {listTitle}
          </a>
        ) : (
          <span className="text-slate-600">{listTitle}</span>
        )}
      </nav>

      {page ? (
        <>
          <header className="space-y-2">
            <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
              {page.kind === 'glossary' ? `${page.title}: meaning in plain English` : page.title}
            </h1>
            <p className="text-lg text-slate-600">{page.short}</p>
            <p className="text-xs text-slate-500">{AI_EDU_BYLINE} · Updated {AI_EDU_UPDATED}</p>
            {page.kind === 'cheat' && (
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print mt-2 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" aria-hidden="true" /> Print this page
              </button>
            )}
          </header>

          {page.sections.map((s) => (
            <section key={s.heading} className="space-y-2">
              <h2 className="text-xl font-bold text-slate-900">{s.heading}</h2>
              {s.text?.map((t) => (
                <p key={t} className="leading-relaxed text-slate-700">{t}</p>
              ))}
              {s.list && (
                <ul className="list-disc space-y-1.5 pl-5 text-slate-700">
                  {s.list.map((li) => (
                    <li key={li} className="leading-relaxed">{li}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section className="no-print space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-lg font-bold text-slate-900">Keep learning</h2>
            <ul className="space-y-1.5 text-sm">
              {[...new Set(page.lessons)].map((id) => {
                const l = AI_LESSONS.find((x) => x.id === id);
                return l ? (
                  <li key={id}>
                    <a {...link(lessonPath(id))} className="font-semibold text-[#1D4ED8] hover:underline">
                      Lesson: {l.title}
                    </a>
                  </li>
                ) : null;
              })}
              {page.related?.map((id) => {
                const r = findRef('glossary', id);
                return r ? (
                  <li key={id}>
                    <a {...link(refPath(r))} className="font-semibold text-[#1D4ED8] hover:underline">
                      Also see: {r.title}
                    </a>
                  </li>
                ) : null;
              })}
            </ul>
          </section>
        </>
      ) : (
        <>
          <header className="space-y-2">
            <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
              {route.kind === 'glossary' ? 'AI Glossary: AI words in plain English' : 'Printable AI cheat sheets'}
            </h1>
            <p className="text-lg text-slate-600">
              {route.kind === 'glossary'
                ? 'Short, jargon-free meanings with a simple example for every term. Pick a word to read more.'
                : 'One-page guides you can read, save or print. Free to use.'}
            </p>
          </header>
          <ul className="grid gap-3 sm:grid-cols-2">
            {list.map((p) => (
              <li key={p.id}>
                <a {...link(refPath(p))} className="block h-full rounded-xl border border-slate-200 bg-white p-4 hover:border-[#1D4ED8]/40">
                  <span className="block text-sm font-bold text-slate-900">{p.title}</span>
                  <span className="mt-1 block text-sm text-slate-600">{p.short}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="text-sm text-slate-600">
            {route.kind === 'glossary' ? (
              <a {...link(CHEAT_BASE)} className="font-semibold text-[#1D4ED8] hover:underline">See the printable cheat sheets →</a>
            ) : (
              <a {...link(GLOSSARY_BASE)} className="font-semibold text-[#1D4ED8] hover:underline">Browse the AI glossary →</a>
            )}
          </p>
        </>
      )}
      <div className="no-print"><AdBanner /></div>
    </article>
  );
};

