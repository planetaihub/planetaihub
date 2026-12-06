import React, { useEffect, useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { parsePlayableVideoSource } from '../utils/videoUrl';

interface ContainedVideoPlayerProps {
  youtubeId: string;
  title: string;
  customVideoUrl?: string | null;
  resetKey?: string | number;
  className?: string;
  vertical?: boolean;
}

export const ContainedVideoPlayer: React.FC<ContainedVideoPlayerProps> = ({
  youtubeId,
  title,
  customVideoUrl,
  resetKey,
  className = '',
  vertical = false,
}) => {
  const frame = vertical ? 'aspect-[9/16]' : 'aspect-video';
  const [isPlaying, setIsPlaying] = useState(false);

  const customSource = useMemo(
    () => (customVideoUrl ? parsePlayableVideoSource(customVideoUrl) : null),
    [customVideoUrl]
  );

  // Cleanly reset the cover facade whenever the active job, partner tab, or video ID changes
  useEffect(() => {
    setIsPlaying(false);
  }, [youtubeId, resetKey, customVideoUrl]);

  if (customSource?.kind === 'html5') {
    return (
      <div
        className={`relative ${frame} w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm ${className}`}
      >
        <video
          key={customSource.src}
          src={customSource.src}
          controls
          playsInline
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (customSource?.kind === 'vimeo') {
    return (
      <div
        className={`relative ${frame} w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm ${className}`}
      >
        <iframe
          key={customSource.embedUrl}
          src={customSource.embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    );
  }

  const resolvedYoutubeId =
    customSource?.kind === 'youtube' ? customSource.videoId : youtubeId;

  return (
    <div
      className={`relative ${frame} w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm ${className}`}
    >
      {isPlaying ? (
        <iframe
          key={`${resolvedYoutubeId}-${String(resetKey ?? '')}`}
          src={`https://www.youtube-nocookie.com/embed/${resolvedYoutubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          aria-label={`Play video: ${title}`}
          className="group relative block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <img
            src={`https://i.ytimg.com/vi/${resolvedYoutubeId}/hqdefault.jpg`}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/35 to-slate-950/25 transition-opacity group-hover:via-slate-950/25"
          />

          <span className={`${vertical ? 'hidden' : 'inline-flex'} absolute top-3 left-3 items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs shadow-sm`}>
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-emerald-400"
            />
            <span>Plays directly inside PlanetAI Hub</span>
          </span>

          <span className="absolute inset-0 flex items-center justify-center p-4">
            <span className="inline-flex items-center gap-2.5 rounded-full bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-xl shadow-blue-950/40 ring-4 ring-white/20 transition-all group-hover:scale-105 group-hover:bg-[#1D4ED8]">
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Play Video</span>
            </span>
          </span>
        </button>
      )}
    </div>
  );
};
