import React from 'react';
import { PWAInstallButton } from './PWAInstallBanner';

interface FollowUsProps {
  links: { youtube: string; x: string; facebook: string; tiktok: string };
}

export const FollowUs: React.FC<FollowUsProps> = ({ links }) => {
  const items = [
    { label: 'YouTube', note: 'Video lessons', href: links.youtube },
    { label: 'Facebook', note: 'Job posts and tips', href: links.facebook },
    { label: 'TikTok', note: 'Short career tips', href: links.tiktok },
    { label: 'X', note: 'Quick updates', href: links.x },
  ];

  return (
    <section aria-labelledby="follow-us-heading" className="no-print border-y border-slate-200 bg-slate-50 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-md">
            <h2 id="follow-us-heading" className="font-display text-2xl font-bold text-slate-900">
              Get new jobs and tips, no sign-up needed
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Follow us for new remote AI roles and career tips, or install the app to keep your saved jobs on your phone.
            </p>
            <div className="mt-4">
              <PWAInstallButton />
            </div>
          </div>
          <ul className="grid flex-1 grid-cols-2 gap-3 lg:max-w-xl lg:grid-cols-4">
            {items.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-full min-h-[72px] flex-col justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <span className="text-sm font-bold text-slate-900">{item.label}</span>
                  <span className="mt-0.5 text-xs text-slate-600">{item.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
