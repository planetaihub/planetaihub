import React, { useEffect } from 'react';
import { Mail, Plus, X } from 'lucide-react';
import type { TabId } from '../types';
import { TABS } from './Navigation';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton, ShareAppButton } from './PWAInstallBanner';
import { MICRO1_COMPANY_REFERRAL_URL } from '../utils/referralLinks';

export type LegalModalType = 'about' | 'contact' | 'privacy' | 'terms' | null;

export interface SocialLinksConfig {
  website: string;
  youtube: string;
  x: string;
  facebook: string;
  tiktok: string;
}

const DEFAULT_SOCIAL_LINKS: SocialLinksConfig = {
  website: 'https://planetaihub.com',
  youtube: 'https://youtube.com/@planetaihub',
  x: 'https://x.com/planetaihub',
  facebook: 'https://www.facebook.com/planetaihub',
  tiktok: 'https://www.tiktok.com/@planetai_hub',
};

interface FooterProps {
  onSelectTab: (tab: TabId) => void;
  onScrollToBriefings?: () => void;
  onOpenPostJob: () => void;
  legalModal: LegalModalType;
  onChangeLegalModal: (modal: LegalModalType) => void;
  socialLinks?: SocialLinksConfig;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectTab,
  onOpenPostJob,
  legalModal,
  onChangeLegalModal,
  socialLinks = DEFAULT_SOCIAL_LINKS,
}) => {
  useEffect(() => {
    if (!legalModal) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onChangeLegalModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [legalModal, onChangeLegalModal]);

  useEffect(() => {
    if (!legalModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onChangeLegalModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [legalModal, onChangeLegalModal]);

  return (
    <>
      <footer className="no-print border-t border-slate-200 bg-slate-50 text-slate-600">
        <div className="mx-auto max-w-7xl px-4 pt-14 pb-24 sm:px-6 md:pb-12">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {/* Column 1: PlanetAI Hub Info + Share/Install Buttons */}
            <div>
              <button
                type="button"
                onClick={() => onSelectTab('home')}
                className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-slate-900 transition-colors hover:text-[#1D4ED8]"
              >
                <BrandLogo className="h-7 w-7 shrink-0" />
                <span>PlanetAI Hub</span>
              </button>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Editorial remote AI &amp; engineering job board paired with an offline-ready career, finance, and productivity workspace. Zero signup required.
              </p>
              <p className="mt-3 font-mono text-xs text-slate-500">
                planetaihub.com · LocalStorage PWA
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <ShareAppButton variant="light" />
                <PWAInstallButton variant="light" />
              </div>
            </div>

            {/* Column 2: Platform Tab Links (All 9 Platform Sections) */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                {TABS.map((tab) => (
                  <li key={tab.id}>
                    <button
                      type="button"
                      onClick={() => onSelectTab(tab.id)}
                      className="text-left font-medium text-slate-600 transition-colors hover:text-[#1D4ED8] whitespace-nowrap"
                    >
                      {tab.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: For Employers */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                For Employers
              </h3>
              <ul className="mt-4 space-y-3.5 text-sm text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={onOpenPostJob}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Post a Job</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onSelectTab('jobs')}
                    className="text-left font-medium text-slate-600 transition-colors hover:text-[#1D4ED8] whitespace-nowrap"
                  >
                    Featured Company Spotlight
                  </button>
                </li>
                <li>
                  <a
                    href={MICRO1_COMPANY_REFERRAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex items-start gap-3 overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-br from-neutral-50/90 via-white to-zinc-100/80 p-3.5 shadow-2xs transition-all duration-200 hover:border-blue-300 hover:shadow-md"
                  >
                    {/* Subtle vertical bar/column watermark in bottom-right */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 88 56"
                      className="pointer-events-none absolute -right-1 -bottom-1 h-14 w-22 text-neutral-900 opacity-[0.07] transition-opacity duration-200 group-hover:opacity-[0.11]"
                      fill="currentColor"
                    >
                      <rect x="6" y="18" width="12" height="38" rx="3" />
                      <rect x="26" y="8" width="12" height="48" rx="3" />
                      <rect x="46" y="14" width="12" height="42" rx="3" />
                      <rect x="66" y="24" width="12" height="32" rx="3" />
                    </svg>

                    <div className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black font-display text-lg font-bold tracking-tight text-white shadow-sm">
                      m.
                    </div>

                    <div className="relative z-10 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-display text-xs font-bold text-slate-900">
                          micro1
                        </span>
                        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                          FEATURED PARTNER
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold leading-snug text-[#1D4ED8] group-hover:text-[#1E40AF]">
                        Hiring AI Talent? Source Engineers via micro1 →
                      </p>
                    </div>
                  </a>
                </li>
                <li className="text-xs leading-relaxed text-slate-500">
                  Role profiles are examples. Check current openings and pay on each company’s own site.
                </li>
              </ul>
            </div>

            {/* Column 4: Legal & Info */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Legal &amp; Info
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                <li>
                  <a
                    href="/about"
                    onClick={(e) => {
                      e.preventDefault();
                      onChangeLegalModal('about');
                    }}
                    className="text-left font-medium text-slate-600 transition-colors hover:text-[#1D4ED8] whitespace-nowrap"
                  >
                    About Us
                  </a>
                </li>
                <li>
                  <a
                    href="/contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onChangeLegalModal('contact');
                    }}
                    className="text-left font-medium text-slate-600 transition-colors hover:text-[#1D4ED8] whitespace-nowrap"
                  >
                    Contact Us
                  </a>
                </li>
                <li>
                  <a
                    href="/privacy"
                    onClick={(e) => {
                      e.preventDefault();
                      onChangeLegalModal('privacy');
                    }}
                    className="text-left font-medium text-slate-600 transition-colors hover:text-[#1D4ED8] whitespace-nowrap"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href="/terms"
                    onClick={(e) => {
                      e.preventDefault();
                      onChangeLegalModal('terms');
                    }}
                    className="text-left font-medium text-slate-600 transition-colors hover:text-[#1D4ED8] whitespace-nowrap"
                  >
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} PlanetAI Hub. All bookmarks, notes, expenses, and vitals stay private in your browser.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-2" aria-label="Official PlanetAI Hub social links">
                <a
                  href={socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="PlanetAI Hub on YouTube"
                  title="YouTube (@planetaihub)"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold border border-slate-200 bg-white text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-900"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                    <path d="M23.5 6.2a3.01 3.01 0 0 0-2.12-2.13C19.5 3.56 12 3.56 12 3.56s-7.5 0-9.38.51A3.01 3.01 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3.01 3.01 0 0 0 2.12 2.13c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.01 3.01 0 0 0 2.12-2.13A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.25 3.6-6.25 3.6Z" />
                  </svg>
                  <span>YouTube</span>
                </a>
                <a
                  href={socialLinks.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="PlanetAI Hub on X"
                  title="X (@planetaihub)"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold border border-slate-200 bg-white text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-900"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
                  </svg>
                  <span>X</span>
                </a>
                <a
                  href={socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="PlanetAI Hub on Facebook"
                  title="Facebook (planetaihub)"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold border border-slate-200 bg-white text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-900"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                    <path d="M22.675 0h-21.35C.597 0 0 .597 0 1.325v21.351C0 23.403.597 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.597 1.323-1.324V1.325C24 .597 23.403 0 22.675 0Z" />
                  </svg>
                  <span>Facebook</span>
                </a>
                <a
                  href={socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="PlanetAI Hub on TikTok"
                  title="TikTok (@planetai_hub)"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold border border-slate-200 bg-white text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-900"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1Z" />
                  </svg>
                  <span>TikTok</span>
                </a>
              </div>
              <p className="font-mono text-[11px] text-slate-500">
                Offline-ready app · Remote AI career guide
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Comprehensive AdSense-Compliant Legal & Info Modals */}
      {legalModal && (
        <div
          className="fixed inset-0 z-[10000] overflow-y-auto overscroll-contain bg-white"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
        >
          <div
            className="mx-auto min-h-full w-full max-w-3xl px-5 pb-12 text-slate-900 sm:px-8"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-white py-4">
              <h2
                id="legal-modal-title"
                className="font-display text-2xl font-bold text-slate-900"
              >
                {legalModal === 'about'
                  ? 'About PlanetAI Hub'
                  : legalModal === 'contact'
                  ? 'Contact Us'
                  : legalModal === 'privacy'
                  ? 'Privacy Policy'
                  : 'Terms of Service'}
              </h2>
              <button
                type="button"
                onClick={() => onChangeLegalModal(null)}
                aria-label="Close dialog"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {legalModal === 'about' && (
              <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-700">
                <p>
                  <strong>PlanetAI Hub</strong> (
                  <a
                    href="https://planetaihub.com"
                    className="font-medium text-[#1D4ED8] underline"
                  >
                    planetaihub.com
                  </a>
                  ) is an independent editorial platform dedicated to remote artificial intelligence, machine learning training, prompt engineering, voice AI, and software engineering career opportunities.
                </p>
                <p>
                  Our mission is to bring absolute transparency to remote employment by curating listings that feature transparent USD compensation bands and direct employer ATS links. In addition to our job board, we publish in-depth editorial intelligence briefings and provide professional offline-capable career, finance, and productivity utilities.
                </p>
                <p>
                  We operate with a zero-signup, local-first design philosophy, ensuring user privacy and instant accessibility across desktop and mobile devices.
                </p>
              </div>
            )}

            {legalModal === 'contact' && (
              <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-700">
                <p>
                  We welcome inquiries from job seekers, hiring managers, and editorial partners. Whether you have questions about our remote listings, employer video spotlights, or technical feedback, our team is ready to assist you.
                </p>
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] uppercase tracking-wider">
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Editorial &amp; Support Desk</span>
                  </p>
                  <p className="mt-1 text-base font-bold text-slate-900">
                    <a
                      href="mailto:team@planetaihub.com"
                      className="hover:text-[#1D4ED8] underline"
                    >
                      team@planetaihub.com
                    </a>
                  </p>
                </div>
                <p className="text-xs text-slate-600">
                  We strive to respond to all publisher and employer placement inquiries within 24–48 business hours.
                </p>
              </div>
            )}

            {legalModal === 'privacy' && (
              <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-700">
                <p>
                  At PlanetAI Hub, accessible at{' '}
                  <a
                    href="https://planetaihub.com"
                    className="font-medium text-[#1D4ED8] underline"
                  >
                    planetaihub.com
                  </a>
                  , one of our main priorities is the privacy of our visitors. This Privacy Policy document outlines the types of information collected and recorded by PlanetAI Hub and how we use it.
                </p>
                <p>
                  <strong>Browser Local Storage Privacy:</strong> PlanetAI Hub operates on a zero-signup model. All user shortlists, bookmarks, notes, resume drafts, expense records, and health vitals are stored exclusively inside your device’s browser{' '}
                  <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs text-[#1D4ED8]">
                    localStorage
                  </code>
                  . We do not transmit or store personal workspace records on external servers.
                </p>
                <p>
                  <strong>Google AdSense &amp; Third-Party Cookies:</strong> Google, as a third-party vendor, uses cookies (such as DART cookies) to serve ads on PlanetAI Hub. Google's use of advertising cookies enables it and its partners to serve ads to our users based on their visit to our site and/or other sites on the internet.
                </p>
                <p>
                  Users may opt out of personalized advertising by visiting the{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#1D4ED8] underline"
                  >
                    Google Ads Settings
                  </a>{' '}
                  page.
                </p>
                <p>
                  <strong>Referral Links:</strong> Some apply and platform links are referral links. PlanetAI Hub may earn a reward if you sign up through them.
                </p>
                <p>
                  <strong>Newsletter:</strong> If you choose to subscribe to our free newsletter, your email address is collected and managed by beehiiv, not stored on PlanetAI Hub. You can unsubscribe at any time using the link in every email. beehiiv's own privacy policy applies to that data.
                </p>
                <p className="text-xs text-slate-600">
                  If you have additional questions or require more information about our Privacy Policy, do not hesitate to contact us at{' '}
                  <a
                    href="mailto:team@planetaihub.com"
                    className="font-medium text-[#1D4ED8] underline"
                  >
                    team@planetaihub.com
                  </a>
                  .
                </p>
              </div>
            )}

            {legalModal === 'terms' && (
              <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-700">
                <p>
                  By accessing and using PlanetAI Hub (
                  <a
                    href="https://planetaihub.com"
                    className="font-medium text-[#1D4ED8] underline"
                  >
                    planetaihub.com
                  </a>
                  ), you agree to comply with and be bound by the following terms and conditions of use.
                </p>
                <p>
                  <strong>Aggregated Job Listings &amp; ATS Links:</strong> Job listings displayed on PlanetAI Hub are curated from public remote RSS feeds, employer career pages, and direct submissions. We do not act as an employer or recruitment agency. Users must verify final compensation, employment contracts, and regional eligibility directly on the hiring company's official ATS portal.
                </p>
                <p>
                  <strong>Utility Disclaimer:</strong> Financial calculators, resume builders, and productivity tools provided on this platform are for informational and workflow assistance only and do not constitute formal legal, financial, or tax advice.
                </p>
                <p>
                  <strong>Intellectual Property:</strong> Editorial briefings, interface design, and branding are the property of PlanetAI Hub. Unauthorized scraping or republishing of proprietary editorial content is prohibited.
                </p>
                <p className="text-xs text-slate-600">
                  For questions regarding these Terms of Service, please contact{' '}
                  <a
                    href="mailto:team@planetaihub.com"
                    className="font-medium text-[#1D4ED8] underline"
                  >
                    team@planetaihub.com
                  </a>
                  .
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => onChangeLegalModal(null)}
                className="min-h-[40px] rounded-full bg-[#1D4ED8] px-6 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
