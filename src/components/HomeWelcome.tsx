import React from 'react';
import { ArrowRight, BookOpen, Briefcase, ShieldCheck } from 'lucide-react';

interface HomeWelcomeProps {
  onLearn: () => void;
  onJobs: () => void;
  onSafety: () => void;
}

export const HomeTrustStrip: React.FC = () => (
  <p className="no-print bg-slate-900 px-4 py-2 text-center text-xs leading-snug text-slate-200 sm:text-[13px]">
    Free · No sign-up · No income promises · Referral links are marked
  </p>
);

export const HomeDoors: React.FC<HomeWelcomeProps> = ({ onLearn, onJobs, onSafety }) => {
  const doors = [
    { title: 'Learn AI', text: 'Free lessons, a plain-English glossary and printable cheat sheets.', cta: 'Start learning', href: '/ai-education', Icon: BookOpen, go: onLearn },
    { title: 'Find remote jobs', text: "Job board, live earning platforms and career tools. You finish applying on the company's own site.", cta: 'Browse jobs', href: '/', Icon: Briefcase, go: onJobs },
    { title: 'Stay safe from scams', text: 'Paste a job message and see the warning signs before you reply.', cta: 'Check a message', href: '/scam-shield', Icon: ShieldCheck, go: onSafety },
  ];
  return (
    <section aria-label="Where to start" className="no-print border-b border-slate-200 bg-white pt-8">
      <div className="mx-auto grid max-w-6xl gap-4 px-4 pb-10 sm:px-6 md:grid-cols-3">
        {doors.map(({ title, text, cta, href, Icon, go }) => (
          <a
            key={title}
            href={href}
            onClick={(e) => {
              e.preventDefault();
              go();
            }}
            className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition-shadow hover:shadow-md"
          >
            <Icon className="h-7 w-7 text-[#1D4ED8]" aria-hidden="true" />
            <span className="font-display text-xl font-bold text-slate-900">{title}</span>
            <span className="flex-1 text-sm leading-relaxed text-slate-600">{text}</span>
            <span className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#1D4ED8]">
              {cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
};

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
        We do not hire anyone, and we do not promise income. Every application goes to the employer&apos;s own site, and pay is whatever they state. Some platform links on this site are referral links, and we mark them.
      </p>
    </div>
  </section>
);
