import React, { useEffect, useRef } from 'react';

interface HilltopScriptElement extends HTMLScriptElement {
  settings?: Record<string, unknown>;
}

const DEFAULT_HILLTOP_BANNER_SRC =
  '//massivesalad.com/b/XTV.szdgG/lS0/YqWpco/se/mH9/u/ZoUWlkkmPHTFco2lO/D/EU1nNGDUUntvNYzMYS4YMxT-U/0nOOQc';

export interface HilltopBannerProps {
  scriptSrc?: string;
}

export const HilltopBanner: React.FC<HilltopBannerProps> = ({
  scriptSrc = DEFAULT_HILLTOP_BANNER_SRC,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const injectedSrcRef = useRef<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || injectedSrcRef.current === scriptSrc) return;
    const alreadyInjected = Array.from(
      container.querySelectorAll('script[data-hilltop-src]')
    ).some((el) => el.getAttribute('data-hilltop-src') === scriptSrc);
    if (alreadyInjected) {
      injectedSrcRef.current = scriptSrc;
      return;
    }

    container.innerHTML = '';
    injectedSrcRef.current = scriptSrc;

    const s = document.createElement('script') as HilltopScriptElement;
    s.settings = {};
    s.src = scriptSrc;
    s.async = true;
    s.referrerPolicy = 'no-referrer-when-downgrade';
    s.setAttribute('data-hilltop-banner', 'true');
    s.setAttribute('data-hilltop-src', scriptSrc);

    container.appendChild(s);
  }, [scriptSrc]);

  return (
    <div className="no-print mx-auto my-6 flex min-h-[250px] w-full flex-col items-center justify-center">
      <span className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
        Advertisement
      </span>
      <div
        ref={containerRef}
        className="mx-auto flex min-h-[250px] w-full max-w-[300px] flex-col items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50/70"
      />
    </div>
  );
};
