/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, Suspense } from 'react';
import { CompanyMarquee } from './components/CompanyMarquee';
import { DedicatedSuitePage } from './components/DedicatedSuitePage';
import { FocusedPrepWorkspace } from './components/FocusedPrepWorkspace';
import { BackToTop } from './components/BackToTop';
import { HowItWorks } from './components/HowItWorks';
import { FeaturedPartners } from './components/FeaturedPartners';
import { HomeLearn } from './components/HomeLearn';
import { HomePhilippines } from './components/HomePhilippines';
import { HomeDoors, HomeTrustStrip, HomeWelcome } from './components/HomeWelcome';
import { HomeHero } from './components/HomeHero';
import { HomeNewsletter, HomeTools } from './components/HomeToolsNews';
import { Footer, type LegalModalType } from './components/Footer';
import { HeroSpotlightShowcase } from './components/HeroSpotlightShowcase';
import { AdBanner } from './components/AdBanner';
import { InstallAppModal } from './components/InstallAppModal';
import { Navigation, TABS } from './components/Navigation';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PostJobModal, type PostJobTier } from './components/PostJobModal';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { ReminderToastHost } from './components/ReminderToastHost';
import { ShareToast } from './components/ShareToast';
import type { AIAssistantViewMode } from './components/tabs/AIAssistantsTab';
import type { DevToolsExternalTrigger } from './components/tabs/devtools/B2BCloudWebSuite';
import type { ComplianceGeneratorId } from './components/tabs/devtools/ComplianceGenerators';
import type { LegalToolId } from './components/tabs/finance/LegalInsuranceSuite';
import type { HealthToolId } from './components/tabs/HealthWeatherTab';
import {
  JobsBoard,
  type JobsSearchTriggerPayload,
} from './components/tabs/JobsBoard';
import type { ProductivityToolId } from './components/tabs/ProductivityTab';
import type { CurriculumTrackId } from './components/tabs/VaAcademyTab';
import { ZaragosaCopilot } from './components/ZaragosaCopilot';
import { REMOTE_JOBS, resolvePrepVideoForJob } from './data/jobs';
import { LEGAL_SEO_DATA, SUITE_SEO_DATA } from './data/seo';
import { findLesson, lessonIdFromPath, lessonSeo } from './data/aiEducation';
import { findRef, refRouteFromPath, refSeo } from './data/aiReference';
import type {
  ApplicationStatus,
  JobListing,
  SpotlightVideoConfig,
  TabId,
  TrackedJobEntry,
} from './types';
import {
  buildJobPrepPayload,
  type CareerPrepPayload,
  type CareerToolId,
} from './utils/careerPrepTemplates';
import {
  STORAGE_KEYS,
  loadJobNotes,
  loadSavedJobIds,
  loadTrackedJobs,
  readJson,
  saveJobNote,
  saveSavedJobIds,
  saveTrackedJobs,
  writeJson,
} from './utils/storage';
import { lazyWithReload } from './utils/lazyWithReload';

// Each suite is downloaded only when a visitor opens it.
const AIAssistantsTab = lazyWithReload(() =>
  import('./components/tabs/AIAssistantsTab').then((m) => ({ default: m.AIAssistantsTab }))
);
const CareerStudioTab = lazyWithReload(() =>
  import('./components/tabs/CareerStudioTab').then((m) => ({ default: m.CareerStudioTab }))
);
const DevToolsTab = lazyWithReload(() =>
  import('./components/tabs/DevToolsTab').then((m) => ({ default: m.DevToolsTab }))
);
const FinanceDocsTab = lazyWithReload(() =>
  import('./components/tabs/FinanceDocsTab').then((m) => ({ default: m.FinanceDocsTab }))
);
const HealthWeatherTab = lazyWithReload(() =>
  import('./components/tabs/HealthWeatherTab').then((m) => ({ default: m.HealthWeatherTab }))
);
const LiveEarningTab = lazyWithReload(() =>
  import('./components/tabs/LiveEarningTab').then((m) => ({ default: m.LiveEarningTab }))
);
const ProductivityTab = lazyWithReload(() =>
  import('./components/tabs/ProductivityTab').then((m) => ({ default: m.ProductivityTab }))
);
const ScamShieldTab = lazyWithReload(() =>
  import('./components/tabs/ScamShieldTab').then((m) => ({ default: m.ScamShieldTab }))
);
const PhDeskTab = lazyWithReload(() =>
  import('./components/tabs/PhDeskTab').then((m) => ({ default: m.PhDeskTab }))
);
const TrackTab = lazyWithReload(() =>
  import('./components/tabs/TrackTab').then((m) => ({ default: m.TrackTab }))
);
const PhilippinesTab = lazyWithReload(() =>
  import('./components/tabs/PhilippinesTab').then((m) => ({ default: m.PhilippinesTab }))
);
const RemoteWorkTab = lazyWithReload(() =>
  import('./components/tabs/RemoteWorkTab').then((m) => ({ default: m.RemoteWorkTab }))
);
const AIEducationTab = lazyWithReload(() =>
  import('./components/tabs/AIEducationTab').then((m) => ({ default: m.AIEducationTab }))
);
const VideoAcademyTab = lazyWithReload(() =>
  import('./components/tabs/VideoAcademyTab').then((m) => ({ default: m.VideoAcademyTab }))
);
const VaAcademyTab = lazyWithReload(() =>
  import('./components/tabs/VaAcademyTab').then((m) => ({ default: m.VaAcademyTab }))
);
const SecurityVaultTab = lazyWithReload(() =>
  import('./components/tabs/SecurityVaultTab').then((m) => ({ default: m.SecurityVaultTab }))
);
const WorkspaceStudioTab = lazyWithReload(() =>
  import('./components/tabs/WorkspaceStudioTab').then((m) => ({ default: m.WorkspaceStudioTab }))
);
const EditorialBriefings = lazyWithReload(() =>
  import('./components/EditorialBriefings').then((m) => ({ default: m.EditorialBriefings }))
);

const TOOL_GROUPS: Array<{ title: string; tabs: TabId[] }> = [
  { title: 'Jobs & career', tabs: ['jobs', 'career-studio', 'live-earning', 'remote-work', 'philippines'] },
  { title: 'Learn', tabs: ['ai-education', 'video-academy', 'va-academy', 'editorial-briefings'] },
  { title: 'Work tools', tabs: ['ai-assistants', 'dev-tools', 'workspace-studio', 'productivity'] },
  { title: 'Money & wellbeing', tabs: ['finance-docs', 'security-vault', 'scam-shield', 'track', 'ph-tax', 'health-weather'] },
];

export const SOCIAL_LINKS = {
  website: 'https://planetaihub.com',
  youtube: 'https://youtube.com/@planetaihub',
  x: 'https://x.com/planetaihub',
  facebook: 'https://www.facebook.com/planetaihub',
  tiktok: 'https://www.tiktok.com/@planetai_hub',
} as const;

interface RouteResolution {
  tab: TabId;
  isBriefing?: boolean;
}

const normalizeRouteToTab = (routeCandidate: string): RouteResolution => {
  const clean = routeCandidate
    .replace(/^#\/?/, '')
    .replace(/^\/+/, '')
    .toLowerCase()
    .split('?')[0];

  if (clean === 'editorial-briefings' || clean === 'briefings') {
    return { tab: 'editorial-briefings', isBriefing: true };
  }

  if (
    clean.startsWith('dev-tools') ||
    clean === 'b2b-utilities' ||
    clean === 'cloud-cost' ||
    clean === 'jwt-codec' ||
    clean === 'json-yaml' ||
    clean === 'cron-builder' ||
    clean === 'compliance' ||
    clean === 'ads-txt' ||
    clean === 'robots-txt' ||
    clean === 'privacy-policy-generator' ||
    clean === 'cookie-banner'
  ) {
    return { tab: 'dev-tools' };
  }

  if (
    clean.startsWith('finance-docs') ||
    clean === 'insurance' ||
    clean === 'w2-vs-1099' ||
    clean === 'contract-terms'
  ) {
    return { tab: 'finance-docs' };
  }

  if (clean.startsWith('career-studio') || clean === 'career') {
    return { tab: 'career-studio' };
  }

  if (clean.startsWith('ai-assistants') || clean === 'ai') {
    return { tab: 'ai-assistants' };
  }

  if (clean.startsWith('scam-shield') || clean === 'scams') {
    return { tab: 'scam-shield' };
  }

  if (clean.startsWith('ph-tax') || clean === 'bir' || clean === 'tax-desk') {
    return { tab: 'ph-tax' };
  }

  if (clean.startsWith('track')) {
    return { tab: 'track' };
  }

  if (clean.startsWith('philippines') || clean === 'ph') {
    return { tab: 'philippines' };
  }

  if (clean.startsWith('remote-work') || clean === 'remote') {
    return { tab: 'remote-work' };
  }

  if (clean.startsWith('ai-education') || clean === 'learn-ai') {
    return { tab: 'ai-education' };
  }

  if (clean.startsWith('video-academy') || clean === 'academy') {
    return { tab: 'video-academy' };
  }

  if (clean.startsWith('va-academy')) {
    return { tab: 'va-academy' };
  }

  if (clean.startsWith('security-vault') || clean === 'security') {
    return { tab: 'security-vault' };
  }

  if (clean.startsWith('productivity')) {
    return { tab: 'productivity' };
  }

  if (clean.startsWith('health-weather') || clean === 'health') {
    return { tab: 'health-weather' };
  }

  if (clean.startsWith('live-earning') || clean === 'earning') {
    return { tab: 'live-earning' };
  }

  if (clean.startsWith('workspace-studio') || clean === 'workspace' || clean === 'studio') {
    return { tab: 'workspace-studio' };
  }

  return { tab: 'jobs' };
};

const LEGAL_PAGES = ['about', 'contact', 'privacy', 'terms'] as const;

const resolveLegalFromLocation = (): LegalModalType => {
  if (typeof window === 'undefined') return null;
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const fromPath = LEGAL_PAGES.find((p) => p === path);
  if (fromPath) return fromPath;
  const m = new URLSearchParams(window.location.search).get('modal');
  return LEGAL_PAGES.find((p) => p === m) ?? null;
};

const resolveInitialTab = (): TabId => {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('briefing')) {
      return 'editorial-briefings';
    }
    const path = window.location.pathname.replace(/^\/+/, '');
    const hash = window.location.hash.replace(/^#\/?/, '');
    const queryTab = params.get('tab');
    const candidate = path || queryTab || hash;
    return normalizeRouteToTab(candidate).tab;
  }
  return 'jobs';
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>(resolveInitialTab);
  const [jobViewMode, setJobViewMode] = useState<'all' | 'saved' | 'tracker'>(
    'all'
  );
  const [savedJobIds, setSavedJobIds] = useState<string[]>(() => {
    const loaded = loadSavedJobIds();
    return Array.isArray(loaded) ? loaded : [];
  });
  const [trackedJobs, setTrackedJobs] = useState<TrackedJobEntry[]>(() => {
    const loaded = loadTrackedJobs();
    return Array.isArray(loaded) ? loaded : [];
  });
  const [postedJobs, setPostedJobs] = useState<JobListing[]>(() => {
    const loaded = readJson<JobListing[]>(STORAGE_KEYS.POSTED_JOBS, []);
    return Array.isArray(loaded) ? loaded : [];
  });
  const [jobNotes, setJobNotes] = useState<Record<string, string>>(() => {
    const loaded = loadJobNotes();
    return loaded && typeof loaded === 'object' && !Array.isArray(loaded)
      ? loaded
      : {};
  });
  const [isPostJobOpen, setIsPostJobOpen] = useState(false);
  const [postJobInitialTier, setPostJobInitialTier] =
    useState<PostJobTier>('featured');
  const [spotlightConfig, setSpotlightConfig] =
    useState<SpotlightVideoConfig | null>(() => {
      const loaded = readJson<SpotlightVideoConfig | null>(
        STORAGE_KEYS.SPOTLIGHT_VIDEO,
        null
      );
      return loaded && typeof loaded === 'object' && !Array.isArray(loaded)
        ? loaded
        : null;
    });
  const [careerPrepPayload, setCareerPrepPayload] =
    useState<CareerPrepPayload | null>(null);
  const [focusedPrep, setFocusedPrep] = useState<CareerPrepPayload | null>(null);
  const [academySessionTrigger, setAcademySessionTrigger] = useState<{
    id: string;
    nonce: number;
  } | null>(null);
  const [academyTrackTrigger, setAcademyTrackTrigger] = useState<{
    trackId: CurriculumTrackId;
    nonce: number;
  } | null>(null);
  const [productivityToolTrigger, setProductivityToolTrigger] = useState<{
    tool: ProductivityToolId;
    nonce: number;
  } | null>(null);
  const [aiModeTrigger, setAiModeTrigger] = useState<{
    mode: AIAssistantViewMode;
    nonce: number;
  } | null>(null);
  const [briefingTrigger, setBriefingTrigger] = useState<{
    id: string;
    nonce: number;
  } | null>(null);
  const [healthToolTrigger, setHealthToolTrigger] = useState<{
    tool: HealthToolId;
    nonce: number;
  } | null>(null);
  const [financeLegalToolTrigger, setFinanceLegalToolTrigger] = useState<{
    tool: LegalToolId;
    nonce: number;
  } | null>(null);
  const [devToolsTrigger, setDevToolsTrigger] =
    useState<DevToolsExternalTrigger | null>(null);
  const [jobsSearchTrigger, setJobsSearchTrigger] =
    useState<JobsSearchTriggerPayload | null>(null);
  const [legalModal, setLegalModal] = useState<LegalModalType>(resolveLegalFromLocation);

  // Legal pages have their own addresses (/privacy, /terms, /about, /contact)
  const changeLegalModal = (modal: LegalModalType) => {
    setLegalModal(modal);
    if (typeof window === 'undefined') return;
    const target = modal ? `/${modal}` : activeTab === 'jobs' ? '/' : `/${activeTab}`;
    if (window.location.pathname !== target || window.location.search) {
      window.history.pushState(null, '', target);
    }
  };

  // Old ?modal=privacy style links move to the clean address
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const m = new URLSearchParams(window.location.search).get('modal');
    if (LEGAL_PAGES.some((p) => p === m)) {
      window.history.replaceState(null, '', `/${m}`);
    }
  }, []);

  // Title, description and canonical for the open legal page
  useEffect(() => {
    if (!legalModal) return;
    const seo = LEGAL_SEO_DATA[legalModal];
    const prevTitle = document.title;
    const desc = document.querySelector('meta[name="description"]');
    const prevDesc = desc?.getAttribute('content') ?? null;
    const canonical = document.querySelector('link[rel="canonical"]');
    const prevCanonical = canonical?.getAttribute('href') ?? null;
    document.title = seo.title;
    desc?.setAttribute('content', seo.description);
    canonical?.setAttribute('href', `https://planetaihub.com/${legalModal}`);
    return () => {
      document.title = prevTitle;
      if (prevDesc !== null) desc?.setAttribute('content', prevDesc);
      if (prevCanonical !== null) canonical?.setAttribute('href', prevCanonical);
    };
  }, [legalModal]);

  // Synchronize document title, meta descriptions, and clean canonical links per active suite
  useEffect(() => {
    if (legalModal) return; // legal pages set their own title and canonical
    const lessonSeoNow =
      activeTab === 'ai-education' && typeof window !== 'undefined'
        ? findLesson(lessonIdFromPath(window.location.pathname))
        : undefined;
    const refNow =
      activeTab === 'ai-education' && typeof window !== 'undefined'
        ? refRouteFromPath(window.location.pathname)
        : null;
    const refPageNow = refNow ? findRef(refNow.kind, refNow.id) : undefined;
    const seo = refPageNow
      ? refSeo(refPageNow)
      : lessonSeoNow
      ? lessonSeo(lessonSeoNow)
      : SUITE_SEO_DATA[activeTab];
    if (!seo) return;

    document.title = seo.title;

    const setMeta = (attr: string, key: string, value: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    setMeta('name', 'description', seo.description);
    setMeta('property', 'og:title', seo.title);
    setMeta('property', 'og:description', seo.description);
    setMeta('name', 'twitter:title', seo.title);
    setMeta('name', 'twitter:description', seo.description);

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      const origin =
        typeof window !== 'undefined' &&
        window.location.origin &&
        window.location.origin !== 'null'
          ? window.location.origin
          : 'https://planetaihub.com';

      const currentPath =
        typeof window !== 'undefined' && window.location.pathname !== '/'
          ? window.location.pathname
          : activeTab === 'jobs'
          ? '/'
          : `/${activeTab}`;

      canonicalEl.setAttribute('href', `${origin}${currentPath}`);
    }
  }, [activeTab, legalModal]);

  // Listen to browser navigation (back/forward & clean path / legacy hash routing)
  useEffect(() => {
    const handleRouteChange = () => {
      if (typeof window === 'undefined') return;
      const path = window.location.pathname.replace(/^\/+/, '');
      const hash = window.location.hash.replace(/^#\/?/, '');
      const candidate = path || hash;
      const legalNow = resolveLegalFromLocation();
      setLegalModal(legalNow);
      if (legalNow) return;

      const routeInfo = normalizeRouteToTab(candidate);
      if (routeInfo.isBriefing) {
        setActiveTab('editorial-briefings');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (routeInfo.tab !== activeTab) {
        setActiveTab(routeInfo.tab);
      }
    };

    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);

    // Initial check: normalize legacy hashes and case-variant /health-Weather paths cleanly
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.replace(/^\/+/, '');
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (hash && !path) {
        const routeInfo = normalizeRouteToTab(hash);
        if (routeInfo.isBriefing) {
          window.history.replaceState(null, '', '/editorial-briefings');
          setActiveTab('editorial-briefings');
          window.scrollTo({ top: 0, behavior: 'auto' });
        } else {
          window.history.replaceState(null, '', `/${routeInfo.tab}`);
        }
      } else if (path.toLowerCase() === 'health-weather' && path !== 'health-weather') {
        window.history.replaceState(null, '', '/health-weather');
      }
    }

    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, [activeTab]);

  const handleOpenPostJob = (initialTier: PostJobTier = 'featured') => {
    setPostJobInitialTier(initialTier);
    setIsPostJobOpen(true);
  };

  const handleSaveSpotlightVideo = (config: SpotlightVideoConfig) => {
    setSpotlightConfig(config);
    writeJson(STORAGE_KEYS.SPOTLIGHT_VIDEO, config);
  };

  const scrollToElement = (elementId: string, headerOffset = 64, retries = 50) => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const el = document.getElementById(elementId);
    if (!el) {
      // The target may belong to a suite that is still downloading
      if (retries > 0) {
        window.setTimeout(() => scrollToElement(elementId, headerOffset, retries - 1), 100);
      }
      return;
    }
    const rect = el.getBoundingClientRect();
    const targetTop = Math.max(0, window.scrollY + rect.top - headerOffset);
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const handleToggleSaveJob = (jobId: string) => {
    setSavedJobIds((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      const exists = safePrev.includes(jobId);
      const next = exists
        ? safePrev.filter((id) => id !== jobId)
        : [jobId, ...safePrev];
      saveSavedJobIds(next);
      return next;
    });
  };

  const handleUpdateJobNote = (jobId: string, note: string) => {
    const updated = saveJobNote(jobId, note);
    setJobNotes(updated);
  };

  const updateTrackedJobsPipeline = (
    updater: (prev: TrackedJobEntry[]) => TrackedJobEntry[]
  ) => {
    setTrackedJobs((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      const next = updater(safePrev);
      const safeNext = Array.isArray(next) ? next : safePrev;
      saveTrackedJobs(safeNext);
      return safeNext;
    });
  };

  const handleTrackJob = (job: JobListing) => {
    const nowIso = new Date().toISOString();
    updateTrackedJobsPipeline((prev) => {
      if (prev.some((entry) => entry.jobId === job.id)) return prev;
      const newEntry: TrackedJobEntry = {
        jobId: job.id,
        title: job.title,
        company: job.company,
        payRange: job.payRange,
        location: job.location,
        category: job.category,
        applyUrl: job.applyUrl,
        status: 'Saved',
        followUpDate: '',
        notes: jobNotes[job.id] || '',
        trackedAt: nowIso,
        updatedAt: nowIso,
      };
      return [newEntry, ...prev];
    });
  };

  const handleAddCustomTrackedJob = (
    entry: Omit<TrackedJobEntry, 'trackedAt' | 'updatedAt'>
  ) => {
    const nowIso = new Date().toISOString();
    updateTrackedJobsPipeline((prev) => [
      {
        ...entry,
        trackedAt: nowIso,
        updatedAt: nowIso,
      },
      ...prev,
    ]);
  };

  const handleUpdateTrackedStatus = (
    jobId: string,
    status: ApplicationStatus
  ) => {
    const nowIso = new Date().toISOString();
    updateTrackedJobsPipeline((prev) =>
      prev.map((entry) =>
        entry.jobId === jobId ? { ...entry, status, updatedAt: nowIso } : entry
      )
    );
  };

  const handleUpdateTrackedFollowUp = (jobId: string, followUpDate: string) => {
    const nowIso = new Date().toISOString();
    updateTrackedJobsPipeline((prev) =>
      prev.map((entry) =>
        entry.jobId === jobId
          ? { ...entry, followUpDate, updatedAt: nowIso }
          : entry
      )
    );
  };

  const handleUpdateTrackedNote = (jobId: string, notes: string) => {
    const nowIso = new Date().toISOString();
    updateTrackedJobsPipeline((prev) =>
      prev.map((entry) =>
        entry.jobId === jobId ? { ...entry, notes, updatedAt: nowIso } : entry
      )
    );
  };

  const handleRemoveTrackedJob = (jobId: string) => {
    updateTrackedJobsPipeline((prev) =>
      prev.filter((entry) => entry.jobId !== jobId)
    );
  };

  const handlePublishJob = (newJob: JobListing) => {
    setPostedJobs((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      const next = [newJob, ...safePrev];
      writeJson(STORAGE_KEYS.POSTED_JOBS, next);
      return next;
    });
    setActiveTab('jobs');
    setJobViewMode('all');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/jobs');
    }
    setTimeout(() => scrollToElement('workspace-showcase'), 80);
  };

  const handleOpenSavedJobs = () => {
    setActiveTab('jobs');
    setJobViewMode('saved');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/jobs');
    }
    setTimeout(() => scrollToElement('workspace-showcase'), 80);
  };

  const handleSelectTab = (tab: TabId, shouldScroll = true) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const nextUrl = tab === 'jobs' ? '/jobs' : `/${tab}`;
      window.history.pushState(null, '', nextUrl);
      if (tab !== 'jobs') {
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
    }
    if (shouldScroll) {
      setTimeout(() => scrollToElement('workspace-showcase'), 80);
    }
  };

  const handleBackToHub = () => {
    setActiveTab('jobs');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleScrollToWorkspace = () => {
    if (activeTab !== 'jobs') {
      setActiveTab('jobs');
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', '/');
      }
      setTimeout(() => scrollToElement('workspace-showcase'), 80);
      return;
    }
    scrollToElement('workspace-showcase');
  };

  const handleScrollToBriefings = () => {
    setActiveTab('editorial-briefings');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/editorial-briefings');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleLoadCareerPrep = (payload: CareerPrepPayload) => {
    setCareerPrepPayload(payload);
    setActiveTab('career-studio');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/career-studio');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenFocusedPrep = (payload: CareerPrepPayload) => {
    setFocusedPrep(payload);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenJobPrepKit = (job: JobListing) => {
    const payload = buildJobPrepPayload(job, 'resume');
    handleOpenFocusedPrep(payload);
  };

  const handleOpenPrepKitByTrackedJob = (entry: TrackedJobEntry) => {
    const safePosted = Array.isArray(postedJobs) ? postedJobs : [];
    const safeRemote = Array.isArray(REMOTE_JOBS) ? REMOTE_JOBS : [];
    const matched = [...safePosted, ...safeRemote].find(
      (job) => job.id === entry.jobId
    );
    if (matched) {
      handleOpenJobPrepKit(matched);
      return;
    }
    const syntheticJob: JobListing = {
      id: entry.jobId,
      title: entry.title,
      company: entry.company,
      category: 'AI Evaluation',
      payRange: entry.payRange,
      location: entry.location,
      type: 'Contract',
      source: 'Tracked Pipeline',
      postedAt: String(entry.trackedAt || '').slice(0, 10) || 'Today',
      applyUrl: entry.applyUrl || 'https://planetaihub.com',
      companyDomain: 'planetaihub.com',
      region: 'Worldwide',
      payMinUsd: 0,
      payMaxUsd: 0,
      summary: `Tailored application prep kit for ${entry.title} at ${entry.company}.`,
      stack: ['Remote AI', 'Evaluation', 'Structured Rubrics'],
      responsibilities: [
        `Deliver high-precision remote work for ${entry.company}.`,
      ],
      requirements: [
        'Strong written communication and reliable async execution.',
      ],
      timezoneNote: entry.location || 'Remote',
      prepVideo: resolvePrepVideoForJob({
        title: entry.title,
        category: 'AI Evaluation',
        minHourlyUsd: 0,
        maxHourlyUsd: 0,
      }),
    };
    handleOpenJobPrepKit(syntheticJob);
  };

  const handleOpenVideoAcademy = (sessionId?: string) => {
    if (sessionId) {
      setAcademySessionTrigger({ id: sessionId, nonce: Date.now() });
    }
    setActiveTab('video-academy');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/video-academy');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenAcademyTrack = (trackId: CurriculumTrackId) => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setAcademyTrackTrigger({ trackId, nonce: Date.now() });
    setActiveTab('va-academy');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/va-academy');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenBriefingById = (briefingId: string) => {
    setBriefingTrigger({ id: briefingId, nonce: Date.now() });
    setActiveTab('editorial-briefings');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/editorial-briefings');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenCareerStudioTool = (tool: CareerToolId = 'role-prep') => {
    setCareerPrepPayload((prev) =>
      prev
        ? { ...prev, targetTool: tool, nonce: Date.now() }
        : {
            nonce: Date.now(),
            targetTool: tool,
            sourceLabel: 'Editorial Training Path',
          }
    );
    setActiveTab('career-studio');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/career-studio');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenShiftTimer = (
    targetTab: 'productivity' | 'live-earning' = 'productivity'
  ) => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    if (targetTab === 'live-earning') {
      setActiveTab('live-earning');
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', '/live-earning');
      }
      window.setTimeout(() => scrollToElement('shift-earnings-timer', 80), 80);
      return;
    }
    setProductivityToolTrigger({ tool: 'pomodoro', nonce: Date.now() });
    setActiveTab('productivity');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/productivity');
    }
    window.setTimeout(() => scrollToElement('shift-earnings-timer', 80), 80);
  };

  const handleOpenApplicationTracker = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    handleOpenCareerStudioTool('tracker');
  };

  const handleOpenPromptVault = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setAiModeTrigger({ mode: 'vault', nonce: Date.now() });
    setActiveTab('ai-assistants');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/ai-assistants');
    }
    window.setTimeout(() => scrollToElement('prompt-snippet-vault', 80), 80);
  };

  const handleOpenHealthBreakTimer = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setHealthToolTrigger({ tool: 'break-timer', nonce: Date.now() });
    setActiveTab('health-weather');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/health-weather');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenFinanceTaxInvoice = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setFinanceLegalToolTrigger({ tool: 'invoice-tax', nonce: Date.now() });
    setActiveTab('finance-docs');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/finance-docs');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenMicro1Jobs = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setJobViewMode('all');
    setJobsSearchTrigger({ query: 'micro1', nonce: Date.now() });
    setActiveTab('jobs');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/jobs');
    }
    window.setTimeout(() => scrollToElement('jobs-directory-list', 80), 120);
  };

  const handleBrowseStarterRoles = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setJobViewMode('all');
    setJobsSearchTrigger({
      tierFilter: 'starter',
      noExperienceOnly: true,
      nonce: Date.now(),
    });
    setActiveTab('jobs');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/jobs');
    }
    window.setTimeout(() => scrollToElement('jobs-directory-list', 80), 120);
  };

  const handleBrowseTier1Roles = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setJobViewMode('all');
    setJobsSearchTrigger({
      tier1UsCaUkOnly: true,
      nonce: Date.now(),
    });
    setActiveTab('jobs');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/jobs');
    }
    window.setTimeout(() => scrollToElement('jobs-directory-list', 80), 120);
  };

  const handleOpenFinanceDocs = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setActiveTab('finance-docs');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/finance-docs');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenWorkspaceStudio = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setActiveTab('workspace-studio');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/workspace-studio');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenWorkspaceWarmUp = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setActiveTab('workspace-studio');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/workspace-studio');
    }
    window.setTimeout(() => scrollToElement('daily-ai-evaluator-warmup', 80), 80);
  };

  const handleOpenTopTier1Drops = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setJobViewMode('all');
    setActiveTab('jobs');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/jobs');
    }
    window.setTimeout(() => scrollToElement('top-tier1-drops', 80), 80);
  };

  const handleOpenTeamClocks = (
    targetTab: 'productivity' | 'live-earning' = 'productivity'
  ) => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setActiveTab(targetTab);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `/${targetTab}`);
    }
    window.setTimeout(() => scrollToElement('tier1-team-clocks', 80), 80);
  };

  const handleOpenVaAcademy = () => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setActiveTab('va-academy');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/va-academy');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenDevToolsCompliance = (
    complianceTool: ComplianceGeneratorId = 'ads-txt'
  ) => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    setDevToolsTrigger({
      tool: 'compliance',
      complianceTool,
      nonce: Date.now(),
    });
    setActiveTab('dev-tools');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/dev-tools');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderDedicatedSuiteContent = () => {
    switch (activeTab) {
      case 'career-studio':
        return (
          <CareerStudioTab
            prepPayload={careerPrepPayload}
            onLoadPrepPayload={handleLoadCareerPrep}
            onClearPrepPayload={() => setCareerPrepPayload(null)}
            trackedJobs={trackedJobs}
            onUpdateTrackedStatus={handleUpdateTrackedStatus}
            onUpdateTrackedFollowUp={handleUpdateTrackedFollowUp}
            onUpdateTrackedNote={handleUpdateTrackedNote}
            onRemoveTrackedJob={handleRemoveTrackedJob}
            onAddCustomTrackedJob={handleAddCustomTrackedJob}
            onOpenPrepKitByTrackedJob={handleOpenPrepKitByTrackedJob}
            onBrowseJobs={() => {
              setJobViewMode('all');
              handleSelectTab('jobs');
            }}
          />
        );
      case 'ai-assistants':
        return <AIAssistantsTab externalModeTrigger={aiModeTrigger} />;
      case 'dev-tools':
        return <DevToolsTab externalToolTrigger={devToolsTrigger} />;
      case 'finance-docs':
        return (
          <FinanceDocsTab
            externalLegalToolTrigger={financeLegalToolTrigger}
            onExploreMicro1={handleOpenMicro1Jobs}
          />
        );
      case 'productivity':
        return (
          <ProductivityTab externalToolTrigger={productivityToolTrigger} />
        );
      case 'health-weather':
        return (
          <HealthWeatherTab
            externalToolTrigger={healthToolTrigger}
            onNavigateRoutineTab={(tab) => handleSelectTab(tab)}
          />
        );
      case 'live-earning':
        return (
          <LiveEarningTab
            onNavigateRoutineTab={(tab) => handleSelectTab(tab)}
          />
        );
      case 'scam-shield':
        return (
          <ScamShieldTab
            onOpenEducation={() => handleSelectTab('ai-education')}
            onOpenJobs={() => {
              setJobViewMode('all');
              handleSelectTab('jobs');
            }}
          />
        );
      case 'philippines':
        return (
          <PhilippinesTab
            onOpenPhRoles={() => {
              setJobViewMode('all');
              handleSelectTab('jobs');
              window.history.pushState({}, '', '/jobs?region=ph');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
            onOpenScamShield={() => handleSelectTab('scam-shield')}
            onOpenRemoteWork={() => handleSelectTab('remote-work')}
            onOpenFinance={() => handleSelectTab('finance-docs')}
          />
        );
      case 'remote-work':
        return (
          <RemoteWorkTab
            onOpenScamShield={() => handleSelectTab('scam-shield')}
            onOpenHealth={() => handleSelectTab('health-weather')}
            onOpenJobs={() => {
              setJobViewMode('all');
              handleSelectTab('jobs');
            }}
          />
        );
      case 'ai-education':
        return (
          <AIEducationTab
            onOpenAssistants={() => handleSelectTab('ai-assistants')}
            onOpenJobs={() => {
              setJobViewMode('all');
              handleSelectTab('jobs');
            }}
          />
        );
      case 'video-academy':
        return (
          <VideoAcademyTab
            externalSessionTrigger={academySessionTrigger}
            onOpenBriefing={handleOpenBriefingById}
            onOpenCareerStudio={handleOpenCareerStudioTool}
          />
        );
      case 'va-academy':
        return <VaAcademyTab externalTrackTrigger={academyTrackTrigger} />;
      case 'security-vault':
        return <SecurityVaultTab />;
      case 'track':
        return <TrackTab />;
      case 'ph-tax':
        return <PhDeskTab />;
      case 'workspace-studio':
        return <WorkspaceStudioTab />;
      case 'editorial-briefings':
        return (
          <EditorialBriefings
            externalBriefingTrigger={briefingTrigger}
            onOpenVideoAcademy={handleOpenVideoAcademy}
            onOpenCareerStudio={handleOpenCareerStudioTool}
            onOpenPromptVault={handleOpenPromptVault}
            onOpenJobs={() => {
              setJobViewMode('all');
              handleSelectTab('jobs');
            }}
            onOpenJobsMicro1={handleOpenMicro1Jobs}
            onOpenFinanceDocs={handleOpenFinanceDocs}
            onOpenWorkspaceStudio={handleOpenWorkspaceStudio}
            onOpenVaAcademy={handleOpenVaAcademy}
            onNavigateRoutineTab={(tab) => handleSelectTab(tab)}
            socialLinks={SOCIAL_LINKS}
          />
        );
      default:
        return null;
    }
  };

  const handleZaragosaNavigateTab = (tab: TabId) => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    if (tab === 'editorial-briefings') {
      handleScrollToBriefings();
      return;
    }
    handleSelectTab(tab);
  };

  const handleZaragosaOpenPostJob = (tier: PostJobTier = 'featured') => {
    if (focusedPrep) {
      setFocusedPrep(null);
    }
    handleOpenPostJob(tier);
  };

  const renderCurrentView = () => {
    // Full-Page Company/Role 1-Click Focused Kit View
    if (focusedPrep) {
      return (
        <>
          <OfflineIndicator />
          <FocusedPrepWorkspace
            prepPayload={focusedPrep}
            onBackToHub={() => setFocusedPrep(null)}
          />
          <ShareToast />
        </>
      );
    }

    // Dedicated 1-Click Breathing Pages for All Non-Job Suites
    if (activeTab !== 'jobs') {
      return (
        <>
          <OfflineIndicator />
          <DedicatedSuitePage
            activeTab={activeTab}
            onBackToHub={handleBackToHub}
            onSelectTab={(tab) => handleSelectTab(tab)}
            onScrollToBriefings={handleScrollToBriefings}
            onOpenPostJob={() => handleOpenPostJob('featured')}
            legalModal={legalModal}
            onChangeLegalModal={changeLegalModal}
            socialLinks={SOCIAL_LINKS}
          >
            <Suspense
              fallback={
                <p role="status" className="py-24 text-center text-sm text-slate-500">
                  Loading…
                </p>
              }
            >
              {renderDedicatedSuiteContent()}
            </Suspense>
          </DedicatedSuitePage>

          <PostJobModal
            isOpen={isPostJobOpen}
            initialTier={postJobInitialTier}
            onClose={() => setIsPostJobOpen(false)}
            onPublishJob={handlePublishJob}
            onSubmitVideoSpotlight={handleSaveSpotlightVideo}
          />

          <ShareToast />
        </>
      );
    }

    // Primary Hub Homepage & Spacious Remote Job Board
    return (
      <div className="min-h-screen w-full max-w-full overflow-x-clip bg-white text-slate-900">
      <Navigation
        activeTab={activeTab}
        onSelectTab={(tab) => handleSelectTab(tab)}
        savedCount={(Array.isArray(savedJobIds) ? savedJobIds : []).length}
        onOpenSavedJobs={handleOpenSavedJobs}
        onScrollToWorkspace={handleScrollToWorkspace}
        onScrollToBriefings={handleScrollToBriefings}
        onOpenAbout={() => changeLegalModal('about')}
      />

      <OfflineIndicator />


      <HomeTrustStrip />

      {/* 1. HOMEPAGE HERO: EDUCATIONAL VIDEO */}
      <HomeHero
        onBrowseJobs={() => scrollToElement('jobs-directory-list', 80)}
        onSearchJobs={(query) => {
          setJobViewMode('all');
          setJobsSearchTrigger({ query, nonce: Date.now() });
        }}
        onSelectTab={(tab) => handleSelectTab(tab)}
      />

      <HomeDoors
        onLearn={() => handleSelectTab('ai-education')}
        onJobs={() => scrollToElement('jobs-directory-list', 80)}
        onSafety={() => handleSelectTab('scam-shield')}
      />

      <HomeWelcome />

      <HomePhilippines />

      <HomeLearn />

      <HomeTools onSelectTab={(tab) => handleSelectTab(tab)} />

      <HomeNewsletter />

      <HowItWorks />

      <FeaturedPartners onSeeAll={() => handleSelectTab('live-earning')} />

      {/* Light-Slate Partner / Platform Marquee Strip */}
      <section
        aria-label="Featured hiring platforms"
        className="no-print border-y border-slate-200 bg-slate-50"
      >
        <CompanyMarquee variant="light" />
      </section>

      {/* 2. DEDICATED SUITE LAUNCHER GRID + SPACIOUS FULL-WIDTH JOB BOARD */}
      <main className="w-full max-w-full overflow-x-clip bg-white">
        <section
          id="workspace-showcase"
          aria-label="PlanetAI Hub Suites and Job Board"
          className="scroll-mt-20 mx-auto w-full max-w-7xl px-4 pt-6 pb-8 sm:px-6 sm:pt-10 space-y-8"
        >
          {/* Clean 1-Click Dedicated Page Suite Switcher Grid (Zero Horizontal Scrolling) */}
          <div className="no-print rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  Explore all tools
                </p>
                <p className="text-xs text-slate-600">
                  Career, learning, finance and developer tools, each on its own page.
                </p>
              </div>
              <span className="font-mono text-[11px] font-medium text-slate-500">
                Zero Sign-Up · Browser-Local
              </span>
            </div>

            <nav aria-label="Tools by category" className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {TOOL_GROUPS.map((group) => (
                <div key={group.title}>
                  <h3 className="mb-2 text-xs font-bold text-slate-900">{group.title}</h3>
                  <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
                    {group.tabs.map((id) => TABS.find((t) => t.id === id)!).map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelectTab(tab.id, tab.id === 'jobs')}
                    className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all text-center ${
                      isActive
                        ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-[#1D4ED8]/40 hover:bg-blue-50/40 hover:text-[#1D4ED8]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="leading-snug">{tab.desktopLabel}</span>
                  </button>
                );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </div>


          <div className="no-print">
            <PWAInstallBanner />
          </div>

          <JobsBoard
            savedJobIds={savedJobIds}
            postedJobs={postedJobs}
            jobNotes={jobNotes}
            trackedJobs={trackedJobs}
            spotlightConfig={spotlightConfig}
            viewMode={jobViewMode}
            onChangeViewMode={setJobViewMode}
            onToggleSave={handleToggleSaveJob}
            onUpdateJobNote={handleUpdateJobNote}
            onTrackJob={handleTrackJob}
            onUpdateTrackedStatus={handleUpdateTrackedStatus}
            onUpdateTrackedFollowUp={handleUpdateTrackedFollowUp}
            onUpdateTrackedNote={handleUpdateTrackedNote}
            onRemoveTrackedJob={handleRemoveTrackedJob}
            onAddCustomTrackedJob={handleAddCustomTrackedJob}
            onOpenPrepKitByTrackedJob={handleOpenPrepKitByTrackedJob}
            onOpenPostJob={handleOpenPostJob}
            onOpenPrepKit={handleOpenJobPrepKit}
            externalSearchTrigger={jobsSearchTrigger}
          />
        </section>

        {/* MID-PAGE PARTNER DISPLAY BANNER (Google AdSense with self-collapsing fallback) */}
        <section
          aria-label="Advertisement"
          className="no-print border-t border-slate-200 bg-[#F8FAFC] py-6"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <AdBanner />
          </div>
        </section>

        {/* 3. FEATURED PARTNER SPOTLIGHT */}
        <HeroSpotlightShowcase
          customSpotlight={spotlightConfig}
          onLoadPrepKit={handleOpenFocusedPrep}
          onOpenFeatureVideoModal={() => handleOpenPostJob('video-spotlight')}
        />

        {/* 5. COMPACT PLATFORM EDITORIAL OVERVIEW (SEO & AdSense Publisher Context) */}
        <section
          aria-labelledby="platform-editorial-overview-heading"
          className="no-print border-t border-slate-200 bg-white py-10 sm:py-12"
        >
          <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
            <div className="max-w-3xl space-y-2">
              <h2
                id="platform-editorial-overview-heading"
                className="font-display text-xl font-bold tracking-tight text-slate-900"
              >
                PlanetAI Hub — Remote AI Jobs &amp; Utility Platform
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                PlanetAI Hub is the premier editorial directory for remote artificial intelligence, RLHF, prompt engineering, voice AI, and software engineering roles. Role profiles are examples, so check current openings on company sites. We also feature 21 long-form editorial briefings and professional offline-ready career, finance, and productivity utilities.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 space-y-1.5">
                <h3 className="font-display text-sm font-bold text-[#1D4ED8]">
                  Explore Remote AI &amp; Tech Careers
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Browse example role profiles for contract, full-time and freelance work, then check current openings and pay on each company’s own site.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 space-y-1.5">
                <h3 className="font-display text-sm font-bold text-[#1D4ED8]">
                  Editorial Briefings &amp; Intelligence
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Read our 21 in-depth editorial briefings covering AI model evaluations, RLHF career paths, voice synthesis benchmarks, and US, Canada &amp; UK contractor tax guides.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 space-y-1.5">
                <h3 className="font-display text-sm font-bold text-[#1D4ED8]">
                  Professional Workspace Suites
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Utilize our local-first Career Studio (Resume Builder, STAR Interview Prep, Email Drafter), Finance Desk (Expense Tracker, Invoice Generator, Rate Calculators), and Daily Productivity tools—all operating entirely client-side in your browser with zero signup required.
                </p>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Brand banner (above the footer) */}
      <div className="no-print bg-slate-950">
        <img
          src="/images/header-banner.jpg"
          srcSet="/images/header-banner-sm.jpg 860w, /images/header-banner.jpg 1720w"
          sizes="100vw"
          width={1720}
          height={570}
          alt="PlanetAI Hub: where human meets AI. Free remote AI careers, editorial briefings, developer tools and finance tools."
          loading="lazy"
          decoding="async"
          className="mx-auto block h-auto w-full max-w-[1720px]"
        />
      </div>


      {/* 7. CORPORATE LIGHT-SLATE FOOTER */}
      <Footer
        onSelectTab={(tab) => handleSelectTab(tab)}
        onScrollToBriefings={handleScrollToBriefings}
        onOpenPostJob={() => handleOpenPostJob('featured')}
        legalModal={legalModal}
        onChangeLegalModal={changeLegalModal}
        socialLinks={SOCIAL_LINKS}
      />

      <PostJobModal
        isOpen={isPostJobOpen}
        initialTier={postJobInitialTier}
        onClose={() => setIsPostJobOpen(false)}
        onPublishJob={handlePublishJob}
        onSubmitVideoSpotlight={handleSaveSpotlightVideo}
      />

      <ShareToast />
    </div>
    );
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-900 focus:shadow-lg"
      >
        Skip to content
      </a>
      <div className="min-h-screen w-full bg-slate-50 pb-24">
        <span id="main-content" tabIndex={-1} />
        {renderCurrentView()}
      </div>
      <BackToTop />
      <ReminderToastHost />
      <InstallAppModal />
      <ZaragosaCopilot
        activeTab={activeTab}
        onNavigateTab={handleZaragosaNavigateTab}
        onOpenPostJob={handleZaragosaOpenPostJob}
        onOpenAcademyTrack={handleOpenAcademyTrack}
        onOpenShiftTimer={handleOpenShiftTimer}
        onOpenApplicationTracker={handleOpenApplicationTracker}
        onOpenPromptVault={handleOpenPromptVault}
        onOpenHealthBreakTimer={handleOpenHealthBreakTimer}
        onOpenFinanceTaxInvoice={handleOpenFinanceTaxInvoice}
        onBrowseStarterRoles={handleBrowseStarterRoles}
        onBrowseTier1Roles={handleBrowseTier1Roles}
        onOpenWorkspaceWarmUp={handleOpenWorkspaceWarmUp}
        onOpenTopTier1Drops={handleOpenTopTier1Drops}
        onOpenTeamClocks={handleOpenTeamClocks}
        onOpenDevToolsCompliance={handleOpenDevToolsCompliance}
      />
    </>
  );
}
