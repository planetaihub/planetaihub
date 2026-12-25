import React, { useState } from 'react';
import { PlayCircle } from 'lucide-react';

const VIDEO_ID = 'lnXOvMWuiQw';

/** Click-to-load video strip for the home page (no YouTube request until played). */
export function HomeVideo() {
  const [open, setOpen] = useState(false);
  return (
    <section aria-labelledby="home-video-title" className="no-print border-t border-slate-200 bg-white py-10">
      <div className="mx-auto grid max-w-5xl items-center gap-6 px-4 sm:px-6 md:grid-cols-2">
        <div>
          <h2 id="home-video-title" className="text-xl font-bold text-slate-900 sm:text-2xl">
            Watch a short video
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            A quick look at how people and AI can work together. Then pick any room above to start learning, earning or staying safe online.
          </p>
          {!open && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
            >
              <PlayCircle className="h-5 w-5" aria-hidden="true" /> Play the video
            </button>
          )}
        </div>
        <div className="mx-auto aspect-[9/16] w-full max-w-[300px] overflow-hidden rounded-xl bg-slate-900">
          {open ? (
            <iframe
              title="PlanetAI Hub video"
              src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0&playsinline=1`}
              allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          ) : (
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Play the PlanetAI Hub video"
              className="flex h-full w-full items-center justify-center"
            >
              <PlayCircle className="h-16 w-16 text-white/90" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
