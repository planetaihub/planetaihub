import React from 'react';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { FEATURED_VIDEO } from '../data/featuredVideo';
import type { TabId } from '../types';
import { ContainedVideoPlayer } from './ContainedVideoPlayer';

interface HomeHeroProps {
  onBrowseJobs: () => void;
  onSelectTab: (tab: TabId) => void;
}

const STEPS: Array<{ title: string; text: string; cta: string; tab: TabId }> = [
  { title: '1. Learn', text: 'Watch lessons on AI screening and interviews.', cta: 'Video Academy', tab: 'video-academy' },
  { title: '2. Prepare', text: 'Build your resume and practise your answers.', cta: 'Career Studio', tab: 'career-studio' },
  { title: '3. Grow', text: 'Follow structured virtual assistant study tracks.', cta: 'VA Academy', tab: 'va-academy' },
];

export const HomeHero: React.FC<HomeHeroProps> = ({ onBrowseJobs, onSelectTab }) => (
  <section aria-labelledby="home-hero-heading" className="no-print bg-slate-950 text-white">
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-300">
            Learn · Prepare · Apply
          </p>
          <h1 id="home-hero-heading" className="mt-3 font-display text-4xl font-bold leading-tight tracking-tight text-balance sm:text-5xl">
            Start your remote AI career here
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-slate-300">
            Find remote AI and tech roles, learn how screenings work, and prepare your application with free tools.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" onClick={onBrowseJobs} className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Browse remote jobs
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => onSelectTab('video-academy')} className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/30 px-6 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              More lessons
            </button>
          </div>
        </div>

        <figure className={`min-w-0 lg:col-span-7 ${FEATURED_VIDEO.vertical ? 'mx-auto w-full max-w-[300px] text-center' : ''}`}>
          <ContainedVideoPlayer youtubeId={FEATURED_VIDEO.youtubeId} vertical={FEATURED_VIDEO.vertical} title={FEATURED_VIDEO.title} className="border-white/15 shadow-2xl" />
          <figcaption className="mt-3">
            <p className="text-sm font-semibold text-white">{FEATURED_VIDEO.title}</p>
            <p className="mt-1 text-sm text-slate-400">{FEATURED_VIDEO.summary}</p>
          </figcaption>
        </figure>
      </div>

      <ol className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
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
