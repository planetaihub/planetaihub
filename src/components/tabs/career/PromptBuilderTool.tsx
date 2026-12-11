import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface PromptItem {
  id: string;
  title: string;
  text: string;
}

const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  }
};

export const PromptBuilderTool: React.FC = () => {
  const [role, setRole] = useState('');
  const [skillA, setSkillA] = useState('');
  const [skillB, setSkillB] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const ready = role.trim().length > 1 && skillA.trim().length > 1 && skillB.trim().length > 1;

  const prompts: PromptItem[] = useMemo(() => {
    const r = role.trim();
    const a = skillA.trim();
    const b = skillB.trim();
    return [
      {
        id: 'summary',
        title: 'Resume summary',
        text: `You are an experienced recruiter and resume writer. Write a professional resume summary of 3 to 4 sentences for a ${r}. Highlight my skills in ${a} and ${b}. Use plain, confident language, avoid clichés, and do not invent job titles, employers, numbers or achievements. If you need facts from me, ask first. Here is my background: [paste your real experience].`,
      },
      {
        id: 'cover',
        title: 'Cover letter',
        text: `Write a short cover letter (under 250 words) for a ${r} role at [company name]. Show how my skills in ${a} and ${b} fit the job description below. Keep a warm, direct tone, use only facts I give you, and finish with a clear next step. Job description: [paste the job post]. My relevant experience: [paste your real experience].`,
      },
      {
        id: 'assessment',
        title: 'AI assessment prep',
        text: `Act as a hiring assessor for a ${r} role. Ask me 5 practice questions that test ${a} and ${b}, one at a time. After each answer, tell me what was strong, what was missing and how to improve it, then give a score out of 10. At the end, summarise my top 3 areas to practise. Do not reveal answers until I reply.`,
      },
    ];
  }, [role, skillA, skillB]);

  const handleCopy = async (item: PromptItem) => {
    if (await copyText(item.text)) {
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-display text-xl font-bold text-slate-900">1-Click AI Prompt Builder</h2>
        <p className="text-sm text-slate-600">
          Enter a role and two skills. You get three prompts to copy into any AI assistant. Nothing is sent or stored.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1 text-sm font-medium text-slate-700">
          Target job role
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. AI data annotator"
            maxLength={80}
            className="input-obsidian h-11 w-full px-3 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm font-medium text-slate-700">
          Key skill 1
          <input
            value={skillA}
            onChange={(e) => setSkillA(e.target.value)}
            placeholder="e.g. attention to detail"
            maxLength={60}
            className="input-obsidian h-11 w-full px-3 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm font-medium text-slate-700">
          Key skill 2
          <input
            value={skillB}
            onChange={(e) => setSkillB(e.target.value)}
            placeholder="e.g. bilingual writing"
            maxLength={60}
            className="input-obsidian h-11 w-full px-3 text-sm"
          />
        </label>
      </div>

      {!ready ? (
        <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          Fill in all three boxes to see your prompts.
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {prompts.map((p) => (
            <article key={p.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900">{p.title}</h3>
              <p className="mt-2 flex-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-700">{p.text}</p>
              <button
                type="button"
                onClick={() => handleCopy(p)}
                className="mt-3 inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                {copiedId === p.id ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" /> Copy prompt
                  </>
                )}
              </button>
            </article>
          ))}
        </div>
      )}
      <p className="text-xs text-slate-500">
        Always review AI output and keep it truthful: do not claim experience or results you do not have.
      </p>
    </div>
  );
};
