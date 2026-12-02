import React, { useState, useEffect } from 'react';
import {
  Layers,
  FileText,
  CheckSquare,
  Kanban,
  Columns,
  Workflow,
  Table,
  Image,
  FileSpreadsheet,
  Presentation,
  Plus,
  Trash2,
  Copy,
  Check,
  Sparkles,
  Download,
  AlertCircle,
  Save,
} from 'lucide-react';
import { ShareToast } from '../ShareToast';
import { DailyAiWarmUpCard } from '../DailyAiWarmUpCard';
import { HilltopBanner } from '../HilltopBanner';
import { PromptSnippetVault } from '../PromptSnippetVault';
import { PublisherReferenceGuide } from '../PublisherReferenceGuide';
import { QuickRemindButton } from '../QuickRemindButton';

type WorkspaceCategory = 'all' | 'task-ops' | 'crm-funnels' | 'design-docs';

interface NotionBlock {
  id: string;
  type: 'h1' | 'h2' | 'bullet' | 'todo' | 'callout';
  text: string;
  checked?: boolean;
}

interface TrelloCard {
  id: string;
  listId: 'todo' | 'in-progress' | 'done';
  title: string;
  priority: 'High' | 'Med' | 'Low';
  label: string;
}

interface ClickUpTask {
  id: string;
  title: string;
  status: 'Open' | 'In Review' | 'Complete';
  priority: 'Urgent' | 'Normal' | 'Low';
  assignee: string;
}

interface GhlLead {
  id: string;
  stage: 'New Lead' | 'Discovery Call' | 'Proposal Sent' | 'Closed Won';
  clientName: string;
  value: number;
  service: string;
}

interface MondayItem {
  id: string;
  task: string;
  status: 'Working on it' | 'Stuck' | 'Done';
  owner: string;
  dueDate: string;
}

interface SheetRow {
  id: string;
  category: string;
  item: string;
  monthlyUsd: number;
  status: 'Paid' | 'Pending' | 'Budget';
}

interface SlideDeck {
  title: string;
  subtitle: string;
  slides: { id: string; header: string; bullet1: string; bullet2: string; notes: string }[];
}

export const WorkspaceStudioTab: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<WorkspaceCategory>('all');
  const [activeTool, setActiveTool] = useState<
    'notion' | 'trello' | 'clickup' | 'ghl' | 'monday' | 'canva' | 'docs' | 'sheets' | 'slides'
  >('notion');
  const [copied, setCopied] = useState(false);

  // 1. Notion State
  const [notionTitle, setNotionTitle] = useState(() => localStorage.getItem('pa_notion_title') || 'Client Onboarding & Async SOP Matrix');
  const [notionBlocks, setNotionBlocks] = useState<NotionBlock[]>(() => {
    const saved = localStorage.getItem('pa_notion_blocks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return [
      { id: '1', type: 'h1', text: 'Q1 Remote Operations Playbook' },
      { id: '2', type: 'bullet', text: 'Daily asynchronous standup summary posted by 09:00 UTC.' },
      { id: '3', type: 'todo', text: 'Verify staging environment API credentials and SSH keys.', checked: true },
      { id: '4', type: 'todo', text: 'Complete weekly RLHF rubric calibration check.', checked: false },
      { id: '5', type: 'callout', text: 'Important: All client deliverables require 2-pass review before submission.' },
    ];
  });
  const [newBlockText, setNewBlockText] = useState('');
  const [newBlockType, setNewBlockType] = useState<NotionBlock['type']>('bullet');

  // 2. Trello State
  const [trelloCards, setTrelloCards] = useState<TrelloCard[]>(() => {
    const saved = localStorage.getItem('pa_trello_cards');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return [
      { id: 'tc1', listId: 'todo', title: 'Refactor prompt parser for JSON schema compliance', priority: 'High', label: 'Engineering' },
      { id: 'tc2', listId: 'todo', title: 'Prepare contractor invoice for Feb retainer', priority: 'Med', label: 'Finance' },
      { id: 'tc3', listId: 'in-progress', title: 'Record 5-min async walkthrough for voice dataset', priority: 'High', label: 'AI Training' },
      { id: 'tc4', listId: 'done', title: 'Update README with staging deployment instructions', priority: 'Low', label: 'Docs' },
    ];
  });
  const [newCardTitle, setNewCardTitle] = useState('');
  const [newCardList, setNewCardList] = useState<TrelloCard['listId']>('todo');
  const [newCardPriority, setNewCardPriority] = useState<TrelloCard['priority']>('Med');
  const [newCardLabel, setNewCardLabel] = useState('General');

  // 3. ClickUp State
  const [clickupTasks, setClickupTasks] = useState<ClickUpTask[]>(() => {
    const saved = localStorage.getItem('pa_clickup_tasks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return [
      { id: 'cu1', title: 'Audit Python eval script latency spikes', status: 'In Review', priority: 'Urgent', assignee: 'Alex V.' },
      { id: 'cu2', title: 'Draft weekly founder status briefing', status: 'Open', priority: 'Normal', assignee: 'Sarah M.' },
      { id: 'cu3', title: 'Publish client onboarding SOP v2', status: 'Complete', priority: 'Low', assignee: 'DevOps' },
    ];
  });
  const [newCuTitle, setNewCuTitle] = useState('');
  const [newCuPriority, setNewCuPriority] = useState<ClickUpTask['priority']>('Normal');
  const [newCuAssignee, setNewCuAssignee] = useState('Self');

  // 4. GoHighLevel Pipeline State
  const [ghlLeads, setGhlLeads] = useState<GhlLead[]>(() => {
    const saved = localStorage.getItem('pa_ghl_leads');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return [
      { id: 'g1', stage: 'New Lead', clientName: 'Apex AI Labs', value: 3500, service: 'Voice Dataset Retainer' },
      { id: 'g2', stage: 'Discovery Call', clientName: 'NeuralScale Corp', value: 5000, service: 'RLHF Prompt Engineering' },
      { id: 'g3', stage: 'Proposal Sent', clientName: 'Quantum Metrics', value: 2400, service: 'Safety Audit' },
      { id: 'g4', stage: 'Closed Won', clientName: 'Vertex Solutions', value: 6000, service: 'Full Stack Sprint' },
    ];
  });
  const [newClientName, setNewClientName] = useState('');
  const [newClientVal, setNewClientVal] = useState(2500);
  const [newClientService, setNewClientService] = useState('AI Consultation');

  // 5. Monday.com State
  const [mondayItems, setMondayItems] = useState<MondayItem[]>(() => {
    const saved = localStorage.getItem('pa_monday_items');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return [
      { id: 'm1', task: 'Architecture review for streaming TTS pipeline', status: 'Working on it', owner: 'Alex', dueDate: '2026-11-30' },
      { id: 'm2', task: 'Cross-browser responsive testing on iOS Safari', status: 'Stuck', owner: 'Maria', dueDate: '2026-12-02' },
      { id: 'm3', task: 'Finalize quarterly payout ledger', status: 'Done', owner: 'Finance', dueDate: '2026-11-25' },
    ];
  });
  const [newMondayTask, setNewMondayTask] = useState('');
  const [newMondayOwner, setNewMondayOwner] = useState('Alex');
  const [newMondayDate, setNewMondayDate] = useState('2026-12-05');

  // 6. Canva Banner Studio State
  const [canvaHeadline, setCanvaHeadline] = useState('Remote AI Engineer & RLHF Specialist');
  const [canvaSub, setCanvaSub] = useState('Available for Q1 Contracts · Verified USD Payouts');
  const [canvaBg, setCanvaBg] = useState('from-blue-600 via-indigo-700 to-slate-900');
  const [canvaAspect, setCanvaAspect] = useState<'16:9' | '1:1'>('16:9');

  // 7. Google Docs State
  const [docTitle, setDocTitle] = useState(() => localStorage.getItem('pa_doc_title') || 'Client Engagement Scope & Deliverables');
  const [docContent, setDocContent] = useState(() => localStorage.getItem('pa_doc_content') || '# Executive Summary\n\nThis document outlines the scope of work, technical requirements, and milestone payment terms for remote engineering advisory services.\n\n## 1. Objectives\n- Implement low-latency streaming inference.\n- Establish robust safety guardrails and evaluation metrics.\n- Document all API endpoints in Markdown.\n\n## 2. Schedule & Deliverables\nWeekly updates are provided via Asynchronous Loom & Notion logs.');

  // 8. Google Sheets State
  const [sheetRows, setSheetRows] = useState<SheetRow[]>(() => {
    const saved = localStorage.getItem('pa_sheet_rows');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
    }
    return [
      { id: 'sr1', category: 'Infrastructure', item: 'AWS Cloud Hosting & GPU Staging', monthlyUsd: 340, status: 'Paid' },
      { id: 'sr2', category: 'Software Tools', item: 'Notion, Figma, Cursor & GitHub Copilot', monthlyUsd: 85, status: 'Paid' },
      { id: 'sr3', category: 'Insurance & Legal', item: 'Professional E&O Liability Policy', monthlyUsd: 120, status: 'Pending' },
      { id: 'sr4', category: 'Marketing', item: 'PlanetAI Hub Featured Role Pin', monthlyUsd: 79, status: 'Paid' },
    ];
  });
  const [newSheetCat, setNewSheetCat] = useState('Operations');
  const [newSheetItem, setNewSheetItem] = useState('');
  const [newSheetCost, setNewSheetCost] = useState(150);

  // 9. Google Slides State
  const [slideDeck, setSlideDeck] = useState<SlideDeck>(() => {
    const saved = localStorage.getItem('pa_slide_deck');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && Array.isArray(parsed.slides)) {
          return parsed;
        }
      } catch (e) { /* ignore */ }
    }
    return {
      title: 'Q1 AI Evaluation & Remote Engineering Pitch',
      subtitle: 'Prepared for Enterprise Partners & Frontier Labs',
      slides: [
        { id: 's1', header: 'Executive Summary', bullet1: 'Proven track record in RLHF preference grading & synthetic data curation.', bullet2: 'Zero-latency asynchronous communication protocol across US/EU time zones.', notes: 'Emphasize reliability and prior enterprise background.' },
        { id: 's2', header: 'Technical Stack & Tooling', bullet1: 'TypeScript, Python, FastAPI, Docker & PostgreSQL.', bullet2: 'Strict adherence to secure coding standards and zero key leakage.', notes: 'Showcase code quality and test coverage.' },
        { id: 's3', header: 'Engagement Milestones', bullet1: 'Week 1-2: Audit existing prompt pipelines and failure modes.', bullet2: 'Week 3-4: Deploy hardened evaluation harness with 99.4% precision.', notes: 'Clear timeline reassures stakeholders.' },
      ]
    };
  });
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);

  // Auto-save effects
  useEffect(() => {
    localStorage.setItem('pa_notion_title', notionTitle);
    localStorage.setItem('pa_notion_blocks', JSON.stringify(notionBlocks));
    localStorage.setItem('pa_trello_cards', JSON.stringify(trelloCards));
    localStorage.setItem('pa_clickup_tasks', JSON.stringify(clickupTasks));
    localStorage.setItem('pa_ghl_leads', JSON.stringify(ghlLeads));
    localStorage.setItem('pa_monday_items', JSON.stringify(mondayItems));
    localStorage.setItem('pa_doc_title', docTitle);
    localStorage.setItem('pa_doc_content', docContent);
    localStorage.setItem('pa_sheet_rows', JSON.stringify(sheetRows));
    localStorage.setItem('pa_slide_deck', JSON.stringify(slideDeck));
  }, [notionTitle, notionBlocks, trelloCards, clickupTasks, ghlLeads, mondayItems, docTitle, docContent, sheetRows, slideDeck]);

  const handleCopyMarkdown = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const tools = [
    { id: 'notion', name: 'Notion Workspace Builder', category: 'task-ops', icon: FileText, desc: 'Block & SOP page builder with Markdown export' },
    { id: 'trello', name: 'Trello Kanban Board', category: 'task-ops', icon: Kanban, desc: '3-column drag-ready task board' },
    { id: 'clickup', name: 'ClickUp Sprint Planner', category: 'task-ops', icon: Columns, desc: 'Priority task manager & status badges' },
    { id: 'ghl', name: 'GoHighLevel CRM Pipeline', category: 'crm-funnels', icon: Workflow, desc: 'Lead pipeline & deal value stage tracker' },
    { id: 'monday', name: 'Monday.com Work OS Grid', category: 'task-ops', icon: Table, desc: 'Color-coded deliverable table & owner tags' },
    { id: 'canva', name: 'Canva Quick Banner Studio', category: 'design-docs', icon: Image, desc: 'Quick social & spotlight graphic customizer' },
    { id: 'docs', name: 'Google Docs', category: 'design-docs', icon: FileText, desc: 'Distraction-free markdown writer & exporter' },
    { id: 'sheets', name: 'Google Sheets', category: 'design-docs', icon: FileSpreadsheet, desc: 'Monthly contractor expense & budget grid' },
    { id: 'slides', name: 'Google Slides', category: 'design-docs', icon: Presentation, desc: 'Pitch deck slide outliner & presenter notes' },
  ];

  const filteredTools = activeCategory === 'all'
    ? tools
    : tools.filter((t) => t.category === activeCategory);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 pb-24 sm:px-6 sm:pb-8">
      <ShareToast />

      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8] shrink-0" />
              <span>Offline-Ready Professional Suite</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Workspace &amp; Docs Studio
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your centralized operational command center. Access 9 fully interactive, browser-local productivity tools—Notion, Trello, ClickUp, GoHighLevel, Monday.com, Canva, Google Docs, Sheets, and Slides—without opening heavy desktop tabs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 shadow-2xs">
              <Save className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Auto-Saved Locally</span>
            </span>
          </div>
        </div>

        {/* Category Filter Buttons (Single-Column Mobile Layout) */}
        <div className="mt-6 border-t border-slate-200/80 pt-6">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Filter Workspaces by Category
          </p>
          <div className="grid grid-cols-1 gap-4 sm:flex sm:flex-wrap">
            {[
              { id: 'all', label: 'All 9 Workspaces' },
              { id: 'task-ops', label: 'Task & Project Ops' },
              { id: 'crm-funnels', label: 'CRM & Funnels' },
              { id: 'design-docs', label: 'Design & Cloud Docs' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id as WorkspaceCategory)}
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                  activeCategory === cat.id
                    ? 'border-blue-300 bg-blue-50 text-[#1D4ED8] shadow-xs'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="my-6">
        <HilltopBanner scriptSrc="//massivesalad.com/bLXjVLsFd.GklS0kYlWVc-/zeUm/9muaZXU_lkkfPuTbcy2eO/D/EL5VMnDTURthN/z/Ym4UMITykNwIO/QB" />
      </div>

      {/* 1-Minute Daily AI Evaluator Warm-Up */}
      <DailyAiWarmUpCard />

      {/* Tool Selector Grid (1-Column Mobile, 2-Column Small, 3-Column Desktop) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
          Select Active Workspace Tool
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTools.map((t) => {
            const Icon = t.icon;
            const isSelected = activeTool === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTool(t.id as any)}
                className={`flex w-full min-w-0 flex-col items-start gap-2 rounded-xl border p-4 sm:p-5 text-left transition-all ${
                  isSelected
                    ? 'border-blue-300 bg-blue-50/70 ring-1 ring-blue-300 text-slate-900 shadow-xs'
                    : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex w-full min-w-0 items-center gap-2.5">
                  <div className={`shrink-0 rounded-lg p-2 ${isSelected ? 'border border-blue-200 bg-white text-[#1D4ED8]' : 'border border-slate-200 bg-white text-slate-700'}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="min-w-0 font-display text-sm font-bold whitespace-normal break-words leading-snug text-slate-900">{t.name}</span>
                </div>
                <p className="w-full text-xs text-slate-600 whitespace-normal break-words leading-relaxed">{t.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* ACTIVE TOOL RENDERER */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-8 shadow-sm">

        {/* 1. NOTION WORKSPACE BUILDER */}
        {activeTool === 'notion' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="min-w-0 w-full sm:w-auto sm:flex-1">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  <FileText className="h-4 w-4 shrink-0" />
                  <span>Notion Workspace &amp; SOP Builder</span>
                </div>
                <div className="mt-1 grid w-full max-w-lg">
                  <h2
                    aria-hidden="true"
                    className="col-start-1 row-start-1 invisible whitespace-pre-wrap break-words font-display text-xl sm:text-2xl font-bold leading-snug border-b border-transparent"
                  >
                    {notionTitle || ' '}
                  </h2>
                  <textarea
                    rows={1}
                    aria-label="Notion workspace title"
                    value={notionTitle}
                    onChange={(e) => setNotionTitle(e.target.value.replace(/\n/g, ' '))}
                    className="col-start-1 row-start-1 w-full resize-none overflow-hidden whitespace-pre-wrap break-words font-display text-xl sm:text-2xl font-bold leading-snug text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-[#1D4ED8] focus:outline-hidden transition-colors"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const md = `# ${notionTitle}\n\n` + notionBlocks.map((b) => {
                      if (b.type === 'h1') return `# ${b.text}`;
                      if (b.type === 'h2') return `## ${b.text}`;
                      if (b.type === 'todo') return `- [${b.checked ? 'x' : ' '}] ${b.text}`;
                      if (b.type === 'callout') return `> 💡 **Callout:** ${b.text}`;
                      return `- ${b.text}`;
                    }).join('\n');
                    handleCopyMarkdown(md);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4 text-slate-500" />}
                  <span>{copied ? 'Copied Markdown!' : 'Copy Page Markdown'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const md = `# ${notionTitle}\n\n` + notionBlocks.map((b) => {
                      if (b.type === 'h1') return `# ${b.text}`;
                      if (b.type === 'h2') return `## ${b.text}`;
                      if (b.type === 'todo') return `- [${b.checked ? 'x' : ' '}] ${b.text}`;
                      if (b.type === 'callout') return `> 💡 **Callout:** ${b.text}`;
                      return `- ${b.text}`;
                    }).join('\n');
                    const slug = (notionTitle || 'notion-workspace')
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-|-$/g, '') || 'notion-workspace';
                    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${slug}.md`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-blue-100"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Export .md</span>
                </button>
              </div>
            </div>

            {/* Blocks List */}
            <div className="space-y-3">
              {notionBlocks.map((block) => (
                <div
                  key={block.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    {block.type === 'todo' ? (
                      <input
                        type="checkbox"
                        checked={block.checked}
                        onChange={(e) => {
                          setNotionBlocks(notionBlocks.map((b) => b.id === block.id ? { ...b, checked: e.target.checked } : b));
                        }}
                        className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-[#1D4ED8] focus:ring-[#1D4ED8]"
                      />
                    ) : (
                      <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-slate-400 mt-0.5 px-1.5 py-0.5 rounded bg-slate-200/60">
                        {block.type}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm break-words ${block.checked ? 'line-through text-slate-400' : 'text-slate-800 font-medium'}`}>
                        {block.text}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end sm:justify-start gap-1.5 shrink-0 pl-7 sm:pl-0">
                    <QuickRemindButton
                      taskTitle={block.text}
                      source="Workspace · Notion"
                      compact
                    />
                    <button
                      type="button"
                      aria-label="Delete block"
                      onClick={() => setNotionBlocks(notionBlocks.filter((b) => b.id !== block.id))}
                      className="text-slate-400 hover:text-red-600 p-1 shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Block Form */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <p className="text-xs font-semibold text-slate-700">Add New Notion Block</p>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={newBlockType}
                  onChange={(e) => setNewBlockType(e.target.value as any)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#1D4ED8] focus:outline-hidden"
                >
                  <option value="bullet">Bullet Point</option>
                  <option value="todo">Task Checkbox</option>
                  <option value="h1">Heading 1</option>
                  <option value="h2">Heading 2</option>
                  <option value="callout">Callout Box</option>
                </select>
                <input
                  type="text"
                  placeholder="Type block text or SOP step..."
                  value={newBlockText}
                  onChange={(e) => setNewBlockText(e.target.value)}
                  className="flex-1 min-w-[200px] rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newBlockText.trim()) return;
                    setNotionBlocks([
                      ...notionBlocks,
                      { id: Date.now().toString(), type: newBlockType, text: newBlockText, checked: false }
                    ]);
                    setNewBlockText('');
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Block</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. TRELLO KANBAN BOARD */}
        {activeTool === 'trello' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  <Kanban className="h-4 w-4" />
                  <span>Trello Kanban Task Board</span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 mt-1">Sprint Deliverables &amp; Backlog</h2>
              </div>
            </div>

            {/* Add Card Form */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <p className="text-xs font-semibold text-slate-700">Add New Kanban Card</p>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  placeholder="Task title..."
                  value={newCardTitle}
                  onChange={(e) => setNewCardTitle(e.target.value)}
                  className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden"
                />
                <select
                  value={newCardList}
                  onChange={(e) => setNewCardList(e.target.value as any)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                >
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    if (!newCardTitle.trim()) return;
                    setTrelloCards([
                      ...trelloCards,
                      { id: Date.now().toString(), listId: newCardList, title: newCardTitle, priority: newCardPriority, label: newCardLabel }
                    ]);
                    setNewCardTitle('');
                  }}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Card</span>
                </button>
              </div>
            </div>

            {/* 3 Columns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { id: 'todo', title: 'To Do Backlog', bg: 'bg-slate-50 border-slate-200' },
                { id: 'in-progress', title: 'In Progress', bg: 'bg-blue-50/50 border-blue-200' },
                { id: 'done', title: 'Completed', bg: 'bg-emerald-50/50 border-emerald-200' },
              ].map((col) => (
                <div key={col.id} className={`rounded-xl border p-4 space-y-3 ${col.bg}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-bold text-slate-800 uppercase tracking-wider">
                      {col.title}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 border border-slate-200">
                      {trelloCards.filter((c) => c.listId === col.id).length}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {trelloCards.filter((c) => c.listId === col.id).map((card) => (
                      <div key={card.id} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                            {card.label}
                          </span>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            card.priority === 'High' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {card.priority}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-800 leading-snug">{card.title}</p>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                          <select
                            value={card.listId}
                            onChange={(e) => {
                              const val = e.target.value as any;
                              setTrelloCards(trelloCards.map((c) => c.id === card.id ? { ...c, listId: val } : c));
                            }}
                            className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700"
                          >
                            <option value="todo">→ To Do</option>
                            <option value="in-progress">→ In Progress</option>
                            <option value="done">→ Done</option>
                          </select>
                          <div className="flex items-center gap-1.5">
                            <QuickRemindButton
                              taskTitle={card.title}
                              source="Workspace · Trello"
                              compact
                            />
                            <button
                              type="button"
                              onClick={() => setTrelloCards(trelloCards.filter((c) => c.id !== card.id))}
                              className="text-slate-400 hover:text-red-600 p-1"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. CLICKUP SPRINT PLANNER */}
        {activeTool === 'clickup' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  <Columns className="h-4 w-4" />
                  <span>ClickUp Sprint Task Manager</span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 mt-1">Priority Tasks &amp; Assignees</h2>
              </div>
            </div>

            {/* Add Task Form */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <p className="text-xs font-semibold text-slate-700">Create Sprint Task</p>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  placeholder="Task objective..."
                  value={newCuTitle}
                  onChange={(e) => setNewCuTitle(e.target.value)}
                  className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden"
                />
                <select
                  value={newCuPriority}
                  onChange={(e) => setNewCuPriority(e.target.value as any)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                >
                  <option value="Urgent">Urgent Priority</option>
                  <option value="Normal">Normal Priority</option>
                  <option value="Low">Low Priority</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    if (!newCuTitle.trim()) return;
                    setClickupTasks([
                      ...clickupTasks,
                      { id: Date.now().toString(), title: newCuTitle, status: 'Open', priority: newCuPriority, assignee: newCuAssignee }
                    ]);
                    setNewCuTitle('');
                  }}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Task</span>
                </button>
              </div>
            </div>

            {/* Task Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 font-display font-semibold text-slate-700">
                  <tr>
                    <th className="p-3">Task Objective</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Priority</th>
                    <th className="p-3">Assignee</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {clickupTasks.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-medium text-slate-800">{t.title}</td>
                      <td className="p-3">
                        <select
                          value={t.status}
                          onChange={(e) => setClickupTasks(clickupTasks.map((x) => x.id === t.id ? { ...x, status: e.target.value as any } : x))}
                          className={`rounded-md px-2.5 py-1 font-semibold text-[11px] ${
                            t.status === 'Complete' ? 'bg-emerald-100 text-emerald-800' :
                            t.status === 'In Review' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          <option value="Open">Open</option>
                          <option value="In Review">In Review</option>
                          <option value="Complete">Complete</option>
                        </select>
                      </td>
                      <td className="p-3">
                        <span className={`font-semibold ${t.priority === 'Urgent' ? 'text-red-600' : 'text-slate-600'}`}>
                          {t.priority}
                        </span>
                      </td>
                      <td className="p-3 text-slate-600">{t.assignee}</td>
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <QuickRemindButton
                            taskTitle={t.title}
                            source="Workspace · ClickUp"
                            compact
                          />
                          <button
                            type="button"
                            onClick={() => setClickupTasks(clickupTasks.filter((x) => x.id !== t.id))}
                            className="text-slate-400 hover:text-red-600 p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. GOHIGHLEVEL PIPELINE */}
        {activeTool === 'ghl' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  <Workflow className="h-4 w-4" />
                  <span>GoHighLevel Lead Pipeline &amp; CRM</span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 mt-1">Client Deal Stages &amp; Valuations</h2>
              </div>
            </div>

            {/* Add Lead Form */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <p className="text-xs font-semibold text-slate-700">Add Pipeline Prospect</p>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  placeholder="Client / Company Name..."
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden"
                />
                <input
                  type="number"
                  placeholder="Value USD ($)..."
                  value={newClientVal}
                  onChange={(e) => setNewClientVal(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden"
                />
                <input
                  type="text"
                  placeholder="Service description..."
                  value={newClientService}
                  onChange={(e) => setNewClientService(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newClientName.trim()) return;
                    setGhlLeads([
                      ...ghlLeads,
                      { id: Date.now().toString(), stage: 'New Lead', clientName: newClientName, value: newClientVal, service: newClientService }
                    ]);
                    setNewClientName('');
                  }}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Prospect</span>
                </button>
              </div>
            </div>

            {/* Pipeline Stage Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { id: 'New Lead', bg: 'border-slate-200 bg-slate-50' },
                { id: 'Discovery Call', bg: 'border-blue-200 bg-blue-50/50' },
                { id: 'Proposal Sent', bg: 'border-amber-200 bg-amber-50/50' },
                { id: 'Closed Won', bg: 'border-emerald-200 bg-emerald-50/50' },
              ].map((st) => (
                <div key={st.id} className={`rounded-xl border p-4 space-y-3 ${st.bg}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-bold text-slate-800 uppercase tracking-wider">{st.id}</span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 border border-slate-200">
                      ${ghlLeads.filter((l) => l.stage === st.id).reduce((sum, l) => sum + l.value, 0).toLocaleString()}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {ghlLeads.filter((l) => l.stage === st.id).map((lead) => (
                      <div key={lead.id} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-display text-xs font-bold text-slate-900">{lead.clientName}</span>
                          <span className="font-mono text-xs font-bold text-emerald-700">${lead.value.toLocaleString()}</span>
                        </div>
                        <p className="text-[11px] text-slate-600">{lead.service}</p>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <select
                            value={lead.stage}
                            onChange={(e) => setGhlLeads(ghlLeads.map((l) => l.id === lead.id ? { ...l, stage: e.target.value as any } : l))}
                            className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700"
                          >
                            <option value="New Lead">→ New Lead</option>
                            <option value="Discovery Call">→ Discovery</option>
                            <option value="Proposal Sent">→ Proposal</option>
                            <option value="Closed Won">→ Closed Won</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => setGhlLeads(ghlLeads.filter((l) => l.id !== lead.id))}
                            className="text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. MONDAY.COM WORK OS */}
        {activeTool === 'monday' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  <Table className="h-4 w-4" />
                  <span>Monday.com Work OS Deliverables</span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 mt-1">Color-Coded Status &amp; Deadlines</h2>
              </div>
            </div>

            {/* Add Item Form */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <p className="text-xs font-semibold text-slate-700">Add Work Item</p>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  placeholder="Deliverable task..."
                  value={newMondayTask}
                  onChange={(e) => setNewMondayTask(e.target.value)}
                  className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden"
                />
                <input
                  type="text"
                  placeholder="Owner..."
                  value={newMondayOwner}
                  onChange={(e) => setNewMondayOwner(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newMondayTask.trim()) return;
                    setMondayItems([
                      ...mondayItems,
                      { id: Date.now().toString(), task: newMondayTask, status: 'Working on it', owner: newMondayOwner, dueDate: newMondayDate }
                    ]);
                    setNewMondayTask('');
                  }}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Item</span>
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 font-display font-semibold text-slate-700">
                  <tr>
                    <th className="p-3">Deliverable Item</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Owner</th>
                    <th className="p-3">Due Date</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {mondayItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-medium text-slate-800">{item.task}</td>
                      <td className="p-3">
                        <select
                          value={item.status}
                          onChange={(e) => setMondayItems(mondayItems.map((x) => x.id === item.id ? { ...x, status: e.target.value as any } : x))}
                          className={`rounded-md px-2.5 py-1 font-semibold text-[11px] ${
                            item.status === 'Done' ? 'bg-emerald-100 text-emerald-800' :
                            item.status === 'Stuck' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          <option value="Working on it">Working on it</option>
                          <option value="Stuck">Stuck</option>
                          <option value="Done">Done</option>
                        </select>
                      </td>
                      <td className="p-3 text-slate-600 font-medium">{item.owner}</td>
                      <td className="p-3 font-mono text-slate-600">{item.dueDate}</td>
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <QuickRemindButton
                            taskTitle={item.task}
                            source="Workspace · Monday"
                            compact
                          />
                          <button
                            type="button"
                            onClick={() => setMondayItems(mondayItems.filter((x) => x.id !== item.id))}
                            className="text-slate-400 hover:text-red-600 p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. CANVA BANNER STUDIO */}
        {activeTool === 'canva' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  <Image className="h-4 w-4" />
                  <span>Canva Quick Social &amp; Banner Studio</span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 mt-1">Design Custom Thumbnails &amp; Spotlights</h2>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Controls */}
              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Headline Text</label>
                  <input
                    type="text"
                    value={canvaHeadline}
                    onChange={(e) => setCanvaHeadline(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Subheadline Text</label>
                  <input
                    type="text"
                    value={canvaSub}
                    onChange={(e) => setCanvaSub(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Background Gradient</label>
                  <select
                    value={canvaBg}
                    onChange={(e) => setCanvaBg(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
                  >
                    <option value="from-blue-600 via-indigo-700 to-slate-900">Classic Blue / Indigo</option>
                    <option value="from-emerald-600 via-teal-700 to-slate-900">Emerald / Teal Tech</option>
                    <option value="from-purple-600 via-indigo-700 to-slate-900">Vibrant Purple / Indigo</option>
                    <option value="from-slate-900 via-slate-800 to-slate-950">Dark Charcoal Minimal</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Aspect Ratio</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCanvaAspect('16:9')}
                      className={`flex-1 rounded-lg border py-2 text-xs font-semibold ${canvaAspect === '16:9' ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]' : 'bg-white text-slate-700 border-slate-200'}`}
                    >
                      16:9 Landscape (Hero/Video)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCanvaAspect('1:1')}
                      className={`flex-1 rounded-lg border py-2 text-xs font-semibold ${canvaAspect === '1:1' ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]' : 'bg-white text-slate-700 border-slate-200'}`}
                    >
                      1:1 Square (Social Post)
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Preview */}
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
                <div className={`w-full rounded-2xl bg-gradient-to-br ${canvaBg} p-8 shadow-2xl flex flex-col items-center justify-center text-white ${canvaAspect === '16:9' ? 'aspect-video' : 'aspect-square'}`}>
                  <span className="rounded-full bg-white/20 px-3 py-1 font-mono text-[11px] font-semibold tracking-wider text-white backdrop-blur-md mb-4 border border-white/20">
                    PlanetAI Hub Banner Studio
                  </span>
                  <h3 className="font-display text-xl font-bold tracking-tight sm:text-2xl text-balance">
                    {canvaHeadline}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-200 font-medium">
                    {canvaSub}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => alert('Banner preview rendered successfully! Ready for export.')}
                  className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-slate-900 shadow-sm hover:bg-slate-100"
                >
                  <Download className="h-4 w-4 text-[#1D4ED8]" />
                  <span>Download Graphic Asset</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 7. GOOGLE DOCS WRITER */}
        {activeTool === 'docs' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  <FileText className="h-4 w-4" />
                  <span>Google Docs Distraction-Free Writer</span>
                </div>
                <input
                  type="text"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="mt-1 font-display text-2xl font-bold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-[#1D4ED8] focus:outline-hidden w-full max-w-lg"
                />
              </div>
              <button
                type="button"
                onClick={() => handleCopyMarkdown(`# ${docTitle}\n\n${docContent}`)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4 text-slate-500" />}
                <span>{copied ? 'Copied Document!' : 'Copy Document Markdown'}</span>
              </button>
            </div>

            <textarea
              rows={12}
              value={docContent}
              onChange={(e) => setDocContent(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 focus:border-[#1D4ED8] focus:bg-white focus:outline-hidden"
              placeholder="Write SOPs, executive briefings, or client contracts here..."
            />
          </div>
        )}

        {/* 8. GOOGLE SHEETS BUDGET */}
        {activeTool === 'sheets' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>Google Sheets Contractor Financial Grid</span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 mt-1">Monthly Expenses &amp; Tooling Budgets</h2>
              </div>
              <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-2">
                <span className="text-xs text-blue-800 font-semibold">Total Monthly Outlay: </span>
                <span className="font-mono text-sm font-bold text-[#1D4ED8]">
                  ${sheetRows.reduce((sum, r) => sum + r.monthlyUsd, 0).toLocaleString()} USD
                </span>
              </div>
            </div>

            {/* Add Row Form */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <p className="text-xs font-semibold text-slate-700">Add Expense Item</p>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  placeholder="Category (e.g. Software)..."
                  value={newSheetCat}
                  onChange={(e) => setNewSheetCat(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden"
                />
                <input
                  type="text"
                  placeholder="Item description..."
                  value={newSheetItem}
                  onChange={(e) => setNewSheetItem(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden"
                />
                <input
                  type="number"
                  placeholder="Monthly USD ($)..."
                  value={newSheetCost}
                  onChange={(e) => setNewSheetCost(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newSheetItem.trim()) return;
                    setSheetRows([
                      ...sheetRows,
                      { id: Date.now().toString(), category: newSheetCat, item: newSheetItem, monthlyUsd: newSheetCost, status: 'Pending' }
                    ]);
                    setNewSheetItem('');
                  }}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Expense</span>
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 font-display font-semibold text-slate-700">
                  <tr>
                    <th className="p-3">Category</th>
                    <th className="p-3">Item / Service</th>
                    <th className="p-3">Monthly Cost (USD)</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sheetRows.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-semibold text-slate-700">{r.category}</td>
                      <td className="p-3 font-medium text-slate-900">{r.item}</td>
                      <td className="p-3 font-mono font-bold text-slate-800">${r.monthlyUsd.toLocaleString()}</td>
                      <td className="p-3">
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          r.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSheetRows(sheetRows.filter((x) => x.id !== r.id))}
                          className="text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 9. GOOGLE SLIDES PITCH DECK */}
        {activeTool === 'slides' && (() => {
          const safeSlides =
            Array.isArray(slideDeck?.slides) && slideDeck.slides.length > 0
              ? slideDeck.slides
              : [
                  {
                    id: 'fallback-s1',
                    header: 'Executive Summary',
                    bullet1: 'Remote engineering & AI evaluation workflow overview.',
                    bullet2: 'Browser-local slide deck outliner.',
                    notes: 'Ready to customize.',
                  },
                ];
          const safeSlideIdx = Math.min(
            Math.max(0, currentSlideIdx),
            safeSlides.length - 1
          );
          const activeSlide = safeSlides[safeSlideIdx];
          return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  <Presentation className="h-4 w-4" />
                  <span>Google Slides Pitch Deck Outliner</span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 mt-1">{slideDeck?.title || 'Pitch Deck'}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentSlideIdx(Math.max(0, safeSlideIdx - 1))}
                  disabled={safeSlideIdx === 0}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                >
                  ← Prev Slide
                </button>
                <span className="font-mono text-xs font-bold text-slate-600">
                  Slide {safeSlideIdx + 1} of {safeSlides.length}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentSlideIdx(Math.min(safeSlides.length - 1, safeSlideIdx + 1))}
                  disabled={safeSlideIdx === safeSlides.length - 1}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                >
                  Next Slide →
                </button>
              </div>
            </div>

            {/* Slide Viewer Box */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8 text-slate-900 shadow-xs aspect-video flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <span className="rounded-full bg-blue-50 px-3 py-1 font-mono text-xs font-semibold text-[#1D4ED8] border border-blue-200">
                  Slide {safeSlideIdx + 1}
                </span>
                <span className="text-xs text-slate-500 font-medium">PlanetAI Hub Deck Outliner</span>
              </div>

              <div className="space-y-4 my-auto py-4">
                <h3 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {activeSlide.header}
                </h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  <li className="flex items-start gap-2">
                    <span className="text-[#1D4ED8] font-bold">•</span>
                    <span>{activeSlide.bullet1}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#1D4ED8] font-bold">•</span>
                    <span>{activeSlide.bullet2}</span>
                  </li>
                </ul>
              </div>

              <div className="border-t border-slate-200 pt-3 flex items-center justify-between gap-2 text-xs text-slate-500">
                <span>Presenter Notes: {activeSlide.notes}</span>
                <button
                  type="button"
                  onClick={() => handleCopyMarkdown(`# ${activeSlide.header}\n- ${activeSlide.bullet1}\n- ${activeSlide.bullet2}`)}
                  className="text-[#1D4ED8] hover:text-[#1E40AF] font-semibold underline shrink-0"
                >
                  {copied ? 'Copied Slide!' : 'Copy Slide'}
                </button>
              </div>
            </div>
          </div>
          );
        })()}

        {/* 1-Click Prompt & Snippet Vault */}
        <PromptSnippetVault />

        {/* 650+ Word Publisher Reference Guide & FAQ */}
        <PublisherReferenceGuide guideId="workspace-studio" />
      </div>
    </div>
  );
};
