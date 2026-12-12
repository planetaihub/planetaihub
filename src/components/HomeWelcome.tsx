import React from 'react';

export const HomeWelcome: React.FC = () => (
  <section aria-labelledby="home-welcome-title" className="no-print border-b border-slate-200 bg-white">
    <div className="mx-auto max-w-4xl px-4 py-8 text-center sm:px-6 sm:py-10">
      <h2 id="home-welcome-title" className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
        Welcome to PlanetAI Hub
      </h2>
      <p className="mt-3 text-base leading-relaxed text-slate-600">
        PlanetAI Hub is a free, independent guide for people who want to understand artificial intelligence and find honest online work. There is nothing to sign up for. Learn how AI works in plain English, browse remote jobs gathered from public company job boards, and use free tools to build a resume, practise interviews, check an offer for scams and plan your working hours across time zones.
      </p>
      <p className="mt-3 text-base leading-relaxed text-slate-600">
        We do not hire anyone, and we do not promise income. Every application goes to the employer&apos;s own site, and pay is whatever they state. Some platform links on this site are referral links, and we mark them. New here? Start with the free AI lessons, then explore the jobs and tools below.
      </p>
    </div>
  </section>
);
