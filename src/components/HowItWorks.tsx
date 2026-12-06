import React from 'react';

const POINTS = [
  {
    title: 'We are a guide, not an employer',
    text: 'PlanetAI Hub is an independent site. We do not hire, recruit or pay anyone. Applications go to each company.',
  },
  {
    title: 'Role profiles are examples',
    text: 'They show the kinds of remote AI work that exist. Always check current openings and pay on the company’s own site.',
  },
  {
    title: 'Free tools to prepare',
    text: 'Build a resume, practise interview answers and learn how screenings work before you apply.',
  },
  {
    title: 'Some links are referral links',
    text: 'PlanetAI Hub may earn a reward if you sign up. It never changes the price for you. Never pay anyone to get a job.',
  },
];

export const HowItWorks: React.FC = () => (
  <section aria-labelledby="how-it-works-heading" className="no-print bg-white py-12">
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <h2 id="how-it-works-heading" className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
        How PlanetAI Hub works
      </h2>
      <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {POINTS.map((point) => (
          <li key={point.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h3 className="font-display text-base font-bold text-slate-900">{point.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{point.text}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
