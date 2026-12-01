import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Laptop,
  Share2,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { usePWAInstall } from '../hooks/usePWAInstall';

type InstallEnvironment = 'in-app' | 'ios' | 'other';

function detectInstallEnvironment(): {
  environment: InstallEnvironment;
  isIOS: boolean;
} {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { environment: 'other', isIOS: false };
  }

  const ua = navigator.userAgent || '';
  const isIOS =
    /iphone|ipad|ipod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  const isInAppBrowser =
    /FBAN|FBAV|FB_IAB|TikTok|BytedanceWebview|musical_ly|Instagram|Twitter|Line|WebView|;\s*wv\b/i.test(
      ua
    );

  if (isInAppBrowser) {
    return { environment: 'in-app', isIOS };
  }
  if (isIOS) {
    return { environment: 'ios', isIOS: true };
  }
  return { environment: 'other', isIOS: false };
}

/**
 * Light SaaS modal showing environment-aware 2-step installation instructions
 * for social in-app browsers (Facebook, TikTok, Instagram, X, Line, WebView),
 * iPhone/iPad (Safari), and Desktop/Other browsers whenever beforeinstallprompt is unavailable.
 */
export const InstallAppModal: React.FC = () => {
  const { isModalOpen, closeInstallModal } = usePWAInstall();
  const [copiedLink, setCopiedLink] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const { environment, isIOS } = useMemo(
    () => detectInstallEnvironment(),
    []
  );

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeInstallModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, closeInstallModal]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopySiteLink = async () => {
    const originUrl =
      typeof window !== 'undefined' &&
      window.location.origin &&
      window.location.origin !== 'null'
        ? window.location.origin
        : 'https://planetaihub.com';

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(originUrl);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = originUrl;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = originUrl;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        // Ignore clipboard errors gracefully
      }
    }

    setCopiedLink(true);
    if (copyTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedLink(false);
      copyTimerRef.current = null;
    }, 2000);
  };

  if (!isModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-app-modal-title"
      onClick={closeInstallModal}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl sm:rounded-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
              <BrandLogo className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                Offline-Ready App
              </p>
              <h2
                id="install-app-modal-title"
                className="font-display text-xl font-bold text-slate-900"
              >
                Install PlanetAI Hub
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={closeInstallModal}
            aria-label="Close install instructions"
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-600">
          Pin PlanetAI Hub to your home screen or desktop dock for instant full-screen launch and offline access to your saved jobs and career tools.
        </p>

        {/* Environment-Specific 2-Step Instructions */}
        <div className="mt-4 space-y-3">
          {environment === 'in-app' && (
            <>
              <div
                role="alert"
                className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                    aria-hidden="true"
                  />
                  <div className="space-y-2">
                    <p className="text-xs font-semibold leading-snug text-amber-950">
                      You&apos;re viewing inside an in-app browser. Open in Safari or Chrome first to install:
                    </p>
                    <ol className="space-y-1 text-xs leading-relaxed text-amber-900">
                      <li>
                        <span className="font-mono font-semibold text-amber-950">
                          1.
                        </span>{' '}
                        Tap the <strong className="text-amber-950">⋯</strong> or{' '}
                        <strong className="text-amber-950">⋮</strong> menu icon
                      </li>
                      <li>
                        <span className="font-mono font-semibold text-amber-950">
                          2.
                        </span>{' '}
                        Select{' '}
                        <strong className="text-amber-950">
                          &quot;Open in Safari&quot;
                        </strong>{' '}
                        or{' '}
                        <strong className="text-amber-950">
                          &quot;Open in Chrome&quot;
                        </strong>
                      </li>
                    </ol>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                <span className="font-semibold text-slate-900">
                  Once in {isIOS ? 'Safari' : 'Chrome'}:{' '}
                </span>
                {isIOS
                  ? 'Tap Share (⍐) → Add to Home Screen.'
                  : 'Tap browser menu (⋮) → "Install PlanetAI Hub" or "Add to Home Screen".'}
              </div>
            </>
          )}

          {environment === 'ios' && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Share2
                  className="h-4 w-4 text-[#1D4ED8]"
                  aria-hidden="true"
                />
                <span>iPhone / iPad (Safari)</span>
              </div>
              <ol className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700">
                <li>
                  <span className="font-mono font-semibold text-[#1D4ED8]">
                    1.
                  </span>{' '}
                  Tap the <strong className="text-slate-900">Share icon (⍐)</strong>{' '}
                  at the bottom of Safari
                </li>
                <li>
                  <span className="font-mono font-semibold text-[#1D4ED8]">
                    2.
                  </span>{' '}
                  Scroll down and tap{' '}
                  <strong className="text-slate-900">
                    &quot;Add to Home Screen&quot;
                  </strong>
                </li>
              </ol>
            </div>
          )}

          {environment === 'other' && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Laptop
                  className="h-4 w-4 text-[#1D4ED8]"
                  aria-hidden="true"
                />
                <span>Desktop &amp; Browser Install</span>
              </div>
              <ol className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700">
                <li>
                  <span className="font-mono font-semibold text-[#1D4ED8]">
                    1.
                  </span>{' '}
                  Tap the browser menu (<strong className="text-slate-900">⋮</strong>)
                  or address bar install icon
                </li>
                <li>
                  <span className="font-mono font-semibold text-[#1D4ED8]">
                    2.
                  </span>{' '}
                  Select{' '}
                  <strong className="text-slate-900">
                    &quot;Install PlanetAI Hub&quot;
                  </strong>{' '}
                  or{' '}
                  <strong className="text-slate-900">
                    &quot;Add to Home Screen&quot;
                  </strong>
                </li>
              </ol>
            </div>
          )}
        </div>

        {/* 1-Click Copy Link to Open in Browser */}
        <div className="mt-4">
          <button
            type="button"
            onClick={() => {
              void handleCopySiteLink();
            }}
            className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors ${
              copiedLink
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-[#2563EB] hover:bg-[#1D4ED8]'
            }`}
          >
            {copiedLink ? (
              <>
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>✓ Copied! Paste in Safari or Chrome</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>📋 Copy Site Link (planetaihub.com)</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-5 flex justify-end border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={closeInstallModal}
            className="min-h-[40px] rounded-full border border-slate-200 bg-slate-50 px-5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
