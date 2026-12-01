import React, { useEffect, useRef } from 'react';

interface HilltopScriptElement extends HTMLScriptElement {
  settings?: Record<string, unknown>;
}

const HILLTOP_BANNER_SRC =
  '//massivesalad.com/b/XTV.szdgG/lS0/YqWpco/se/mH9/u/ZoUWlkkmPHTFco2lO/D/EU1nNGDUUntvNYzMYS4YMxT-U/0nOOQc';

export const HilltopBanner: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const injectedRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || injectedRef.current) return;
    if (container.querySelector('script[data-hilltop-banner="true"]')) return;

    injectedRef.current = true;

    const s = document.createElement('script') as HilltopScriptElement;
    s.settings = {};
    s.src = HILLTOP_BANNER_SRC;
    s.async = true;
    s.referrerPolicy = 'no-referrer-when-downgrade';
    s.setAttribute('data-hilltop-banner', 'true');

    container.appendChild(s);
  }, []);

  return (
    <div className="no-print my-6 flex w-full flex-col items-center justify-center">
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
