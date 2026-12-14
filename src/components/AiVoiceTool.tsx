import React from 'react';
import { ExternalLink, Mic } from 'lucide-react';
import { REFERRAL_URLS } from '../utils/referralLinks';

export const AiVoiceTool: React.FC = () => (
  <section aria-labelledby="ai-voice-heading" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
      <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white" aria-hidden="true">
        <Mic className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1 space-y-2">
        <h2 id="ai-voice-heading" className="font-display text-xl font-bold text-slate-900">
          Try an AI voice tool: ElevenLabs
        </h2>
        <p className="text-sm leading-relaxed text-slate-600">
          ElevenLabs is an AI tool that turns written text into spoken audio. It is a hands-on way to learn how AI voices work, for example to hear a lesson read aloud or to add narration to a video. Plans, limits and supported languages change, so check its own pricing page before you sign up.
        </p>
        <p className="text-sm leading-relaxed text-slate-600">
          Safety reminder: only clone or imitate a voice with the speaker&apos;s clear permission, and do not use AI voices to mislead people.
        </p>
        <a
          href={REFERRAL_URLS.elevenlabs}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
        >
          Visit ElevenLabs <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <p className="text-xs text-slate-500">
          This is a referral link. We may earn a reward if you sign up through it, at no cost to you. We do not promise any results or income from using the tool.
        </p>
      </div>
    </div>
  </section>
);
