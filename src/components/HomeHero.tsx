import React, { useState } from 'react';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { FEATURED_VIDEO } from '../data/featuredVideo';
import type { TabId } from '../types';
import { ContainedVideoPlayer } from './ContainedVideoPlayer';

interface HomeHeroProps {
  onBrowseJobs: () => void;
  onSearchJobs: (query: string) => void;
  onSelectTab: (tab: TabId) => void;
}

const STEPS: Array<{ title: string; text: string; cta: string; tab: TabId }> = [
  { title: '1. Learn', text: 'Watch lessons on AI screening and interviews.', cta: 'Video Academy', tab: 'video-academy' },
  { title: '2. Prepare', text: 'Build your resume and practise your answers.', cta: 'Career Studio', tab: 'career-studio' },
  { title: '3. Grow', text: 'Follow structured virtual assistant study tracks.', cta: 'VA Academy', tab: 'va-academy' },
];

const COPY = {
  en: {
    eyebrow: 'Learn · Prepare · Apply',
    heading: 'Start your remote AI career here',
    intro: 'Find remote AI and tech roles, learn how screenings work, and prepare your application with free tools.',
    placeholder: 'Job title, company or skill',
    search: 'Search',
    jobs: 'Browse remote jobs',
    lessons: 'More lessons',
  },
  fil: {
    eyebrow: 'Matuto · Maghanda · Mag-apply',
    heading: 'Simulan dito ang iyong remote AI career',
    intro: 'Maghanap ng remote na trabaho sa AI at tech, alamin kung paano ang screening, at ihanda ang iyong application gamit ang mga libreng tool.',
    placeholder: 'Trabaho, kompanya o skill',
    search: 'Hanapin',
    jobs: 'Tingnan ang mga trabaho',
    lessons: 'Iba pang aralin',
  },
};

type Language = keyof typeof COPY;

const readLanguage = (): Language => {
  try {
    return localStorage.getItem('planetai:language') === 'fil' ? 'fil' : 'en';
  } catch {
    return 'en';
  }
};

export const HomeHero: React.FC<HomeHeroProps> = ({ onBrowseJobs, onSearchJobs, onSelectTab }) => {
  const [language, setLanguage] = useState<Language>(readLanguage);
  const copy = COPY[language];
  const chooseLanguage = (next: Language) => {
    setLanguage(next);
    try {
      localStorage.setItem('planetai:language', next);
    } catch {}
  };

  return (
  <section aria-labelledby="home-hero-heading" className="no-print bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 text-white">
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5" lang={language}>
          <div role="group" aria-label="Language" className="mb-5 inline-flex rounded-full border border-white/20 p-1">
            {(['en', 'fil'] as const).map((code) => (
              <button key={code} type="button" aria-pressed={language === code} onClick={() => chooseLanguage(code)} className={`min-h-[36px] rounded-full px-4 text-xs font-semibold ${language === code ? 'bg-white text-slate-900' : 'text-slate-200 hover:bg-white/10'}`}>
                {code === 'en' ? 'English' : 'Filipino'}
              </button>
            ))}
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-300">
            {copy.eyebrow}
          </p>
          <h1 id="home-hero-heading" className="mt-3 font-display text-4xl font-bold leading-tight tracking-tight text-balance sm:text-5xl">
            {copy.heading}
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-slate-300">
            {copy.intro}
          </p>
          <form
            role="search"
            className="mt-6 flex max-w-md gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const query = String(new FormData(event.currentTarget).get('q') ?? '').trim();
              if (query) onSearchJobs(query);
              else onBrowseJobs();
            }}
          >
            <input
              type="search"
              name="q"
              aria-label="Search remote jobs"
              placeholder={copy.placeholder}
              className="min-h-[48px] min-w-0 flex-1 rounded-full border border-white/20 bg-white px-5 text-base text-slate-900 placeholder:text-slate-500"
            />
            <button type="submit" className="min-h-[48px] shrink-0 rounded-full bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500">
              {copy.search}
            </button>
          </form>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={onBrowseJobs} className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              {copy.jobs}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => onSelectTab('video-academy')} className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/30 px-6 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              {copy.lessons}
            </button>
          </div>
        </div>

        <figure className={`min-w-0 lg:col-span-7 ${FEATURED_VIDEO.vertical ? 'mx-auto w-full max-w-[220px] text-center sm:max-w-[300px]' : ''}`}>
          <ContainedVideoPlayer youtubeId={FEATURED_VIDEO.youtubeId} vertical={FEATURED_VIDEO.vertical} title={FEATURED_VIDEO.title} className="border-white/15 shadow-2xl" />
          <figcaption className="mt-3">
            <p className="text-sm font-semibold text-white">{FEATURED_VIDEO.title}</p>
            <p className="mt-1 text-sm text-slate-400">{FEATURED_VIDEO.summary}</p>
          </figcaption>
        </figure>
      </div>

      <div className="mt-10">
        <h2 className="font-display text-xl font-bold">New here? Start with these three steps</h2>
      </div>

      <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {STEPS.map((step) => (
          <li key={step.tab}>
            <button type="button" onClick={() => onSelectTab(step.tab)} className="h-full w-full rounded-2xl border border-white/10 bg-white/5 p-5 text-left hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white">
              <span className="block font-display text-lg font-bold">{step.title}</span>
              <span className="mt-1 block text-sm text-slate-300">{step.text}</span>
              <span className="mt-3 block text-sm font-semibold text-blue-300">{step.cta} →</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
};
