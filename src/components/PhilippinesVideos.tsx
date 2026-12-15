import React from 'react';
import { PH_VIDEOS } from '../data/phVideos';

export const PhilippinesVideos: React.FC = () => (
  <div id="ph-videos" className="scroll-mt-24 space-y-4">
    <div className="max-w-3xl space-y-1">
      <h2 className="font-display text-2xl font-bold text-slate-900">Video lessons</h2>
      <p className="text-sm leading-relaxed text-slate-600">
        Short lessons for BPO and remote work applicants in the Philippines. The narration is a computer-generated voice. These are general information, not legal, tax or medical advice, and they make no income promises.
      </p>
    </div>
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {PH_VIDEOS.map((v) => (
        <li key={v.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {v.youtubeId ? (
            <iframe
              title={v.title}
              src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}`}
              loading="lazy"
              allow="accelerometer; encrypted-media; picture-in-picture"
              allowFullScreen
              className="aspect-video w-full"
            />
          ) : (
            <video
              controls
              playsInline
              preload="none"
              poster={`/videos/ph-${v.id}.jpg`}
              aria-label={v.title}
              className="aspect-video w-full bg-slate-900"
            >
              <source src={`/videos/ph-${v.id}.mp4`} type="video/mp4" />
            </video>
          )}
          <div className="p-3">
            <h3 className="text-sm font-bold text-slate-900">{v.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{v.summary}</p>
          </div>
        </li>
      ))}
    </ul>
  </div>
);
