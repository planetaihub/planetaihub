import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { readJson, STORAGE_KEYS, writeJson } from '../utils/storage';

export type VaultCategory =
  | 'All'
  | 'RLHF & Eval'
  | 'Client Outreach'
  | 'Agent & Funnel'
  | 'My Custom';

type PromptCategory = Exclude<VaultCategory, 'All'>;

export interface PromptVaultItem {
  id: string;
  title: string;
  category: PromptCategory;
  prompt: string;
  isCustom?: boolean;
}

interface PromptVaultStorageState {
  customSnippets: PromptVaultItem[];
  pinnedIds: string[];
}

const VAULT_CATEGORIES: VaultCategory[] = [
  'All',
  'RLHF & Eval',
  'Client Outreach',
  'Agent & Funnel',
  'My Custom',
];

const BUILTIN_PROMPTS: PromptVaultItem[] = [
  {
    id: 'vault-rlhf-rubric',
    title: 'RLHF Side-by-Side Response Grader',
    category: 'RLHF & Eval',
    prompt:
      'Compare Response A and Response B across five criteria: (1) Instruction Following, (2) Factual Accuracy, (3) Completeness, (4) Safety & Policy Compliance, and (5) Clarity/Formatting. Score each 1-5, highlight any hallucinated claims, and write a concise 3-sentence justification explaining which model wins overall.',
  },
  {
    id: 'vault-rlhf-edge',
    title: 'Adversarial Prompt & Failure Mode Audit',
    category: 'RLHF & Eval',
    prompt:
      'Review the following AI response for subtle reasoning errors, unstated assumptions, outdated numbers, or ambiguous edge cases. List every discrepancy with exact quotes, rate severity (Minor / Major / Critical), and rewrite the flawed section so it meets 100% factual precision.',
  },
  {
    id: 'vault-outreach-ai',
    title: 'Remote AI Specialist Cold Outreach',
    category: 'Client Outreach',
    prompt:
      'Hi [Name], I noticed [Company] is scaling [AI / Evaluation / Automation initiative]. Over the past [X years], I have delivered high-precision RLHF rubrics and prompt engineering workflows that cut QA rework by 35%. Happy to share a 2-minute sample audit tailored to your team—would Tuesday or Thursday work for a quick intro?',
  },
  {
    id: 'vault-outreach-followup',
    title: 'Assessment / Interview Follow-Up Note',
    category: 'Client Outreach',
    prompt:
      'Hi [Recruiter / Hiring Manager], thank you for reviewing my [Role Title] assessment for [Company]. I attached a brief 3-bullet summary of the rubric edge cases I prioritized in my submission. Looking forward to next steps—available across [Timezone / Hours] for onboarding.',
  },
  {
    id: 'vault-agent-system',
    title: 'Production Voice & Chat Agent System Prompt',
    category: 'Agent & Funnel',
    prompt:
      'You are [Agent Name], a concise specialist assistant for [Business]. Goal: qualify the visitor in under 3 turns, verify their primary bottleneck, and route them to [Tool / Booking Link]. Constraints: reply in max 2 crisp sentences, never invent pricing or policies, and confirm next action clearly.',
  },
  {
    id: 'vault-funnel-hero',
    title: 'High-Converting SaaS Funnel Hero Copy',
    category: 'Agent & Funnel',
    prompt:
      'Write 3 hero headline + subheadline variations for [Product/Offer] targeting [Ideal Buyer]. Follow the structure: [Specific Measurable Outcome] without [Primary Friction]. Include 1 primary CTA label, 3 social-proof trust bullets, and 1 risk-reversal guarantee line.',
  },
];

const SYNC_EVENT_NAME = 'pa-prompt-vault-sync';

function loadVaultState(): PromptVaultStorageState {
  const saved = readJson<Partial<PromptVaultStorageState>>(
    STORAGE_KEYS.PROMPT_VAULT,
    {}
  );
  return {
    customSnippets: Array.isArray(saved.customSnippets)
      ? saved.customSnippets
      : [],
    pinnedIds: Array.isArray(saved.pinnedIds) ? saved.pinnedIds : [],
  };
}

async function copyPromptText(text: string): Promise<boolean> {
  if (!text || typeof navigator === 'undefined') return false;
  try {
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const PromptSnippetVault: React.FC = () => {
  const [vaultState, setVaultState] =
    useState<PromptVaultStorageState>(loadVaultState);
  const [selectedCategory, setSelectedCategory] =
    useState<VaultCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);

  // Add Custom Snippet form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<PromptCategory>('My Custom');
  const [newPrompt, setNewPrompt] = useState('');

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.PROMPT_VAULT) {
        setVaultState(loadVaultState());
      }
    };
    const handleSync = () => {
      setVaultState(loadVaultState());
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener(SYNC_EVENT_NAME, handleSync);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(SYNC_EVENT_NAME, handleSync);
    };
  }, []);

  const persistVaultState = (next: PromptVaultStorageState) => {
    setVaultState(next);
    writeJson(STORAGE_KEYS.PROMPT_VAULT, next);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(SYNC_EVENT_NAME));
    }
  };

  const safePinnedIds = Array.isArray(vaultState?.pinnedIds)
    ? vaultState.pinnedIds
    : [];
  const safeCustomSnippets = Array.isArray(vaultState?.customSnippets)
    ? vaultState.customSnippets
    : [];

  const togglePin = (id: string) => {
    const exists = safePinnedIds.includes(id);
    const nextPinned = exists
      ? safePinnedIds.filter((p) => p !== id)
      : [id, ...safePinnedIds];
    persistVaultState({
      customSnippets: safeCustomSnippets,
      pinnedIds: nextPinned,
    });
  };

  const handleAddSnippet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newPrompt.trim()) return;
    const item: PromptVaultItem = {
      id: `custom-prompt-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      prompt: newPrompt.trim(),
      isCustom: true,
    };
    persistVaultState({
      customSnippets: [item, ...safeCustomSnippets],
      pinnedIds: [item.id, ...safePinnedIds],
    });
    setNewTitle('');
    setNewPrompt('');
    setNewCategory('My Custom');
    setIsAddFormOpen(false);
    setSelectedCategory('All');
  };

  const handleDeleteCustom = (id: string) => {
    persistVaultState({
      customSnippets: safeCustomSnippets.filter((s) => s.id !== id),
      pinnedIds: safePinnedIds.filter((p) => p !== id),
    });
  };

  const handleCopy = async (id: string, prompt: string) => {
    const ok = await copyPromptText(prompt);
    if (!ok) return;
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  const pinnedSet = useMemo(
    () => new Set(Array.isArray(vaultState.pinnedIds) ? vaultState.pinnedIds : []),
    [vaultState.pinnedIds]
  );

  const visibleItems = useMemo(() => {
    const safeCustom = Array.isArray(vaultState.customSnippets) ? vaultState.customSnippets : [];
    const safeBuiltIn = Array.isArray(BUILTIN_PROMPTS) ? BUILTIN_PROMPTS : [];
    const allItems = [...safeCustom, ...safeBuiltIn];
    const q = searchQuery.trim().toLowerCase();

    const filtered = allItems.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (q) {
        const haystack = `${item.title} ${item.category} ${item.prompt}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    // Sort pinned items cleanly to the top while preserving relative order
    return [...(Array.isArray(filtered) ? filtered : [])].sort((a, b) => {
      const aPinned = pinnedSet.has(a.id) ? 1 : 0;
      const bPinned = pinnedSet.has(b.id) ? 1 : 0;
      return bPinned - aPinned;
    });
  }, [
    vaultState.customSnippets,
    selectedCategory,
    searchQuery,
    pinnedSet,
  ]);

  return (
    <div
      id="prompt-snippet-vault"
      className="scroll-mt-24 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>1-Click Prompt &amp; Snippet Vault</span>
            </span>
            <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-blue-700 tabular-nums">
              {safePinnedIds.length} Pinned
            </span>
          </div>
          <h3 className="font-display text-xl font-bold tracking-tight text-slate-900">
            Daily Prompts, RLHF Rubrics &amp; Outreach Snippets
          </h3>
          <p className="text-xs text-slate-600">
            Pin your favorite daily templates to the top, save custom snippets in your browser, and copy any prompt in 1 click.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddFormOpen((prev) => !prev)}
          className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>+ Add Custom Snippet</span>
        </button>
      </div>

      {/* Quick Add Custom Snippet Form */}
      {isAddFormOpen && (
        <form
          onSubmit={handleAddSnippet}
          className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <p className="font-display text-sm font-bold text-slate-900">
              Save New Custom Snippet
            </p>
            <button
              type="button"
              onClick={() => setIsAddFormOpen(false)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Snippet Title (e.g. Code Review Checklist)"
              aria-label="Custom snippet title"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:col-span-2"
            />
            <select
              value={newCategory}
              onChange={(e) =>
                setNewCategory(e.target.value as PromptCategory)
              }
              aria-label="Custom snippet category"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              <option value="My Custom">My Custom</option>
              <option value="RLHF & Eval">RLHF &amp; Eval</option>
              <option value="Client Outreach">Client Outreach</option>
              <option value="Agent & Funnel">Agent &amp; Funnel</option>
            </select>
          </div>

          <textarea
            required
            rows={3}
            value={newPrompt}
            onChange={(e) => setNewPrompt(e.target.value)}
            placeholder="Paste your prompt template or daily snippet here..."
            aria-label="Custom snippet prompt text"
            className="w-full rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save &amp; Pin Snippet</span>
            </button>
          </div>
        </form>
      )}

      {/* Search + Category Filter Pills */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter prompt vault by category"
          className="flex flex-wrap items-center gap-2"
        >
          {VAULT_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter prompts..."
            aria-label="Filter prompt vault snippets"
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Vault Cards Grid */}
      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center">
          <p className="font-display text-sm font-bold text-slate-900">
            No snippets match this filter yet
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Switch to All categories or click &ldquo;+ Add Custom Snippet&rdquo; to save your own reusable prompt.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visibleItems.map((item) => {
            const isPinned = pinnedSet.has(item.id);
            const isCopied = copiedId === item.id;
            return (
              <article
                key={item.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition-all ${
                  isPinned
                    ? 'border-amber-300 bg-amber-50/30 shadow-xs'
                    : 'border-slate-200 bg-slate-50/60 hover:border-blue-200'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-700">
                        {item.category}
                      </span>
                      <h4 className="mt-1.5 font-display text-sm font-bold text-slate-900">
                        {item.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => togglePin(item.id)}
                        aria-pressed={isPinned}
                        title={isPinned ? 'Unpin from top' : 'Pin to top'}
                        className={`inline-flex min-h-[30px] items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          isPinned
                            ? 'border-amber-300 bg-amber-100 text-amber-800'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:text-amber-700'
                        }`}
                      >
                        <Star
                          className={`h-3 w-3 ${
                            isPinned ? 'fill-amber-500 text-amber-600' : ''
                          }`}
                          aria-hidden="true"
                        />
                        <span>{isPinned ? 'Pinned' : 'Pin to Top'}</span>
                      </button>

                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustom(item.id)}
                          aria-label={`Delete custom snippet ${item.title}`}
                          className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed text-slate-700 whitespace-pre-wrap break-words">
                    {item.prompt}
                  </p>
                </div>

                <div className="mt-3 pt-2">
                  <button
                    type="button"
                    onClick={() => void handleCopy(item.id, item.prompt)}
                    className={`inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                      isCopied
                        ? 'border border-emerald-300 bg-emerald-600 text-white shadow-xs'
                        : 'bg-blue-600 text-white shadow-xs hover:bg-blue-700'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>✓ Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>📋 Copy Prompt</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
