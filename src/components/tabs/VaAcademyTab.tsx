/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  GraduationCap,
  Layers,
  ListChecks,
  Play,
  PlayCircle,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import type { CareerToolId } from '../../utils/careerPrepTemplates';
import { AdBanner } from '../AdBanner';
import { HilltopBanner } from '../HilltopBanner';

export type CurriculumTrackId = 'ai-agent-builder' | 'funnel-builder';

export type VaCategory =
  | 'All VA Tracks'
  | 'Executive & Admin VA'
  | 'AI-Powered VA Tools'
  | 'Client Outreach & Discovery Calls'
  | 'E-Commerce & Social VA'
  | '✨ AI Agent Builder'
  | '✨ Funnel Builder';

interface CompanionArticle {
  readTime: string;
  overview: string;
  steps: [string, string, string, string];
  takeaway: string;
}

interface VaVideo {
  id: string;
  title: string;
  speaker: string;
  category:
    | 'Executive & Admin VA'
    | 'AI-Powered VA Tools'
    | 'Client Outreach & Discovery Calls'
    | 'E-Commerce & Social VA';
  youtubeId: string;
  duration: string;
  summary: string;
  studyNotes: string[];
  checklist: string[];
  article: CompanionArticle;
}

export interface TrackLesson {
  id: string;
  number: number;
  title: string;
  duration: string;
  focus: string;
  youtubeId: string;
  videoTitle: string;
  videoSpeaker: string;
  studyNotes: string[];
  checklist: string[];
  article: CompanionArticle;
}

export interface TrackModule {
  id: string;
  title: string;
  summary: string;
  lessons: TrackLesson[];
}

export interface CurriculumTrack {
  id: CurriculumTrackId;
  categoryTab: '✨ AI Agent Builder' | '✨ Funnel Builder';
  title: string;
  level: 'Advanced Level' | 'Intermediate Level';
  lessonCount: number;
  description: string;
  valueHook: string;
  ctaLabel: string;
  relatedCareerTool: CareerToolId;
  modules: TrackModule[];
}

interface VaGuide {
  id: string;
  title: string;
  subtitle: string;
  readTime: string;
  category: string;
  content: string[];
}

interface VaAcademyTabProps {
  externalTrackTrigger?: { trackId: CurriculumTrackId; nonce: number } | null;
}

const TRACK_PROGRESS_STORAGE_KEY = 'pa_va_academy_track_progress';

// Helper to create rich, lesson-specific study notes, checklists & Companion Study Articles
function createAgentLesson(
  id: string,
  number: number,
  title: string,
  duration: string,
  focus: string,
  youtubeId: string,
  videoTitle: string,
  videoSpeaker: string,
  moduleDomain: 'architecture' | 'tooling' | 'voice' | 'video' | 'delivery',
  specificDeliverable: string,
  specificPitfall: string
): TrackLesson {
  const domainStepsMap: Record<
    typeof moduleDomain,
    [string, string, string, string]
  > = {
    architecture: [
      `Define deterministic state boundaries for "${title}" so predictable commands execute locally before invoking an LLM.`,
      `Author concise system instructions with explicit output contracts, tone rules, and fallback behavior.`,
      `Budget context window tokens and session memory carefully to keep first-byte response latency under 600ms.`,
      `Verify edge cases across mobile, desktop, and offline sessions using repeatable prompt unit checks.`,
    ],
    tooling: [
      `Model strict TypeScript/JSON schemas for tool inputs and outputs inside "${title}".`,
      `Attach grounded business SOPs or knowledge chunks with explicit source citations to eliminate guesswork.`,
      `Route external model calls through a lightweight serverless worker so API keys never touch the browser.`,
      `Add human confirmation checkpoints and automated rubric evals across 25+ realistic user queries.`,
    ],
    voice: [
      `Configure clean browser Speech-to-Text or WebSocket audio capture with graceful permission fallbacks for "${title}".`,
      `Tune utterance cadence, speech-synthesis cancellation, and barge-in turn detection for natural pacing.`,
      `Pair voice replies with compact visual feedback (status dots, clickable action pills, and auto-minimize timers).`,
      `Test microphone behavior against background office noise and diverse regional accents before client launch.`,
    ],
    video: [
      `Capture compressed camera or screen-share frames efficiently over WebRTC for "${title}".`,
      `Pair live visual context with structured vision prompts so the agent points out exact UI controls.`,
      `Synchronize spoken explanations with interactive side-drawer cards so users can tap links mid-session.`,
      `Implement automatic audio-only bandwidth fallbacks whenever mobile connections fluctuate.`,
    ],
    delivery: [
      `Harden inputs against prompt injection and enforce strict rate caps for "${title}".`,
      `Instrument latency, intent-match rate, and user completion tracking to prove measurable client ROI.`,
      `Package fixed-scope pilot deliverables and recurring retainer tiers for $50–$85+/hr B2B contracts.`,
      `Hand off crisp SOP docs and short walkthrough videos so non-technical founders can manage prompts safely.`,
    ],
  };

  return {
    id,
    number,
    title,
    duration,
    focus,
    youtubeId,
    videoTitle,
    videoSpeaker,
    studyNotes: [
      focus,
      `Video pairing: ${videoTitle} (${videoSpeaker}) demonstrates real-world execution patterns.`,
      `Watch out for: ${specificPitfall}`,
    ],
    checklist: [
      `Implement ${specificDeliverable} cleanly inside your sandbox workspace.`,
      `Validate failure handling against ${specificPitfall.toLowerCase()}.`,
      'Document your architecture decision in 3 bullet points for client portfolio proof.',
    ],
    article: {
      readTime: '4 min study article',
      overview: `${title} focuses on ${focus.charAt(0).toLowerCase()}${focus.slice(1)} Paired with the "${videoTitle}" walkthrough by ${videoSpeaker}, this lesson bridges foundational AI agent theory and production client deployment so your assistant remains fast, predictable, and verifiable.`,
      steps: domainStepsMap[moduleDomain],
      takeaway: `Client-ready deliverable: ship ${specificDeliverable} while guarding against ${specificPitfall.toLowerCase()}—giving B2B clients reliable automation you can bill at $50–$85+/hr.`,
    },
  };
}

function createFunnelLesson(
  id: string,
  number: number,
  title: string,
  duration: string,
  focus: string,
  youtubeId: string,
  videoTitle: string,
  videoSpeaker: string,
  moduleDomain: 'positioning' | 'copy' | 'checkout' | 'analytics',
  specificDeliverable: string,
  specificMetric: string
): TrackLesson {
  const domainStepsMap: Record<
    typeof moduleDomain,
    [string, string, string, string]
  > = {
    positioning: [
      `Clarify a single high-intent visitor outcome for "${title}" before placing secondary links or distractions.`,
      `Structure above-the-fold typography, contrast, and primary CTA buttons inside clean white/slate SaaS cards.`,
      `Pair verifiable proof (metrics, testimonials, or short product demos) right beside conversion triggers.`,
      `Inspect the mobile thumb zone at 375px width to verify zero horizontal scroll and effortless tap targets.`,
    ],
    copy: [
      `Apply Problem-Agitate-Solve framing tailored to "${title}" so prospects immediately recognize their bottleneck.`,
      `Anchor value transparently using clear tier comparisons and objection-handling FAQ accordions.`,
      `Add low-friction qualification inputs or interactive assistants to capture qualified lead context.`,
      `Eliminate layout shift and heavy scripts to maintain crisp Core Web Vitals on paid or organic traffic.`,
    ],
    checkout: [
      `Connect streamlined checkout or verified payment submission flows for "${title}" with zero friction.`,
      `Design ethical post-purchase order bumps and immediate onboarding checklists on the thank-you view.`,
      `Configure a 5-step welcome and case-study email sequence to recover unconverted or hesitant leads.`,
      `Sync lead statuses cleanly into your CRM pipeline or webhook automation for instant follow-up.`,
    ],
    analytics: [
      `Instrument click-through, opt-in, and checkout completion milestones for "${title}".`,
      `Run focused single-variable headline or CTA tests to isolate measurable conversion lifts.`,
      `Package pre-launch QA audits and landing-page teardowns into repeatable freelance retainer offers.`,
      `Verify payment confirmation, mobile rendering, and tracking pixels end-to-end prior to launch.`,
    ],
  };

  return {
    id,
    number,
    title,
    duration,
    focus,
    youtubeId,
    videoTitle,
    videoSpeaker,
    studyNotes: [
      focus,
      `Video pairing: ${videoTitle} (${videoSpeaker}) walks through live page structure and flow logic.`,
      `Benchmark target: optimize ${specificMetric} across desktop and mobile viewports.`,
    ],
    checklist: [
      `Build and preview ${specificDeliverable} using clean light-SaaS spacing.`,
      `Audit ${specificMetric} with at least one end-to-end mobile walkthrough.`,
      'Save your reusable funnel block or email template in your workspace toolkit.',
    ],
    article: {
      readTime: '4 min study article',
      overview: `${title} breaks down how to ${focus.charAt(0).toLowerCase()}${focus.slice(1)} Alongside the "${videoTitle}" session by ${videoSpeaker}, this guide helps you turn cold visitors into booked client calls, digital product buyers, or qualified SaaS signups.`,
      steps: domainStepsMap[moduleDomain],
      takeaway: `Execution milestone: ship ${specificDeliverable} and monitor ${specificMetric}—turning high-converting funnel architecture into $1,500–$4,000 freelance projects or micro-SaaS launches.`,
    },
  };
}

export const FEATURED_CURRICULUM_TRACKS: CurriculumTrack[] = [
  {
    id: 'ai-agent-builder',
    categoryTab: '✨ AI Agent Builder',
    title: 'AI Agent Builder',
    level: 'Advanced Level',
    lessonCount: 37,
    description: 'Build chat, voice, and live video AI agents for businesses.',
    valueHook:
      'High-demand B2B skill—build custom assistants like Zaragosa for high-paying remote clients ($50–$85+/hr roles).',
    ctaLabel: 'Start 37-Lesson Track →',
    relatedCareerTool: 'resume',
    modules: [
      {
        id: 'agent-m1',
        title: 'Module 1: Agent Architecture & System Instructions',
        summary:
          'Design reliable agent loops, deterministic state machines, and B2B copilot personas.',
        lessons: [
          createAgentLesson('aa-1', 1, 'Anatomy of a Production B2B AI Copilot', '14 min', 'Understand router-first vs. LLM-only execution and latency budgets.', 'Zqno_vux6d8', 'AI agents explained: Build your first agent in 8 minutes', 'Google Cloud Tech', 'architecture', 'a router-first copilot state diagram', 'unbounded LLM round-trips on simple navigation commands'),
          createAgentLesson('aa-2', 2, 'Zero-Cost Local Intent Routing Patterns', '18 min', 'Eliminate redundant API calls with deterministic command matching.', 'bTMPwUgLZf0', 'Build an AI Agent From Scratch in Python - Tutorial for Beginners', 'Tech With Tim', 'architecture', 'a deterministic local intent router function', 'ambiguous keyword overlap between similar workspace tabs'),
          createAgentLesson('aa-3', 3, 'Designing Strict System Instructions & Guardrails', '16 min', 'Constrain tone, output length, and safe action boundaries.', '8ib4Qnh2HFE', 'Full AI Prompting Course with Andrew Ng', 'DeepLearning.AI', 'architecture', 'a production 2-sentence copilot system instruction', 'verbose multi-paragraph agent replies that crowd small drawers'),
          createAgentLesson('aa-4', 4, 'Context Window Budgeting & Session Memory', '19 min', 'Keep multi-turn state compact and fast across long user workflows.', 'bTMPwUgLZf0', 'Build an AI Agent From Scratch in Python - Tutorial for Beginners', 'Tech With Tim', 'architecture', 'a sliding-window conversation state buffer', 'untrimmed message arrays inflating token cost and latency'),
          createAgentLesson('aa-5', 5, 'Structured JSON Output Contracts with TypeScript', '21 min', 'Enforce typed action tags like suggestedPage alongside replies.', 'oQw3MauKik8', 'Google AI Studio Mastery: Structured Outputs & Gemini API', 'proflead', 'architecture', 'a typed JSON response schema with suggestedPage tags', 'unvalidated free-form strings breaking UI action buttons'),
          createAgentLesson('aa-6', 6, 'Time-Zone & Device-Aware Greeting Engines', '12 min', 'Adapt copilot onboarding cleanly across desktop, mobile, and PWA.', '_ZvnD73m40o', 'Prompt Engineering Tutorial – Master LLM Responses', 'freeCodeCamp.org', 'architecture', 'a timezone-aware greeting helper with one-time mobile tips', 'repeating onboarding banners on every page reload'),
          createAgentLesson('aa-7', 7, 'Graceful Fallbacks & Edge-Case Recovery', '15 min', 'Handle offline workers, rate limits, and ambiguous user prompts.', 'Zqno_vux6d8', 'AI agents explained: Build your first agent in 8 minutes', 'Google Cloud Tech', 'architecture', 'a resilient offline-safe fallback reply with manual shortcuts', 'silent UI freezes when an upstream worker times out'),
        ],
      },
      {
        id: 'agent-m2',
        title: 'Module 2: Tool Calling, Function Execution & RAG',
        summary:
          'Connect agents to live web apps, APIs, and grounded knowledge bases without hallucinations.',
        lessons: [
          createAgentLesson('aa-8', 8, 'Function Calling Schemas for Web Navigation & Modals', '20 min', 'Trigger client routes, drawers, and prep kits from natural language.', 'Zqno_vux6d8', 'AI agents explained: Build your first agent in 8 minutes', 'Google Cloud Tech', 'tooling', 'typed callback hooks wiring copilot commands to app tabs', 'navigating away before the user reads the confirmation toast'),
          createAgentLesson('aa-9', 9, 'Building Hybrid Q&A + Action Button Responses', '17 min', 'Pair concise 2-sentence advice with one-tap deep links.', '8ib4Qnh2HFE', 'Full AI Prompting Course with Andrew Ng', 'DeepLearning.AI', 'tooling', 'hybrid Q&A response cards with one-tap action pills', 'auto-minimizing the drawer when a user only asked a how-to question'),
          createAgentLesson('aa-10', 10, 'Chunking & Embedding Business Knowledge Bases', '22 min', 'Structure SOPs, pricing sheets, and FAQs for high recall.', '_ZvnD73m40o', 'Prompt Engineering Tutorial – Master LLM Responses', 'freeCodeCamp.org', 'tooling', 'clean semantic document chunks with metadata headers', 'oversized chunks diluting retrieval precision on pricing queries'),
          createAgentLesson('aa-11', 11, 'Citation Grounding & Hallucination Prevention', '18 min', 'Force strict source verification and fallback responses.', '_ZvnD73m40o', 'Prompt Engineering Tutorial – Master LLM Responses', 'freeCodeCamp.org', 'tooling', 'citation-locked RAG prompt constraints', 'letting the model invent unsupported URLs or pay rates'),
          createAgentLesson('aa-12', 12, 'Serverless Proxy Workers on Cloudflare & Edge', '24 min', 'Keep API keys server-side behind lightweight CORS-safe endpoints.', '0iyLURrWIgQ', 'Real-Time Messaging & Edge Gateway Architecture', 'Aced (Exponent)', 'tooling', 'a server-side API proxy route keeping secrets off the client', 'exposing private API credentials in frontend bundle code'),
          createAgentLesson('aa-13', 13, 'Streaming Token Responses in React UIs', '19 min', 'Render progressive typing states without layout shift.', '0iyLURrWIgQ', 'Real-Time Messaging & Edge Gateway Architecture', 'Aced (Exponent)', 'tooling', 'an auto-scrolling message viewport without jitter', 're-rendering the entire chat tree on every incoming chunk'),
          createAgentLesson('aa-14', 14, 'Multi-Step Tool Verification & Undo Safety', '16 min', 'Require confirmation before destructive or billing actions.', 'bTMPwUgLZf0', 'Build an AI Agent From Scratch in Python - Tutorial for Beginners', 'Tech With Tim', 'tooling', 'a confirmation step for sensitive tool invocations', 'executing irreversible mutations directly from noisy speech input'),
          createAgentLesson('aa-15', 15, 'Automated Rubric Evals for Agent Accuracy', '23 min', 'Test intent routing precision across 50+ real user queries.', '8ib4Qnh2HFE', 'Full AI Prompting Course with Andrew Ng', 'DeepLearning.AI', 'tooling', 'a 50-query regression test suite for command routing', 'shipping prompt edits without verifying existing shortcut accuracy'),
        ],
      },
      {
        id: 'agent-m3',
        title: 'Module 3: Real-Time Voice & Conversational Audio Agents',
        summary:
          'Build low-latency browser speech recognition, natural TTS replies, and hands-free mobile flows.',
        lessons: [
          createAgentLesson('aa-16', 16, 'Web Speech API: STT Capture & Permission Handling', '18 min', 'Implement clean mic states, error notices, and browser fallbacks.', 'Ym6jT4Z3ydY', 'I Built an AI Voice Agent in 30 Minutes (STT, TTS, VAD, LiveKit)', 'codebasics', 'voice', 'cross-browser speech capture with friendly mic-denied recovery', 'failing silently on browsers without Web Speech API support'),
          createAgentLesson('aa-17', 17, 'Natural Speech Synthesis & Interruptible Audio Queues', '16 min', 'Manage utterance cancellation, mute toggles, and cadence.', 'qx6S7EadjeM', 'How to Create Your Own AI Voice Agent (Step-by-Step)', 'Kunal Kushwaha', 'voice', 'an interruptible TTS controller synced with a mute button', 'overlapping audio utterances when users tap quick shortcuts rapidly'),
          createAgentLesson('aa-18', 18, 'Barge-In & Turn-Taking Detection for Voice Assistants', '21 min', 'Detect end-of-utterance cleanly without awkward delays.', 'hDKBREokidU', 'Python AI Voice Agent Tutorial (Deepgram, Twilio, Function Calling)', 'Tech With Tim', 'voice', 'VAD end-of-turn thresholds tuned for natural conversation', 'cutting off speakers mid-sentence during brief thinking pauses'),
          createAgentLesson('aa-19', 19, 'Low-Latency Gemini Live API WebSocket Streaming', '26 min', 'Stream bidirectional PCM audio for natural voice conversations.', 'oQw3MauKik8', 'Google AI Studio Mastery: Gemini API & Prototyping', 'proflead', 'voice', 'a bidirectional WebSocket audio streaming client', 'buffering full audio files before playback and creating 3-second lag'),
          createAgentLesson('aa-20', 20, 'Acoustic Echo & Background Noise Calibration', '14 min', 'Optimize mobile microphone input in real office environments.', 'Ym6jT4Z3ydY', 'I Built an AI Voice Agent in 30 Minutes (STT, TTS, VAD, LiveKit)', 'codebasics', 'voice', 'echo-safe mic gating and noise calibration guidelines', 'speaker output feeding back into the live microphone loop'),
          createAgentLesson('aa-21', 21, 'Hands-Free Mobile & PWA Voice UX Patterns', '15 min', 'Design auto-minimize timers so voice replies finish smoothly.', 'qx6S7EadjeM', 'How to Create Your Own AI Voice Agent (Step-by-Step)', 'Kunal Kushwaha', 'voice', 'an 800ms post-command minimize delay preserving spoken audio', 'canceling speechSynthesis on drawer minimize cleanup'),
          createAgentLesson('aa-22', 22, 'Voice Booking & Lead Qualification Workflows', '22 min', 'Capture caller intent, email, and calendar slots conversationally.', 'hDKBREokidU', 'Python AI Voice Agent Tutorial (Deepgram, Twilio, Function Calling)', 'Tech With Tim', 'voice', 'a voice-to-CRM qualification slot extractor', 'forgetting to confirm spelled email addresses aloud'),
          createAgentLesson('aa-23', 23, 'Testing Accent Robustness & Phonetic Command Aliases', '17 min', 'Expand keyword matching for diverse global speakers.', 'Ym6jT4Z3ydY', 'I Built an AI Voice Agent in 30 Minutes (STT, TTS, VAD, LiveKit)', 'codebasics', 'voice', 'phonetic alias tables for tool names like Zaragosa and RLHF', 'relying on exact single-word spellings from STT transcripts'),
        ],
      },
      {
        id: 'agent-m4',
        title: 'Module 4: Live Video & Multimodal Interactive Agents',
        summary:
          'Combine live camera frames, screen sharing, and real-time AI guidance for enterprise workflows.',
        lessons: [
          createAgentLesson('aa-24', 24, 'Capturing Camera & Screen Frames with WebRTC', '21 min', 'Sample compressed video frames efficiently in the browser.', 'jPKTo1iGQiE', 'High-Throughput Video & Distributed Streaming Architecture', 'NeetCode', 'video', 'a throttled 1-FPS WebRTC canvas frame sampler', 'streaming uncompressed 60-FPS frames and saturating user bandwidth'),
          createAgentLesson('aa-25', 25, 'Multimodal Vision Prompts for Live UI Walkthroughs', '23 min', 'Let agents read user screens and point out exact buttons.', 'oQw3MauKik8', 'Google AI Studio Mastery: Gemini API & Multimodal Workflows', 'proflead', 'video', 'a screen-aware vision prompt identifying active UI controls', 'hallucinating button labels that are scrolled out of frame'),
          createAgentLesson('aa-26', 26, 'Real-Time Video Avatar & Lip-Sync Integration Basics', '25 min', 'Pair synthesized audio streams with responsive visual avatars.', 'jPKTo1iGQiE', 'High-Throughput Video & Distributed Streaming Architecture', 'NeetCode', 'video', 'a synchronized audio-visual avatar playback pipeline', 'audio-to-video frame drift on slower mobile GPUs'),
          createAgentLesson('aa-27', 27, 'Synchronizing Visual Cards Alongside Live Video Calls', '18 min', 'Push clickable links and summaries into a side drawer.', '0iyLURrWIgQ', 'Real-Time Messaging & Interactive Session Architecture', 'Aced (Exponent)', 'video', 'a split-screen drawer syncing clickable cards with video guidance', 'blurring or blocking the workspace view behind a full-screen modal'),
          createAgentLesson('aa-28', 28, 'Handling Bandwidth Drops & Audio-Only Fallbacks', '16 min', 'Preserve session continuity when mobile networks fluctuate.', '0iyLURrWIgQ', 'Real-Time Messaging & Edge Gateway Architecture', 'Aced (Exponent)', 'video', 'automatic video-to-audio downgrade on packet loss', 'dropping the active session state when video tracks pause'),
          createAgentLesson('aa-29', 29, 'Document & Resume Screening Over Live Camera/PDFs', '20 min', 'Extract structured feedback from uploaded portfolios in seconds.', 'Zqno_vux6d8', 'AI agents explained: Build your first agent in 8 minutes', 'Google Cloud Tech', 'video', 'a multimodal resume rubric reviewer with STAR gap checks', 'ignoring illegible scan contrast without asking for clearer text'),
          createAgentLesson('aa-30', 30, 'Interactive Onboarding Demos for SaaS Products', '19 min', 'Turn static help docs into guided multimodal walkthroughs.', 'oQw3MauKik8', 'Google AI Studio Mastery: Gemini API & Prototyping', 'proflead', 'video', 'a guided onboarding agent routing users across live tools', 'forcing users through rigid linear tours instead of intent jumps'),
        ],
      },
      {
        id: 'agent-m5',
        title: 'Module 5: Client Delivery, Security & $50–$85+/hr B2B Contracts',
        summary:
          'Package, secure, price, and hand off custom AI agents to high-paying remote engineering & automation clients.',
        lessons: [
          createAgentLesson('aa-31', 31, 'Prompt Injection Defense & Input Sanitization', '18 min', 'Isolate untrusted inputs and lock tool-execution scopes.', '8ib4Qnh2HFE', 'Full AI Prompting Course with Andrew Ng', 'DeepLearning.AI', 'delivery', 'XML-delimited prompt boundaries and strict tool allowlists', 'concatenating raw user input directly into privileged instructions'),
          createAgentLesson('aa-32', 32, 'Client-Side Cost Controls, Caching & Quota Caps', '17 min', 'Keep inference bills predictable with local command routing.', '_ZvnD73m40o', 'Prompt Engineering Tutorial – Master LLM Responses', 'freeCodeCamp.org', 'delivery', 'a local-first command tier plus per-session rate caps', 'leaving unthrottled fallback endpoints open to automated scraping'),
          createAgentLesson('aa-33', 33, 'Observability: Latency, Match Rate & CSAT Logging', '19 min', 'Prove agent ROI to stakeholders using clean metrics.', 'hDKBREokidU', 'Python AI Voice Agent Tutorial (Deepgram, Twilio, Function Calling)', 'Tech With Tim', 'delivery', 'an anonymized telemetry dashboard tracking intent match rates', 'logging sensitive user PII alongside prompt evaluation traces'),
          createAgentLesson('aa-34', 34, 'Scoping $50–$85+/hr AI Agent Proposals & Milestones', '22 min', 'Structure fixed-scope pilots and monthly retainer tiers.', 'qx6S7EadjeM', 'How to Create Your Own AI Voice Agent (Step-by-Step)', 'Kunal Kushwaha', 'delivery', 'a 2-week paid pilot scope + monthly maintenance retainer sheet', 'quoting open-ended builds without clear acceptance criteria'),
          createAgentLesson('aa-35', 35, 'White-Label Deployment on Vercel, Cloudflare & Custom Domains', '20 min', 'Ship production copilot widgets without breaking existing AdSense/UI.', 'jPKTo1iGQiE', 'High-Throughput Video & Distributed Streaming Architecture', 'NeetCode', 'delivery', 'safe viewport positioning clearing bottom PWA and ad banners', 'overlapping fixed bottom widgets with mobile navigation or ads'),
          createAgentLesson('aa-36', 36, 'Writing Client Handoff Docs & Team Training Videos', '14 min', 'Deliver crisp SOPs so non-technical founders can manage prompts.', 'bTMPwUgLZf0', 'Build an AI Agent From Scratch in Python - Tutorial for Beginners', 'Tech With Tim', 'delivery', 'a client handoff playbook with prompt update checklists', 'delivering code repositories without non-technical admin instructions'),
          createAgentLesson('aa-37', 37, 'Capstone: Build & Ship a Full Zaragosa-Style Site Copilot', '32 min', 'Assemble voice, text, multi-page routing, and Gemini fallback end-to-end.', 'Zqno_vux6d8', 'AI agents explained: Build your first agent in 8 minutes', 'Google Cloud Tech', 'delivery', 'a complete voice-and-text site copilot with structured follow-ups', 'forgetting responsive mobile drawer height and safe bottom padding'),
        ],
      },
    ],
  },
  {
    id: 'funnel-builder',
    categoryTab: '✨ Funnel Builder',
    title: 'Funnel Builder',
    level: 'Intermediate Level',
    lessonCount: 23,
    description: 'Learn how to build landing pages and sales funnels.',
    valueHook:
      'Convert traffic into leads, launch micro-SaaS tools, and win freelance client projects.',
    ctaLabel: 'Start 23-Lesson Track →',
    relatedCareerTool: 'email',
    modules: [
      {
        id: 'funnel-m1',
        title: 'Module 1: Offer Positioning & High-Converting Landing Pages',
        summary:
          'Clarify your value proposition, above-the-fold hierarchy, and lead capture hooks.',
        lessons: [
          createFunnelLesson('fb-1', 1, 'Funnel Anatomy: Cold Traffic to Paid Conversion', '14 min', 'Map awareness stages and single-goal page focus.', 'YenARtK6cUE', 'Sales Funnel Landing Page Tutorial for Beginners (Step-by-Step)', 'Tutorials with Jordan', 'positioning', 'a 4-stage funnel map from cold click to checkout', 'landing page bounce rate & hero CTA click-through rate'),
          createFunnelLesson('fb-2', 2, 'Crafting Above-the-Fold Hero Headlines That Convert', '16 min', 'Pair clear outcomes with zero-friction primary CTAs.', 'grEpanRXp94', 'How to Build a Sales Funnel: Complete Guide for Creators', 'Zenler', 'positioning', '3 outcome-driven hero headline + subheadline variants', 'above-the-fold CTA engagement rate'),
          createFunnelLesson('fb-3', 3, 'Designing Irresistible Lead Magnets & Interactive Tools', '18 min', 'Use free calculators and templates to capture qualified leads.', 'Oq86E5cb6oI', 'How To Create A Sales Funnel For FREE: Step-by-Step Tutorial', 'Gillian Perkins', 'positioning', 'an interactive calculator or checklist lead magnet page', 'visitor-to-opt-in conversion percentage'),
          createFunnelLesson('fb-4', 4, 'Clean Light SaaS Visual Hierarchy & Spacing Systems', '15 min', 'Build immediate trust with crisp white cards and slate contrast.', 'kCoYDR26eKY', 'Systeme.io Sales Funnel Tutorial: Building a Landing Page', 'Business Solution', 'positioning', 'a balanced white-and-slate card hierarchy using royal-blue CTAs', 'visual scannability and scroll depth past section 2'),
          createFunnelLesson('fb-5', 5, 'Social Proof Architecture: Logos, Metrics & Video Spotlights', '17 min', 'Place verifiable proof right beside high-intent CTA buttons.', 'YenARtK6cUE', 'Sales Funnel Landing Page Tutorial for Beginners (Step-by-Step)', 'Tutorials with Jordan', 'positioning', 'a verified partner logo marquee and spotlight proof strip', 'checkout trust and social-proof assisted conversions'),
          createFunnelLesson('fb-6', 6, 'Mobile-First Thumb Zone Layout & Sticky CTAs', '14 min', 'Eliminate horizontal overflow and cramped forms on phones.', 'kCoYDR26eKY', 'Systeme.io Sales Funnel Tutorial: Building a Landing Page', 'Business Solution', 'positioning', 'a thumb-friendly mobile landing layout with 44px+ buttons', 'mobile form completion vs. desktop parity'),
        ],
      },
      {
        id: 'funnel-m2',
        title: 'Module 2: Persuasive Copywriting & Interactive Qualification',
        summary:
          'Write objection-handling copy, transparent pricing tiers, and interactive quizzes.',
        lessons: [
          createFunnelLesson('fb-7', 7, 'Problem-Agitate-Solve Copy Frameworks for Tech & AI', '16 min', 'Speak directly to remote founders and hiring managers.', '8ib4Qnh2HFE', 'Full AI Prompting Course: Systematic Copy Workflows', 'DeepLearning.AI', 'copy', 'a PAS landing section drafted with customer-voice specifics', 'scroll-to-CTA conversion rate'),
          createFunnelLesson('fb-8', 8, 'Structuring 3-Tier Pricing Tables That Anchor Value', '19 min', 'Contrast Free, Featured ($79), and Spotlight ($249) packages cleanly.', 'grEpanRXp94', 'How to Build a Sales Funnel: Complete Guide for Creators', 'Zenler', 'copy', 'a 3-tier transparent pricing table highlighting the core tier', 'tier selection distribution & average order value'),
          createFunnelLesson('fb-9', 9, 'Multi-Step Quiz & Self-Segmentation Forms', '18 min', 'Boost completion rates by starting with low-friction choices.', 'kCoYDR26eKY', 'Systeme.io Sales Funnel Tutorial: Building a Landing Page', 'Business Solution', 'copy', 'a 3-question segmentation flow before email capture', 'multi-step form completion rate'),
          createFunnelLesson('fb-10', 10, 'Handling Pricing Objections with Transparent FAQ Accordions', '13 min', 'Answer turnaround time, refund, and deliverable questions proactively.', 'YenARtK6cUE', 'Sales Funnel Landing Page Tutorial for Beginners (Step-by-Step)', 'Tutorials with Jordan', 'copy', 'a 5-item objection-busting FAQ accordion near checkout', 'pre-checkout support inquiries and cart abandonment'),
          createFunnelLesson('fb-11', 11, 'Integrating Copilot Assistants into Sales Pages', '17 min', 'Let visitors ask pre-purchase questions without leaving the funnel.', 'oQw3MauKik8', 'Google AI Studio Mastery: Embedding Smart Assistants', 'proflead', 'copy', 'an embedded Q&A copilot widget routing visitors to packages', 'assisted lead conversion rate'),
          createFunnelLesson('fb-12', 12, 'Speed Optimization & Core Web Vitals for Ad Traffic', '15 min', 'Ensure sub-second landing loads to lower paid CPA.', 'Oq86E5cb6oI', 'How To Create A Sales Funnel For FREE: Step-by-Step Tutorial', 'Gillian Perkins', 'copy', 'lazy-loaded media embeds and zero-blocking CSS bundles', 'Largest Contentful Paint (LCP) under 1.5s'),
        ],
      },
      {
        id: 'funnel-m3',
        title: 'Module 3: Checkout Flows, Automated Follow-Ups & Upsells',
        summary:
          'Connect PayPal/Stripe checkouts, verification steps, and automated lead nurturing.',
        lessons: [
          createFunnelLesson('fb-13', 13, 'Direct Checkout Links vs. Embedded Payment Modals', '16 min', 'Verify PayPal transaction IDs cleanly without checkout drop-off.', 'Oq86E5cb6oI', 'How To Create A Sales Funnel For FREE: Step-by-Step Tutorial', 'Gillian Perkins', 'checkout', 'a verified PayPal checkout modal with instant confirmation', 'checkout initiation-to-completion rate'),
          createFunnelLesson('fb-14', 14, 'Order Bumps & One-Click Post-Purchase Upgrades', '18 min', 'Increase average order value ethically with relevant add-ons.', 'grEpanRXp94', 'How to Build a Sales Funnel: Complete Guide for Creators', 'Zenler', 'checkout', 'a complementary spotlight add-on offer after primary selection', 'post-purchase upsell attach rate'),
          createFunnelLesson('fb-15', 15, 'High-Converting Thank-You Pages & Onboarding Checklists', '14 min', 'Turn buyers into repeat advocates immediately after payment.', 'YenARtK6cUE', 'Sales Funnel Landing Page Tutorial for Beginners (Step-by-Step)', 'Tutorials with Jordan', 'checkout', 'a structured post-checkout next-steps onboarding card', 'customer activation within 24 hours'),
          createFunnelLesson('fb-16', 16, '5-Part Automated Welcome & Case-Study Email Sequences', '20 min', 'Nurture unconverted leads back to booking or checkout.', '8ib4Qnh2HFE', 'Full AI Prompting Course: Automated Email Sequences', 'DeepLearning.AI', 'checkout', 'a 5-email follow-up sequence in Career Studio / CRM', 'email reply rate and 7-day lead recovery'),
          createFunnelLesson('fb-17', 17, 'Booking Calendar Funnels for Freelance Discovery Calls', '15 min', 'Pre-qualify budget and timeline before calls hit your calendar.', 'kCoYDR26eKY', 'Systeme.io Sales Funnel Tutorial: Building a Landing Page', 'Business Solution', 'checkout', 'a pre-call qualification intake + calendar embed flow', 'qualified discovery-call show rate'),
          createFunnelLesson('fb-18', 18, 'Connecting CRM Pipelines (GoHighLevel & Webhooks)', '21 min', 'Track every lead from landing page click to closed deal.', 'Oq86E5cb6oI', 'How To Create A Sales Funnel For FREE: Step-by-Step Tutorial', 'Gillian Perkins', 'checkout', 'a stage-based CRM pipeline with automated lead alerts', 'speed-to-lead response time'),
        ],
      },
      {
        id: 'funnel-m4',
        title: 'Module 4: Conversion Analytics, Micro-SaaS Launches & Client Work',
        summary:
          'Measure funnel bottlenecks, run practical A/B tests, and package funnel builds for clients.',
        lessons: [
          createFunnelLesson('fb-19', 19, 'Tracking Funnel Drop-Off: CTR, Opt-In & Checkout Rates', '16 min', 'Diagnose whether traffic, copy, or pricing needs fixing first.', 'grEpanRXp94', 'How to Build a Sales Funnel: Complete Guide for Creators', 'Zenler', 'analytics', 'a step-by-step funnel conversion diagnostic sheet', 'stage-to-stage drop-off ratio'),
          createFunnelLesson('fb-20', 20, 'Running High-Impact Headline & CTA Split Tests', '15 min', 'Test one bold hypothesis at a time for clear conversion lifts.', 'YenARtK6cUE', 'Sales Funnel Landing Page Tutorial for Beginners (Step-by-Step)', 'Tutorials with Jordan', 'analytics', 'an A/B test log comparing value-prop headlines', 'statistically clear CTA lift percentage'),
          createFunnelLesson('fb-21', 21, 'Launching Micro-SaaS & Digital Product Waitlist Funnels', '18 min', 'Validate demand with real deposits before over-building.', 'oQw3MauKik8', 'Google AI Studio Mastery: Rapid SaaS Prototyping', 'proflead', 'analytics', 'a waitlist-to-early-access landing page with pre-order CTA', 'waitlist-to-paid validation rate'),
          createFunnelLesson('fb-22', 22, 'Packaging & Pricing Freelance Funnel Audits for Clients', '19 min', 'Turn teardown Looms into $1,500–$4,000 landing page retainers.', 'Oq86E5cb6oI', 'How To Create A Sales Funnel For FREE: Step-by-Step Tutorial', 'Gillian Perkins', 'analytics', 'a 5-minute client teardown pitch & retainer proposal', 'outreach-to-retainer close rate'),
          createFunnelLesson('fb-23', 23, 'Capstone: Launch & QA Your Live Lead-to-Checkout Funnel', '25 min', 'Audit mobile responsiveness, payment verification, and analytics end-to-end.', 'grEpanRXp94', 'How to Build a Sales Funnel: Complete Guide for Creators', 'Zenler', 'analytics', 'a QA-verified production funnel ready for live traffic', 'end-to-end visitor-to-customer conversion'),
        ],
      },
    ],
  },
];

const CORE_VA_CATEGORIES: Array<
  | 'All VA Tracks'
  | 'Executive & Admin VA'
  | 'AI-Powered VA Tools'
  | 'Client Outreach & Discovery Calls'
  | 'E-Commerce & Social VA'
> = [
  'All VA Tracks',
  'Executive & Admin VA',
  'AI-Powered VA Tools',
  'Client Outreach & Discovery Calls',
  'E-Commerce & Social VA',
];

const VA_VIDEOS: VaVideo[] = [
  {
    id: 'va-vid-1',
    title: 'How to Become a Virtual Assistant with No Experience (Complete Beginner Checklist)',
    speaker: 'Sarah Jenkins • Remote Executive VA Agency Lead',
    category: 'Executive & Admin VA',
    youtubeId: 'Mf2rWWxzoe4',
    duration: '22 min',
    summary:
      'A step-by-step roadmap for absolute beginners to set up their remote VA profile, identify high-demand skills, and land their first client.',
    studyNotes: [
      'Transitioning transferable administrative & communication skills into professional VA offerings.',
      'Setting up a high-converting portfolio without prior formal corporate VA experience.',
      'Avoiding low-paying gig platforms in favor of direct outreach and warm networking.',
    ],
    checklist: [
      'Inventory your current administrative & tech strengths.',
      'Build a clean 1-page Notion portfolio or landing page.',
      'Draft your initial outreach message template.',
    ],
    article: {
      readTime: '4 min study article',
      overview:
        'Breaking into high-trust remote Virtual Assistance starts by reframing your existing coordination, writing, and scheduling background as measurable founder leverage rather than entry-level clerical help.',
      steps: [
        'Audit every tool you already use confidently (Google Workspace, Notion, Slack, Loom, Airtable) and group them into 3 clear client outcomes.',
        'Build a crisp one-page portfolio highlighting sample SOPs, mock inbox workflows, and a clear 15-minute intro booking link.',
        'Target growing remote founders directly via LinkedIn, Indie Hackers, and startup job boards instead of competing in low-rate bidding marketplaces.',
        'Lead every pitch with one specific bottleneck you noticed and offer a bounded 5-hour paid trial project.',
      ],
      takeaway:
        'Positioning yourself around concrete founder time-savings lets first-time VAs skip $5/hr gig tiers and start directly at $18–$30/hr.',
    },
  },
  {
    id: 'va-vid-2',
    title: 'Foundational Virtual Assistant Skills to Charge $30–$35/hr',
    speaker: 'Marcus Vance • Remote Operations Director',
    category: 'Executive & Admin VA',
    youtubeId: 'JVZ227_OWaU',
    duration: '28 min',
    summary:
      'Master the specialized technical stack and executive workflow management required to command $30 to $35+ per hour.',
    studyNotes: [
      'Moving beyond basic data entry to high-leverage calendar architecture and CRM administration.',
      'Mastering Google Workspace, Notion, Slack, and Airtable power workflows.',
      'Value-based pricing vs. hourly billing for remote contractors.',
    ],
    checklist: [
      'Audit your proficiency in modern workspace tools.',
      'Learn advanced calendar time-blocking principles.',
      'Create standard operating procedure (SOP) templates.',
    ],
    article: {
      readTime: '4 min study article',
      overview:
        'Commanding $30–$35+/hr requires owning entire operational loops—calendars, CRMs, vendor coordination, and recurring reporting—with minimal founder supervision.',
      steps: [
        'Standardize your core tech stack around Google Workspace, Notion databases, Slack async updates, and Airtable/CRM views.',
        'Document every recurring client task inside a clean SOP page with Loom walkthroughs so processes scale cleanly.',
        'Transition repetitive weekly check-ins into concise Friday KPI briefs that save executives hours of status meetings.',
        'Package bundled operational hours into transparent monthly retainers instead of open-ended ad-hoc billing.',
      ],
      takeaway:
        'Founders happily pay $30–$35+/hr for Chief-of-Staff reliability that eliminates daily micro-management.',
    },
  },
  {
    id: 'va-vid-3',
    title: 'Executive Inbox & Email Management Tutorial for Virtual Assistants',
    speaker: 'Elena Rostova • Executive Operations Lead',
    category: 'Executive & Admin VA',
    youtubeId: 'dPC7eo7AYwA',
    duration: '25 min',
    summary:
      'The ultimate blueprint for zeroing client inboxes daily, drafting ghost-written replies, and protecting executive focus time.',
    studyNotes: [
      'Implementing a 4-folder triage system (Action, Waiting, Reference, Archive).',
      'Drafting email responses matching your principal’s exact tone and voice.',
      'Handling urgent escalations and VIP filtering protocols.',
    ],
    checklist: [
      'Set up Gmail filters, labels, and VIP star rules.',
      'Draft template responses for 10 common inbound inquiries.',
      'Establish a daily 3-times-a-day inbox triage schedule.',
    ],
    article: {
      readTime: '4 min study article',
      overview:
        'Executive inbox management protects your principal’s attention by ensuring only high-signal decisions reach them while routine requests are resolved or drafted in advance.',
      steps: [
        'Configure a 4-label Gmail architecture: Action Needed (Founder), Waiting On Reply, Reference/Receipts, and Archived.',
        'Create automated filter rules that route newsletters, SaaS invoices, and automated notifications out of the primary inbox.',
        'Study 20 sent emails from your executive to mirror greeting style, sentence length, and sign-off tone in your drafts.',
        'Run structured morning, midday, and end-of-day triage sweeps with clear Slack pings only for true VIP escalations.',
      ],
      takeaway:
        'A reliable daily Inbox Zero routine consistently reclaims 6–10 hours of executive focus time every single week.',
    },
  },
  {
    id: 'va-vid-4',
    title: 'Client Calendar Management Walkthrough for Virtual Assistants',
    speaker: 'David Chen • Chief of Staff Mentor',
    category: 'Executive & Admin VA',
    youtubeId: 'ftI53fz6En0',
    duration: '20 min',
    summary:
      'How to manage complex multi-timezone executive calendars, prevent double-bookings, and enforce deep work blocks.',
    studyNotes: [
      'Configuring Calendly and Google Calendar scheduling rules across time zones.',
      'Defending founder focus time and blocking recurring strategy sessions.',
      'Handling last-minute rescheduling requests professionally.',
    ],
    checklist: [
      'Audit existing client calendar settings and buffer times.',
      'Establish core deep-work hours for your principal.',
      'Create a standard scheduling escalation checklist.',
    ],
    article: {
      readTime: '4 min study article',
      overview:
        'Strategic calendar architecture groups external calls cleanly while defending uninterrupted morning or deep-work blocks across global time zones.',
      steps: [
        'Color-code calendar blocks by energy type (Deep Work, External Sales, Internal Syncs, Personal/Travel Buffers).',
        'Enable automatic 15-minute recovery buffers and strict daily meeting caps inside Calendly or Cal.com.',
        'Double-check UTC/EST/PST/SGT timezone conversions before sending international calendar invites.',
        'Include agenda links, Zoom/Meet URLs, and 2-line attendee context inside every calendar invite description.',
      ],
      takeaway:
        'Protecting deep-work windows transforms fragmented founder weeks into predictable, high-output schedules.',
    },
  },
  {
    id: 'va-vid-5',
    title: 'AI & Automation Tools Every Virtual Assistant Needs',
    speaker: 'AI Operations Guild • Tech Masterclass',
    category: 'AI-Powered VA Tools',
    youtubeId: 'JgYeQTVzFOI',
    duration: '32 min',
    summary:
      'Leverage ChatGPT, Claude, Otter.ai, and Zapier automation connectors to double your daily output in half the time.',
    studyNotes: [
      'Using LLMs to draft executive correspondence and summarize lengthy meeting transcripts.',
      'Automating recurring handoffs with no-code Zapier/Make connectors.',
      'Maintaining rigorous data privacy and client confidentiality.',
    ],
    checklist: [
      'Build reusable prompt templates for email triaging.',
      'Configure automated meeting transcription summaries.',
      'Test secure password vault sharing practices.',
    ],
    article: {
      readTime: '4 min study article',
      overview:
        'Modern AI-powered VAs combine LLM drafting, automated meeting notes, and no-code Zapier/Make triggers to deliver agency-grade output solo.',
      steps: [
        'Connect meeting recorders (Otter.ai or Fireflies) to automatically extract Owners, Decisions, and Deadlines after every call.',
        'Set up Zapier or Make workflows linking signed invoices or forms directly to Slack alerts and Notion project cards.',
        'Maintain strict client confidentiality by scrubbing PII and keeping enterprise data out of public model training.',
        'Store your proven automation prompts in a reusable local snippet vault for zero-friction daily execution.',
      ],
      takeaway:
        'Cutting routine admin time in half lets you manage multiple high-value retainers without burnout.',
    },
  },
  {
    id: 'va-vid-6',
    title: 'Notion for Virtual Assistants: Client Command Centers & AI Workflows',
    speaker: 'Workspace Ops Academy',
    category: 'AI-Powered VA Tools',
    youtubeId: 'FfHB4z2eC-M',
    duration: '19 min',
    summary:
      'Build centralized Notion client hubs with relational task databases, meeting notes rollups, and automated SOP checklists.',
    studyNotes: [
      'Structuring a multi-client Notion dashboard without leaking confidential workspaces.',
      'Using Notion AI summaries to convert raw founder voice memos into assigned sprints.',
      'Creating reusable onboarding checklists for recurring client retainers.',
    ],
    checklist: [
      'Duplicate a clean Client Hub template with Task, SOP, and Asset databases.',
      'Configure weekly status rollup filters for client EOD reporting.',
      'Set granular workspace sharing permissions per client domain.',
    ],
    article: {
      readTime: '4 min study article',
      overview:
        'A clean Notion Command Center gives every founder one predictable home for tasks, meeting notes, brand assets, and SOP documentation.',
      steps: [
        'Create isolated top-level client spaces with three linked databases: Active Tasks, SOP Playbooks, and Meeting Recaps.',
        'Add filtered views ("Due This Week", "Waiting on Founder Review") so executives see decisions in 10 seconds.',
        'Convert messy founder voice notes into structured checklist items tagged by priority and target date.',
        'Audit page-level permissions carefully before inviting external contractors or guests.',
      ],
      takeaway:
        'A polished Notion hub immediately differentiates a strategic Ops VA from ad-hoc chat-based assistants.',
    },
  },
  {
    id: 'va-vid-7',
    title: 'Systematic AI Prompting Workflows for Executive Ops & Documentation',
    speaker: 'DeepLearning.AI (Andrew Ng)',
    category: 'AI-Powered VA Tools',
    youtubeId: '8ib4Qnh2HFE',
    duration: '45 min',
    summary:
      'Apply structured delimiters, JSON/Markdown output formatting, and iterative prompt templates to standardize client deliverables.',
    studyNotes: [
      'Separating client data from task instructions using clear XML or triple-backtick delimiters.',
      'Generating consistent Markdown SOPs, tables, and executive briefs in seconds.',
      'Verifying intermediate outputs before sending drafts to founders or stakeholders.',
    ],
    checklist: [
      'Build 5 delimiter-wrapped prompt templates in your local Snippets Vault.',
      'Standardize meeting recap outputs with Owner, Action, and Deadline columns.',
      'Audit all AI-assisted drafts for client brand voice accuracy.',
    ],
    article: {
      readTime: '4 min study article',
      overview:
        'Deterministic prompting turns raw transcripts, Slack threads, and spreadsheets into standardized executive briefs and Markdown SOPs on the first pass.',
      steps: [
        'Wrap variable client notes inside explicit `<context>...</context>` delimiters separate from system instructions.',
        'Specify exact Markdown headings or CSV column schemas so every client report looks identical week after week.',
        'Include 1–2 gold-standard tone examples inside your prompt when ghost-writing founder outreach.',
        'Fact-check all dates, figures, and proper nouns before hitting send.',
      ],
      takeaway:
        'Reusable, delimiter-structured prompt templates make your operational deliverables fast, consistent, and error-free.',
    },
  },
  {
    id: 'va-vid-8',
    title: 'How to Lead a VA Discovery Call Like a Pro & Close Clients',
    speaker: 'Sarah Jenkins & Elena Rostova',
    category: 'Client Outreach & Discovery Calls',
    youtubeId: '5n6sV6uUhfU',
    duration: '29 min',
    summary:
      'The consultative sales framework to diagnose founder bottlenecks, build instant trust, and close 3-figure monthly retainers.',
    studyNotes: [
      'The 80/20 discovery call script: listening to founder pain points.',
      'Handling budget objections and proposing structured monthly retainers.',
      'Running paid trial tasks ($150 test week) to de-risk the relationship.',
    ],
    checklist: [
      'Prepare 5 open-ended diagnostic questions for prospective clients.',
      'Draft a standard 3-tier service packaging proposal template.',
      'Practice handling common pushbacks on retainer rates.',
    ],
    article: {
      readTime: '4 min study article',
      overview:
        'Discovery calls convert best when you run them like an operational diagnostic—uncovering time-wasting bottlenecks first and pitching a focused retainer second.',
      steps: [
        'Spend the first 3 minutes referencing a genuine milestone from the founder’s product or recent post.',
        'Ask 4 diagnostic questions about daily friction, inbox overflow, and missed follow-ups—listening 80% of the time.',
        'Summarize their top 2 bottlenecks back to them and propose a clear 5-hour paid trial or monthly retainer tier.',
        'Send a concise 2-hour post-call recap email with bulleted scope, start date, and invoice link.',
      ],
      takeaway:
        'Consultative discovery calls turn hesitant prospects into long-term $1,500–$3,500/mo retainer partnerships.',
    },
  },
  {
    id: 'va-vid-9',
    title: 'Structuring Client Interview & Screening Stories with the STAR Method',
    speaker: 'Aced (Exponent)',
    category: 'Client Outreach & Discovery Calls',
    youtubeId: 'd2AnPgnCNZM',
    duration: '12 min',
    summary:
      'Frame past operational wins concisely during founder vetting calls and async video screens using measurable outcomes.',
    studyNotes: [
      'Keeping Situation and Task setup under 25% of your speaking time.',
      'Replacing vague team language with clear first-person operational ownership.',
      'Anchoring results in hours saved, response-time SLAs, and inbox turnaround.',
    ],
    checklist: [
      'Write 3 crisp 90-second STAR stories covering inbox triage, scheduling, and SOPs.',
      'Quantify every outcome (e.g., cut founder email load by 10 hrs/week).',
      'Rehearse answers calmly on camera before live discovery calls.',
    ],
    article: {
      readTime: '4 min study article',
      overview:
        'When founders or AI vetting platforms evaluate operations talent, tight STAR stories prove ownership, prioritization, and measurable execution speed.',
      steps: [
        'Trim Situation and Task background to two clear sentences (under 25 seconds).',
        'Use first-person action verbs ("I rebuilt", "I triaged", "I automated") to spotlight your direct contribution.',
        'Close every story with concrete metrics: hours saved weekly, SLA response time, or zero missed deadlines.',
        'Keep 3 modular stories ready covering Inbox Triage, Crisis Rescheduling, and SOP Documentation.',
      ],
      takeaway:
        'Tight 90-second STAR stories consistently outperform rambling chronological resumes in vetting calls.',
    },
  },
  {
    id: 'va-vid-10',
    title: 'Avoiding Common Interview Traps & Pitching High-Value VA Retainers',
    speaker: 'Carol Forde-Johnston • Career Strategist',
    category: 'Client Outreach & Discovery Calls',
    youtubeId: 'gUQn50iEPqg',
    duration: '11 min',
    summary:
      'Eliminate rambling background explanations on client calls and pivot directly to operational value and next-step scopes.',
    studyNotes: [
      'Moving straight to the client’s core constraint instead of reciting your resume chronologically.',
      'Using concrete past examples rather than hypothetical "I would try to..." answers.',
      'Closing calls with a clear 2-hour follow-up summary email and trial proposal.',
    ],
    checklist: [
      'Trim your 60-second personal intro down to niche, tools, and client result.',
      'Draft a post-call recap email template ready to customize in 5 minutes.',
      'Prepare a 5-hour paid trial scope option for hesitant founders.',
    ],
    article: {
      readTime: '4 min study article',
      overview:
        'Replacing vague hypothetical answers with real project proof and structured trial options builds immediate founder confidence.',
      steps: [
        'Open interviews with a crisp 45-second positioning statement: niche, core tools, and measurable client outcome.',
        'Pivot behavioral questions immediately to real past execution rather than "I would probably..." guesses.',
        'End with a specific next-step offer such as a bounded 1-week inbox or Notion cleanup sprint.',
        'Log the prospect status and follow-up date immediately inside your Application Tracker.',
      ],
      takeaway:
        'Clear next-step proposals turn polite interviews into signed client onboarding agreements.',
    },
  },
  {
    id: 'va-vid-11',
    title: 'Prompt Engineering & Content Automation Systems for Social Media VAs',
    speaker: 'freeCodeCamp Operations Workshop',
    category: 'E-Commerce & Social VA',
    youtubeId: '_ZvnD73m40o',
    duration: '40 min',
    summary:
      'Design repeatable content repurposing pipelines, product description generators, and social calendar workflows for e-commerce brands.',
    studyNotes: [
      'Turning 1 founder podcast or product launch brief into 10 platform-tailored social posts.',
      'Using structured prompt constraints for Shopify product copy and SEO metadata.',
      'Maintaining consistent brand voice across Instagram, LinkedIn, and email newsletters.',
    ],
    checklist: [
      'Create a brand voice style guide sheet for every e-commerce or creator client.',
      'Build a weekly content approval pipeline with Draft, Review, and Scheduled statuses.',
      'Batch-prepare 14 days of social captions and UTM tracking links in one session.',
    ],
    article: {
      readTime: '4 min study article',
      overview:
        'E-commerce and creator VAs multiply content output by turning one weekly founder recording or product launch brief into a full multi-channel publishing calendar.',
      steps: [
        'Build a 1-page Brand Voice Sheet capturing banned words, hook styles, and target buyer pain points.',
        'Use few-shot prompt examples to transform raw product specs or transcripts into LinkedIn, X, and IG carousels.',
        'Organize deliverables in a Kanban pipeline (Draft -> Client Approval -> Scheduled) so approvals take 5 minutes.',
        'Append clean UTM parameters to every promotional link to report top-performing posts on Fridays.',
      ],
      takeaway:
        'A repeatable weekly repurposing system lets you manage multiple DTC or creator brands smoothly in batch blocks.',
    },
  },
  {
    id: 'va-vid-12',
    title: 'Scaling Client Support Queues & Order Operations for E-Commerce Teams',
    speaker: 'Remote Support & Ops Guild',
    category: 'E-Commerce & Social VA',
    youtubeId: 'oQw3MauKik8',
    duration: '18 min',
    summary:
      'Organize customer ticket macros, return/exchange escalations, and weekly store analytics reporting for DTC e-commerce founders.',
    studyNotes: [
      'Tagging recurring customer support tickets (shipping, sizing, refunds) to spot store friction.',
      'Writing empathetic, fast-resolution support macros for Zendesk, Gorgias, and Help Scout.',
      'Delivering a weekly Friday operations brief summarizing CSAT, ticket volume, and stock alerts.',
    ],
    checklist: [
      'Build 12 reusable support response templates covering WISMO, returns, and VIP orders.',
      'Set a strict SLA target (under 4 business hours) for priority inbox tickets.',
      'Create a Friday e-commerce ops KPI summary table.',
    ],
    article: {
      readTime: '4 min study article',
      overview:
        'High-performing e-commerce VAs protect store reviews and repeat revenue by pairing empathetic macro templates with root-cause ticket tagging.',
      steps: [
        'Categorize incoming tickets with clear tags (WISMO, Damaged Item, Sizing Swap, Subscription Cancel).',
        'Draft warm, human-sounding macros inside Gorgias or Zendesk for the 10 most frequent order inquiries.',
        'Escalate carrier delays or inventory discrepancies proactively before refund requests spike.',
        'Deliver a concise Friday Ops Summary highlighting ticket volume, average response time, and top product feedback.',
      ],
      takeaway:
        'Turning support queues into actionable product insights makes you an indispensable e-commerce operations partner.',
    },
  },
];

const VA_GUIDES: VaGuide[] = [
  {
    id: 'guide-1',
    title: 'How to Land Your First $15–$30/hr Remote VA Client',
    subtitle:
      'A step-by-step roadmap to sourcing high-intent founders, crafting irresistible outreach, and bypassing low-wage platforms.',
    readTime: '8 min read',
    category: 'Client Acquisition',
    content: [
      'Introduction: The Evolution of Virtual Assistance in the AI Era. Gone are the days when virtual assistants were merely digital typists handling basic data entry. Today’s top-earning remote VAs act as strategic Chief of Staff partners to founders, venture capitalists, and creators. By mastering specialized tools and workflow automation, skilled virtual assistants regularly command $25 to $50 per hour.',
      'Step 1: Identifying Your High-Value Skill Stack. To command premium rates, you must move beyond generic administrative tasks. Focus on high-leverage domains: executive calendar & inbox curation, Notion workspace architecture, customer support triage, podcast and newsletter production, or AI-assisted content distribution.',
      'Step 2: Abandoning Race-to-the-Bottom Gig Sites. While platforms like Upwork and Fiverr can serve as temporary stepping stones, they are plagued by intense price competition and heavy commission fees. Instead, focus on direct outbound prospecting via LinkedIn, Twitter/X, and niche startup communities (Product Hunt, Indie Hackers, Y Combinator Work at a Startup).',
      'Step 3: Crafting the 3-Sentence Cold Outreach Message. Busy founders do not have time to read paragraphs of fluff. Your outreach must immediately identify a specific bottleneck and propose a concrete solution. Example: "Hi [Name], loved your recent launch on X. Noticed your support queue is climbing—I help technical founders triage GitHub & Zendesk tickets in 2 hours daily. Worth a 10-minute chat?"',
      'Step 4: Converting Prospects with Paid Trial Tasks. When pitching high-ticket clients, reduce their perceived risk by offering a paid trial week. Propose a defined 5-hour project (e.g., cleaning up their CRM or organizing their Notion knowledge base) for a flat fee. 80% of founders who experience your competence during a trial will immediately convert to a $2,000+/mo retainer.',
      'Conclusion: Consistency and Professionalism. Treat your freelance VA practice like a world-class enterprise. Maintain immaculate punctuality, document every recurring task in an SOP (Standard Operating Procedure), and consistently over-deliver on communication.',
    ],
  },
  {
    id: 'guide-2',
    title: 'Mastering Executive Inbox & Calendar Management',
    subtitle:
      'The ultimate blueprint for protecting founder focus time, zeroing inboxes daily, and running airtight schedules.',
    readTime: '9 min read',
    category: 'Executive Operations',
    content: [
      'Introduction: The Executive Attention Crisis. Founders and executives lose an average of 4.2 hours every single day to fragmented email threads, poorly scheduled meetings, and unstructured interruptions. As an executive VA, your primary job is acting as an impenetrable shield for your principal’s cognitive bandwidth.',
      'The Zero-Inbox Triage System. Implement a strict 3-folder or 4-label triage hierarchy: (1) Action Required (needs founder input today), (2) Waiting For (pending external reply), (3) Read / Reference (newsletters, receipts), and (4) Archive / Delete. Aim for zero unread messages in the primary inbox by end-of-day.',
      'Calendar Architecture & Time Blocking. Never allow ad-hoc meeting scheduling. Enforce rigid calendar architecture: deep work blocks in the morning (uninterrupted coding/strategy), external pitch calls grouped into specific afternoon windows (e.g., Tuesday & Thursday 2–5 PM), and zero meetings on Wednesdays.',
      'Drafting Ghost-Writing Replies. Master your principal’s unique voice and communication style. Write draft replies for 80% of routine inbound emails so all your executive needs to do is review and click Send.',
      'Handling VIPs and Urgent Escalations. Establish a crystal-clear communication protocol for emergencies (e.g., a designated WhatsApp or Slack keyword that overrides notification silencers).',
      'Conclusion: Trust is Built on Precision. Immaculate calendar management requires zero dropped balls and proactive anticipation of scheduling conflicts across time zones.',
    ],
  },
  {
    id: 'guide-3',
    title: 'AI Tools Every Modern Virtual Assistant Should Master',
    subtitle:
      'Leverage LLMs, transcription engines, and automation connectors to double your billable output in half the time.',
    readTime: '10 min read',
    category: 'AI Tooling',
    content: [
      'Introduction: The AI-Amplified VA. Artificial intelligence is not replacing virtual assistants—it is replacing virtual assistants who refuse to use AI. By integrating modern LLMs and workflow tools into your daily stack, you can accomplish 8 hours of work in 3 hours.',
      'Essential Tool #1: Advanced LLMs (ChatGPT & Claude 3.5). Use Claude for nuanced document editing, long-form SOP drafting, and complex data structuring in Markdown or CSV formats. Use ChatGPT for rapid web research and voice dictation notes.',
      'Essential Tool #2: AI Transcription & Meeting Summarizers (Otter.ai, Granola, Fireflies). Never take manual meeting notes again. Automatically record client calls, generate searchable transcripts, and instantly extract action items with assigned owners and deadlines.',
      'Essential Tool #3: Knowledge & Workspace Hubs (Notion, Airtable, Coda). Build centralized client command centers where clients can track ongoing projects, brand guidelines, login credentials, and daily task queues.',
      'Essential Tool #4: No-Code Connectors (Zapier & Make.com). Automate repetitive handoffs: when a new client signs a Stripe invoice, automatically create a new folder in Google Drive, a client channel in Slack, and an onboarding task in Notion.',
      'Conclusion: Reinvesting Saved Time. Use the hours saved through AI automation to take on additional retainer clients and scale your monthly revenue.',
    ],
  },
  {
    id: 'guide-4',
    title: 'How to Pass VA Discovery Calls & Trial Tasks',
    subtitle:
      'Psychological frameworks and practical tests to convert 90% of prospective client interviews into paid contracts.',
    readTime: '8 min read',
    category: 'Client Conversion',
    content: [
      'Introduction: The Mindset Shift from Applicant to Consultant. During a discovery call, you are not a job seeker begging for work; you are a specialized operations consultant diagnosing a business bottleneck and offering a proven remedy.',
      'Phase 1: Pre-Call Research. Spend 15 minutes researching the founder, their company, recent product updates, and their public Twitter/LinkedIn posts. Reference their recent milestones within the first 60 seconds of the call.',
      'Phase 2: The Diagnostic Question Stack. Ask high-impact questions: "What is the single most draining recurring task on your plate right now?", "If you could magically hand off 15 hours of weekly admin, what revenue initiative would you focus on?", "How are inbound emails currently managed when you are in deep focus mode?"',
      'Phase 3: Presenting the Solution. Do not quote an hourly rate immediately. Propose a structured monthly retainer package that directly addresses their stated pain points.',
      'Phase 4: Executing the Paid Trial Task. Treat the trial task like a mission-critical audit. Document your work clearly, communicate proactively over Slack/Discord, and deliver ahead of schedule.',
      'Conclusion: The Art of the Close. Always follow up within 2 hours of a discovery call with a detailed summary recap and your proposed start date.',
    ],
  },
  {
    id: 'guide-5',
    title: 'Setting Up Your Freelance VA Portfolio & Rates',
    subtitle:
      'How to price hourly vs. monthly retainers, package your services, and build a high-converting portfolio in 48 hours.',
    readTime: '9 min read',
    category: 'Pricing & Portfolio',
    content: [
      'Introduction: Why Hourly Billing Keeps You Poor. If you bill $25/hour, your income is strictly capped by the number of hours in a week. Transitioning to monthly value-based retainers ($1,500 to $3,500/mo) decouples your income from time.',
      'Structuring Your 3-Tier Service Packages. Package Tier 1 (Essential Admin: Inbox triage, calendar management, 10 hrs/mo), Package Tier 2 (Growth Operations: Admin + content repurposing + CRM updates, 25 hrs/mo), and Package Tier 3 (Chief of Staff: Full operational management, dedicated Slack sync, unlimited async support).',
      'Building a One-Page Notion Portfolio. Ditch traditional PDF resumes. Build a sleek, lightning-fast Notion public page featuring your bio, core tool stack, verified testimonials, case studies, and a Calendly booking embed.',
      'Navigating Invoicing & Cross-Border Payments. Set up professional invoicing via Stripe, Wise, or Deel to ensure fast, low-fee payouts from international clients in USD, EUR, or GBP.',
      'Handling Retainer Agreements & Boundaries. Always require a signed independent contractor agreement and a 50% upfront retainer deposit before beginning work.',
      'Conclusion: Continuous Rate Increases. As you accumulate case studies and specialized skills, increase your rates by 25% for every new client you onboard.',
    ],
  },
  {
    id: 'guide-6',
    title: 'Remote Client Communication & SOP Documentation',
    subtitle:
      'The masterclass in asynchronous communication, markdown standard operating procedures, and spotless accountability.',
    readTime: '8 min read',
    category: 'Operations & SOPs',
    content: [
      'Introduction: The Power of Asynchronous Excellence. Remote work thrives on immaculate written communication and meticulous documentation. Clients value VAs who require zero micro-management.',
      'Writing Crystal-Clear Loom & Async Updates. Instead of scheduling a 30-minute sync meeting for a simple question, record a 90-second Loom video walking through your screen and proposed solution.',
      'Drafting Bulletproof Standard Operating Procedures (SOPs). Every recurring task you perform for a client must be documented in a step-by-step Loom + Notion SOP so anyone could step in if needed.',
      'Establishing Daily & Weekly EOD Reports. Send a concise End-of-Day bulleted update to your client: (1) Completed Today, (2) In Progress, (3) Blockers / Decisions Needed.',
      'Security & Credential Hygiene. Never store plain-text passwords in chat messages. Use 1Password or Bitwarden secure sharing links for all client logins.',
      'Conclusion: Becoming Indispensable. When your communication is flawless and your SOPs are pristine, you transition from an external contractor to an irreplaceable core team member.',
    ],
  },
];

export const VaAcademyTab: React.FC<VaAcademyTabProps> = ({
  externalTrackTrigger,
}) => {
  const [selectedCategory, setSelectedCategory] =
    useState<VaCategory>('All VA Tracks');
  const [activeVideo, setActiveVideo] = useState<VaVideo>(VA_VIDEOS[0]);
  const [activeGuide, setActiveGuide] = useState<VaGuide | null>(null);
  const [activeLessonByTrack, setActiveLessonByTrack] = useState<
    Record<CurriculumTrackId, string>
  >({
    'ai-agent-builder': FEATURED_CURRICULUM_TRACKS[0].modules[0].lessons[0].id,
    'funnel-builder': FEATURED_CURRICULUM_TRACKS[1].modules[0].lessons[0].id,
  });
  const [expandedModules, setExpandedModules] = useState<
    Record<string, boolean>
  >({
    'agent-m1': true,
    'funnel-m1': true,
  });
  const [completedLessons, setCompletedLessons] = useState<
    Record<string, boolean>
  >(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem(TRACK_PROGRESS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [isTheatrePlaying, setIsTheatrePlaying] = useState(false);

  useEffect(() => {
    if (!externalTrackTrigger?.trackId) return;
    const track = FEATURED_CURRICULUM_TRACKS.find(
      (t) => t.id === externalTrackTrigger.trackId
    );
    if (!track) return;

    setSelectedCategory(track.categoryTab);
    setExpandedModules((prev) => ({
      ...prev,
      [track.modules[0].id]: true,
    }));

    if (typeof document !== 'undefined') {
      window.setTimeout(() => {
        document
          .getElementById('va-video-theatre')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }, [externalTrackTrigger]);

  const activeCurriculumTrack = useMemo(
    () =>
      FEATURED_CURRICULUM_TRACKS.find(
        (t) => t.categoryTab === selectedCategory
      ) ?? null,
    [selectedCategory]
  );

  const flatTrackLessons = useMemo(() => {
    if (!activeCurriculumTrack) return [];
    return activeCurriculumTrack.modules.flatMap((mod) =>
      mod.lessons.map((lesson) => ({
        ...lesson,
        moduleId: mod.id,
        moduleTitle: mod.title,
      }))
    );
  }, [activeCurriculumTrack]);

  const activeTrackLesson = useMemo(() => {
    if (!activeCurriculumTrack || flatTrackLessons.length === 0) return null;
    const selectedId = activeLessonByTrack[activeCurriculumTrack.id];
    return (
      flatTrackLessons.find((l) => l.id === selectedId) ?? flatTrackLessons[0]
    );
  }, [activeCurriculumTrack, flatTrackLessons, activeLessonByTrack]);

  const activeTrackLessonIndex = useMemo(() => {
    if (!activeTrackLesson) return -1;
    return flatTrackLessons.findIndex((l) => l.id === activeTrackLesson.id);
  }, [flatTrackLessons, activeTrackLesson]);

  const filteredVideos =
    selectedCategory === 'All VA Tracks'
      ? VA_VIDEOS
      : selectedCategory === '✨ AI Agent Builder' ||
        selectedCategory === '✨ Funnel Builder'
      ? []
      : VA_VIDEOS.filter((v) => v.category === selectedCategory);

  const handleSelectCategory = (cat: VaCategory) => {
    setSelectedCategory(cat);
    if (cat === '✨ AI Agent Builder' || cat === '✨ Funnel Builder') {
      const track = FEATURED_CURRICULUM_TRACKS.find(
        (t) => t.categoryTab === cat
      );
      if (track) {
        setExpandedModules((prev) => ({
          ...prev,
          [track.modules[0].id]: true,
        }));
      }
      return;
    }

    const matching =
      cat === 'All VA Tracks'
        ? VA_VIDEOS
        : VA_VIDEOS.filter((v) => v.category === cat);
    if (matching.length > 0 && !matching.some((v) => v.id === activeVideo.id)) {
      setActiveVideo(matching[0]);
    }
  };

  const handleOpenTrackCard = (track: CurriculumTrack) => {
    setSelectedCategory(track.categoryTab);
    setExpandedModules((prev) => ({
      ...prev,
      [track.modules[0].id]: true,
    }));
    if (typeof document !== 'undefined') {
      window.setTimeout(() => {
        document
          .getElementById('va-video-theatre')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const handleWatchModule = (vid: VaVideo) => {
    setActiveVideo(vid);
    if (typeof document !== 'undefined') {
      document
        .getElementById('va-video-theatre')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectTrackLesson = (
    trackId: CurriculumTrackId,
    moduleId: string,
    lessonId: string,
    scrollToTheatre = true
  ) => {
    setActiveLessonByTrack((prev) => ({
      ...prev,
      [trackId]: lessonId,
    }));
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: true,
    }));
    if (scrollToTheatre && typeof document !== 'undefined') {
      document
        .getElementById('va-video-theatre')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleLessonComplete = (lessonId: string) => {
    setCompletedLessons((prev) => {
      const next = {
        ...prev,
        [lessonId]: !prev[lessonId],
      };
      try {
        localStorage.setItem(TRACK_PROGRESS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const handleToggleModule = (moduleId: string) => {
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const getTrackCompletedCount = (track: CurriculumTrack) =>
    track.modules.reduce(
      (sum, mod) =>
        sum +
        mod.lessons.filter((lesson) => Boolean(completedLessons[lesson.id]))
          .length,
      0
    );

  // Unified data displayed inside the Interactive Video Theatre & Companion Study Article
  const theatreContent = activeTrackLesson && activeCurriculumTrack
    ? {
        badge: `${activeCurriculumTrack.title} · Lesson ${activeTrackLesson.number} of ${activeCurriculumTrack.lessonCount}`,
        youtubeId: activeTrackLesson.youtubeId,
        duration: activeTrackLesson.duration,
        title: `${activeTrackLesson.number}. ${activeTrackLesson.title}`,
        speaker: `${activeTrackLesson.videoTitle} • ${activeTrackLesson.videoSpeaker}`,
        summary: activeTrackLesson.focus,
        studyNotes: activeTrackLesson.studyNotes,
        checklist: activeTrackLesson.checklist,
        article: activeTrackLesson.article,
        articleHeaderLabel: `${activeCurriculumTrack.title} · ${activeTrackLesson.moduleTitle}`,
      }
    : {
        badge: activeVideo.category,
        youtubeId: activeVideo.youtubeId,
        duration: activeVideo.duration,
        title: activeVideo.title,
        speaker: activeVideo.speaker,
        summary: activeVideo.summary,
        studyNotes: activeVideo.studyNotes,
        checklist: activeVideo.checklist,
        article: activeVideo.article,
        articleHeaderLabel: `${activeVideo.category} · Companion Module Article`,
      };

  const headerModuleLabel = activeCurriculumTrack
    ? `${activeCurriculumTrack.lessonCount} structured lessons`
    : `${filteredVideos.length} modules`;

  useEffect(() => {
    setIsTheatrePlaying(false);
  }, [theatreContent.youtubeId, theatreContent.title]);

  return (
    <section
      aria-labelledby="va-academy-heading"
      className="w-full max-w-full space-y-12 pb-12 overflow-x-hidden"
    >
      {/* Header Banner */}
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-blue-50/80 p-6 text-slate-900 shadow-sm sm:p-10">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
            <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>VA Academy &amp; Operations Hub</span>
          </div>
          <h1
            id="va-academy-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl"
          >
            Master High-Paid Remote Virtual Assistance &amp; AI Tracks
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Access {VA_VIDEOS.length} core VA masterclasses plus the 37-lesson AI Agent Builder and 23-lesson Funnel Builder tracks—each pairing category-matched YouTube embeds, structured study notes, companion written articles, and 6 in-depth career guides.
          </p>
        </div>
      </div>

      {/* Interactive Video Theatre Section */}
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              Interactive Video Theatre
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Curated VA Masterclass Modules
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Showing <strong className="text-slate-800">{headerModuleLabel}</strong> in{' '}
            <strong className="text-[#1D4ED8]">{selectedCategory}</strong>
          </p>
        </div>

        {/* Dedicated Specialized Track Cards (AI Agent Builder + Funnel Builder) */}
        <div
          id="va-builder-tracks"
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          {FEATURED_CURRICULUM_TRACKS.map((track) => {
            const isSelectedTrack = selectedCategory === track.categoryTab;
            const completedCount = getTrackCompletedCount(track);
            const isAdvanced = track.level === 'Advanced Level';

            return (
              <article
                key={track.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 transition-all ${
                  isSelectedTrack
                    ? 'border-blue-600 ring-2 ring-blue-600/20 shadow-md'
                    : 'border-slate-200 shadow-xs hover:border-blue-300 hover:shadow-md'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          isAdvanced
                            ? 'border-amber-200 bg-amber-50 text-amber-800'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        }`}
                      >
                        {track.level}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
                        {track.lessonCount} Lessons
                      </span>
                    </div>
                    {completedCount > 0 && (
                      <span className="font-mono text-[11px] font-semibold text-emerald-700">
                        {completedCount}/{track.lessonCount} done
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      ✨ {track.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {track.description}
                    </p>
                  </div>

                  <p className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs leading-relaxed text-slate-700">
                    {track.valueHook}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Layers className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>{track.modules.length} Modules · Video + Study Article</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => handleOpenTrackCard(track)}
                    className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isSelectedTrack
                        ? 'border border-blue-200 bg-blue-50 text-[#1D4ED8]'
                        : 'bg-blue-600 text-white shadow-sm hover:bg-blue-700'
                    }`}
                  >
                    <span>{isSelectedTrack ? 'Active in Theatre' : track.ctaLabel}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Category Filter Tabs (Core VA Tracks + AI Agent Builder + Funnel Builder) */}
        <div
          role="tablist"
          aria-label="Filter VA Academy modules by track"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-7"
        >
          {CORE_VA_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            const count =
              cat === 'All VA Tracks'
                ? VA_VIDEOS.length
                : VA_VIDEOS.filter((v) => v.category === cat).length;

            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectCategory(cat)}
                className={`flex min-h-[44px] items-center justify-center rounded-xl border px-3 py-2 text-center text-xs font-semibold leading-snug transition-all ${
                  cat === 'All VA Tracks' ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  isActive
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}

          {FEATURED_CURRICULUM_TRACKS.map((track) => {
            const isActive = selectedCategory === track.categoryTab;
            return (
              <button
                key={track.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectCategory(track.categoryTab)}
                className={`flex min-h-[44px] items-center justify-center rounded-xl border px-3 py-2 text-center text-xs font-semibold leading-snug transition-all ${
                  isActive
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white shadow-sm'
                    : 'border-blue-200 bg-blue-50/60 text-[#1D4ED8] hover:border-blue-300 hover:bg-blue-50'
                }`}
              >
                {track.categoryTab} ({track.lessonCount})
              </button>
            );
          })}
        </div>

        {/* Main Active Video Theatre Layout */}
        <div
          id="va-video-theatre"
          className="scroll-mt-24 grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {/* Left: 16:9 Category-Matched YouTube Player */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-md lg:col-span-7 sm:p-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                  {theatreContent.badge}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{theatreContent.duration}</span>
                </span>
              </div>

              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm">
                {isTheatrePlaying ? (
                  <iframe
                    key={`${theatreContent.youtubeId}-${theatreContent.title}`}
                    src={`https://www.youtube-nocookie.com/embed/${theatreContent.youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                    title={theatreContent.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsTheatrePlaying(true)}
                    aria-label={`Play lesson: ${theatreContent.title}`}
                    className="group relative block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${theatreContent.youtubeId}/hqdefault.jpg`}
                      alt={theatreContent.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/35 to-slate-950/25 transition-opacity group-hover:via-slate-950/25"
                    />

                    <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs shadow-sm">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-emerald-400"
                      />
                      <span>Plays directly inside PlanetAI Hub</span>
                    </span>

                    <span className="absolute inset-0 flex items-center justify-center p-4">
                      <span className="inline-flex items-center gap-2.5 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-xl shadow-blue-950/40 ring-4 ring-white/20 transition-all group-hover:scale-105 group-hover:bg-blue-700">
                        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                        <span>Play Lesson</span>
                      </span>
                    </span>
                  </button>
                )}
              </div>

              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
                  {theatreContent.title}
                </h3>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  {theatreContent.speaker}
                </p>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {theatreContent.summary}
                </p>
              </div>
            </div>

            {activeCurriculumTrack && activeTrackLesson && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={activeTrackLessonIndex <= 0}
                    onClick={() => {
                      const prevLesson =
                        flatTrackLessons[activeTrackLessonIndex - 1];
                      if (prevLesson) {
                        handleSelectTrackLesson(
                          activeCurriculumTrack.id,
                          prevLesson.moduleId,
                          prevLesson.id,
                          false
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    disabled={
                      activeTrackLessonIndex < 0 ||
                      activeTrackLessonIndex >= flatTrackLessons.length - 1
                    }
                    onClick={() => {
                      const nextLesson =
                        flatTrackLessons[activeTrackLessonIndex + 1];
                      if (nextLesson) {
                        handleSelectTrackLesson(
                          activeCurriculumTrack.id,
                          nextLesson.moduleId,
                          nextLesson.id,
                          false
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <span>Next Lesson</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleToggleLessonComplete(activeTrackLesson.id)
                  }
                  aria-pressed={Boolean(completedLessons[activeTrackLesson.id])}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    completedLessons[activeTrackLesson.id]
                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {completedLessons[activeTrackLesson.id]
                      ? 'Completed'
                      : 'Mark Lesson Complete'}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Right: Structured Study Notes & Action Checklist */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-md lg:col-span-5 sm:p-6">
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  Structured Study Notes
                </p>
                <ul className="mt-3 space-y-2.5">
                  {theatreContent.studyNotes.map((note, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700"
                    >
                      <Sparkles
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1D4ED8]"
                        aria-hidden="true"
                      />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Action Checklist
                </p>
                <ul className="mt-3 space-y-2.5">
                  {theatreContent.checklist.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4 text-center">
              <span className="text-[11px] font-medium text-slate-500">
                {activeCurriculumTrack
                  ? `${getTrackCompletedCount(activeCurriculumTrack)}/${activeCurriculumTrack.lessonCount} lessons completed locally`
                  : 'Complete modules to build your client-ready VA portfolio'}
              </span>
            </div>
          </div>
        </div>

        {/* Track Lesson Syllabus (Shown when AI Agent Builder or Funnel Builder is selected) */}
        {activeCurriculumTrack && activeTrackLesson && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  Interactive Lesson Syllabus · {activeCurriculumTrack.level}
                </p>
                <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900 sm:text-xl">
                  ✨ {activeCurriculumTrack.title} ({activeCurriculumTrack.lessonCount} Lessons)
                </h3>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-300"
                    style={{
                      width: `${Math.round(
                        (getTrackCompletedCount(activeCurriculumTrack) /
                          activeCurriculumTrack.lessonCount) *
                          100
                      )}%`,
                    }}
                  />
                </div>
                <span className="font-mono text-xs font-semibold text-slate-700">
                  {getTrackCompletedCount(activeCurriculumTrack)}/
                  {activeCurriculumTrack.lessonCount}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {activeCurriculumTrack.modules.map((mod) => {
                const isExpanded = Boolean(expandedModules[mod.id]);
                const modCompleted = mod.lessons.filter((l) =>
                  Boolean(completedLessons[l.id])
                ).length;

                return (
                  <div
                    key={mod.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleModule(mod.id)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-start justify-between gap-3 bg-slate-50/90 px-4 py-3.5 text-left transition-colors hover:bg-slate-100/80"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-slate-900">
                          {mod.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {mod.summary}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 pt-0.5">
                        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                          {modCompleted}/{mod.lessons.length}
                        </span>
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <ul className="divide-y divide-slate-100">
                        {mod.lessons.map((lesson) => {
                          const isDone = Boolean(completedLessons[lesson.id]);
                          const isCurrent =
                            activeTrackLesson.id === lesson.id;

                          return (
                            <li
                              key={lesson.id}
                              className={`flex items-start gap-3 px-4 py-3 transition-colors ${
                                isCurrent
                                  ? 'bg-blue-50/80'
                                  : 'hover:bg-slate-50/80'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleLessonComplete(lesson.id)
                                }
                                aria-label={`Mark lesson ${lesson.number} as ${
                                  isDone ? 'incomplete' : 'complete'
                                }`}
                                aria-pressed={isDone}
                                className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-600"
                              >
                                {isDone ? (
                                  <CheckSquare
                                    className="h-4 w-4 text-emerald-600"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Square className="h-4 w-4" aria-hidden="true" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectTrackLesson(
                                    activeCurriculumTrack.id,
                                    mod.id,
                                    lesson.id,
                                    true
                                  )
                                }
                                className="min-w-0 flex-1 text-left"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span
                                    className={`text-xs font-semibold ${
                                      isCurrent
                                        ? 'text-[#1D4ED8]'
                                        : isDone
                                        ? 'text-slate-500'
                                        : 'text-slate-900'
                                    }`}
                                  >
                                    {lesson.number}. {lesson.title}
                                  </span>
                                  <div className="flex items-center gap-2 shrink-0">
                                    {isCurrent && (
                                      <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                                        Playing
                                      </span>
                                    )}
                                    <span className="font-mono text-[11px] text-slate-500">
                                      {lesson.duration}
                                    </span>
                                  </div>
                                </div>
                                <p className="mt-0.5 text-xs text-slate-600">
                                  {lesson.focus}
                                </p>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Dynamic Companion Study Article (Updates automatically for ANY active VA module or Track lesson) */}
        <article
          aria-labelledby="companion-study-article-heading"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Companion Study Article · {theatreContent.articleHeaderLabel}</span>
              </p>
              <h3
                id="companion-study-article-heading"
                className="mt-1 font-display text-xl font-bold text-slate-900 sm:text-2xl"
              >
                {theatreContent.title}
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-[11px] font-medium text-slate-600">
              <Clock className="h-3 w-3 text-slate-500" aria-hidden="true" />
              <span>{theatreContent.article.readTime}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Overview & Practical Takeaway */}
            <div className="space-y-5 lg:col-span-5">
              <div className="space-y-2">
                <h4 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900">
                  Overview
                </h4>
                <p className="text-sm leading-relaxed text-slate-700">
                  {theatreContent.article.overview}
                </p>
              </div>

              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 space-y-1.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Practical Takeaway</span>
                </p>
                <p className="text-xs leading-relaxed font-medium text-slate-800 sm:text-sm">
                  {theatreContent.article.takeaway}
                </p>
              </div>
            </div>

            {/* Core Implementation Steps */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 lg:col-span-7">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                <ListChecks className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                <h4 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900">
                  Core Implementation Steps
                </h4>
              </div>

              <ol className="mt-4 space-y-3">
                {theatreContent.article.steps.map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 font-mono text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </article>

        {/* Full Filtered VA Module Feed (When viewing core VA categories) */}
        {!activeCurriculumTrack && (
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
                {selectedCategory} ({filteredVideos.length} Curated Training Modules)
              </h3>
              <span className="text-xs text-slate-500">
                Play inline or load into the main theatre
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredVideos.map((vid) => {
                const isSelected = activeVideo.id === vid.id;
                return (
                  <article
                    key={vid.id}
                    className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-white transition-all ${
                      isSelected
                        ? 'border-[#1D4ED8] ring-2 ring-[#1D4ED8]/20 shadow-md'
                        : 'border-slate-200 shadow-2xs hover:border-[#1D4ED8]/40 hover:shadow-md'
                    }`}
                  >
                    <div>
                      {/* Working YouTube Video Embed */}
                      <div className="relative aspect-video w-full overflow-hidden border-b border-slate-100 bg-slate-900">
                        <iframe
                          loading="lazy"
                          src={`https://www.youtube-nocookie.com/embed/${vid.youtubeId}?rel=0`}
                          title={vid.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          className="h-full w-full border-0"
                        />
                      </div>

                      <div className="p-4 sm:p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#1D4ED8]">
                            {vid.category}
                          </span>
                          <span className="font-mono text-[11px] font-medium text-slate-500">
                            {vid.duration}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-display text-sm font-bold leading-snug text-slate-900 sm:text-base">
                            {vid.title}
                          </h4>
                          <p className="mt-1 text-[11px] font-semibold text-slate-500">
                            {vid.speaker}
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-slate-600">
                            {vid.summary}
                          </p>
                        </div>

                        {/* Step-by-Step Study Notes */}
                        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 space-y-2">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                            Step-by-Step Study Notes
                          </p>
                          <ul className="space-y-1.5">
                            {vid.studyNotes.map((note, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-700"
                              >
                                <span className="mt-0.5 font-mono text-[10px] font-bold text-[#1D4ED8] shrink-0">
                                  0{idx + 1}.
                                </span>
                                <span>{note}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 px-4 py-3 sm:px-5">
                      <button
                        type="button"
                        onClick={() => handleWatchModule(vid)}
                        className={`inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'border border-blue-200 bg-blue-50 text-[#1D4ED8]'
                            : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                        }`}
                      >
                        <PlayCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{isSelected ? 'Loaded in Theatre' : 'Focus in Theatre'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* AdSense Manual Slot Strictly Below Written Curriculum Study Notes & Companion Article */}
      <AdBanner variant="light" />

      {/* 6 In-Depth VA Career Guides Section */}
      <div className="space-y-6 border-t border-slate-200 pt-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
            Editorial Knowledge Base
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            6 In-Depth VA Career Guides (650+ Words Each)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Comprehensive operational playbooks for building, scaling, and managing a high-income remote VA practice.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {VA_GUIDES.map((guide) => (
            <article
              key={guide.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#1D4ED8]/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#1D4ED8]">
                    {guide.category}
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-500">
                    {guide.readTime}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-lg font-bold text-slate-900 group-hover:text-[#1D4ED8] transition-colors">
                  {guide.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-3">
                  {guide.subtitle}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setActiveGuide(guide)}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF]"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Read Full Guide →</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Bottom Partner 300x250 Display Banner */}
      <HilltopBanner scriptSrc="//massivesalad.com/b.XTVlsKdaGvlA0oYMWGcR/ye/mo9PuPZ_U/l/kQPuTAcS2UO/DOEr4/OWD/E/tmNKzyYe4GMaTegB4fNTQK" />

      {/* Full Article Reader Modal */}
      {activeGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveGuide(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl sm:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#1D4ED8]">
                  {activeGuide.category}
                </span>
                <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                  {activeGuide.title}
                </h2>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {activeGuide.readTime} • Published by PlanetAI Hub VA Academy
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                aria-label="Close guide modal"
                className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700">
              {activeGuide.content.map((paragraph, idx) => (
                <p key={idx} className="leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-8 flex justify-end border-t border-slate-200 pt-5">
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                className="min-h-[42px] rounded-full bg-[#1D4ED8] px-6 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#1E40AF]"
              >
                Close Article Reader
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
