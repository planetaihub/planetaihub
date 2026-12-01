import React from 'react';
import { BookOpen, CheckCircle2, Compass, HelpCircle } from 'lucide-react';
import { HilltopBanner } from './HilltopBanner';

export type PublisherGuideId =
  | 'dev-tools'
  | 'finance-docs'
  | 'live-earning'
  | 'health-weather'
  | 'workspace-studio';

interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

interface GuideFaq {
  question: string;
  answer: string;
}

interface PublisherGuideContent {
  kicker: string;
  title: string;
  intro: string;
  sections: GuideSection[];
  scenarioTitle: string;
  scenarioBody: string;
  faqs: GuideFaq[];
}

const PUBLISHER_GUIDES: Record<PublisherGuideId, PublisherGuideContent> = {
  'dev-tools': {
    kicker: 'Publisher Engineering & Cloud Compliance Handbook',
    title:
      'Complete Technical Guide to Publisher ads.txt, Crawler robots.txt, GDPR/CCPA Privacy Compliance & Cloud Cost Optimization',
    intro:
      'Launching a profitable SaaS product, developer portal, or content publication requires more than shipping clean TypeScript components. Search crawlers, advertising verification bots, privacy regulators, and cloud billing meters all evaluate how your static root files, consent flows, and asset delivery pipelines behave in production.',
    sections: [
      {
        heading: '1. Understanding ads.txt Verification & TAG Certification IDs',
        paragraphs: [
          'The Interactive Advertising Bureau (IAB) Authorized Digital Sellers specification—published as ads.txt at the root of your domain—prevents unauthorized domain spoofing and ensures programmatic ad buyers can verify that your publisher account legitimately owns the inventory. Each line uses four comma-separated fields: the advertising system domain (such as google.com), your publisher account identifier (pub-xxxxxxxxxxxxxxxx without the ca- prefix), the account relationship (DIRECT when you control the account or RESELLER when an agency manages inventory), and the optional Trustworthy Accountability Group (TAG) Certification Authority ID.',
          'For Google AdSense and Google Ad Manager publishers, the canonical TAG ID is f08c47fec0942fa0. When deploying single-page applications built with Vite, React, or Next.js to Cloudflare Pages or Netlify, a frequent pitfall is forgetting that SPA fallback rules (/* /index.html 200) can accidentally intercept /ads.txt and return HTML markup instead of plain text. Always place ads.txt inside your public/ folder and define an explicit pass-through rule (/ads.txt /ads.txt 200) above the SPA catch-all inside public/_redirects.',
        ],
        bullets: [
          'Verify HTTP 200 status and Content-Type: text/plain directly via curl or browser DevTools before submitting an AdSense review.',
          'Never include extra HTML comments, trailing slashes on the domain field, or spaces inside the publisher ID string.',
          'Keep sitemap.xml and robots.txt explicitly whitelisted above SPA catch-all redirects in edge hosting configs.',
        ],
      },
      {
        heading: '2. Designing Crawler-Safe robots.txt Directives & AI Bot Controls',
        paragraphs: [
          'A well-structured robots.txt file guides search engines toward canonical editorial content while protecting private admin routes, staging endpoints, and duplicate parameter URLs from wasting crawl budget. Under the Robots Exclusion Protocol, User-agent: * establishes baseline rules for general search crawlers such as Googlebot and Bingbot, while explicit Sitemap directives point crawlers directly to your XML index.',
          'Modern publishers also balance search visibility against bulk LLM scraping. By defining targeted rules for crawlers such as GPTBot or CCBot separately from Googlebot and Mediapartners-Google, engineering teams can restrict archival dataset harvesting without blocking search indexing or AdSense content verification bots. Remember that robots.txt is an advisory crawl directive rather than an authentication boundary—sensitive internal dashboards should always be protected with server-side authentication.',
        ],
      },
      {
        heading: '3. GDPR/CCPA Privacy Disclosures & Zero-Dependency Consent Architecture',
        paragraphs: [
          'Operating an analytics-enabled web application or ad-supported publication across North America and Europe requires clear disclosure of how cookies, local storage, and third-party scripts process visitor data. Under the European General Data Protection Regulation (GDPR) and California Consumer Privacy Act (CCPA/CPRA), your privacy policy must transparently identify first-party operational storage, advertising cookie partners, opt-out mechanisms such as Google Ads Settings, and a monitored privacy contact address.',
          'Heavy third-party consent management scripts often inject hundreds of kilobytes of render-blocking JavaScript that degrade Core Web Vitals and trigger Cumulative Layout Shift (CLS). Generating a lightweight, self-contained HTML/CSS/JS banner backed by localStorage gives indie developers sub-millisecond rendering, predictable styling aligned with light SaaS surfaces, and explicit Essential Only versus Accept All controls.',
        ],
      },
      {
        heading: '4. Eliminating Asymmetric Cloud Egress Taxes on SaaS Assets',
        paragraphs: [
          'Once traffic scales, outbound bandwidth fees often surpass compute and storage charges. Legacy cloud object stores charge roughly $0.085 to $0.09 per gigabyte for internet egress, turning media-heavy AI applications or downloadable developer kits into unexpected monthly liabilities. Pairing aggressive edge caching (Cache-Control: public, max-age=31536000, immutable) with zero-egress S3-compatible providers such as Cloudflare R2 or Bandwidth Alliance partners reduces recurring bandwidth overhead dramatically while preserving standard SDK compatibility.',
        ],
        bullets: [
          'Benchmark Class A write operations ($0.0045–$0.005 per 1,000) separately from high-volume Class B read fetches.',
          'Cache immutable static bundles and tutorial thumbnails at the edge to absorb 75%–90% of origin requests.',
          'Audit JWT payload sizes and Cron UTC locks regularly to prevent bloated headers and duplicate scheduled billing jobs.',
        ],
      },
    ],
    scenarioTitle:
      'Real-World Remote Contractor Scenario: Pre-Launch Audit for a B2B SaaS Client',
    scenarioBody:
      'A freelance full-stack engineer onboarding a US analytics startup notices their staging Cloudflare Pages build returns an HTML 404 page at /ads.txt and blocks Googlebot inside an outdated robots.txt. Using the Compliance Generators above, the contractor generates a verified ads.txt, restores Googlebot + Sitemap access, embeds a lightweight localStorage cookie banner, and moves 12 TB of exported report archives onto zero-egress R2 storage—saving the client over $1,000/month while clearing publisher verification on the first pass.',
    faqs: [
      {
        question: 'Where do ads.txt and robots.txt live in a Vite + React project?',
        answer:
          'Place both files directly inside the public/ directory (public/ads.txt and public/robots.txt). During vite build, Vite copies files in public/ straight to the root of dist/ without hashing filenames.',
      },
      {
        question: 'Why does Cloudflare Pages sometimes serve HTML instead of ads.txt?',
        answer:
          'If a project uses a catch-all redirect rule or custom middleware without explicit static pass-through rules, requests to missing or edge-cached paths can fall back to index.html. Adding /ads.txt /ads.txt 200 before /* /index.html 200 in public/_redirects guarantees plain-text delivery.',
      },
      {
        question: 'Does blocking GPTBot affect Google Search or AdSense crawling?',
        answer:
          'No, provided you target User-agent: GPTBot specifically while keeping User-agent: Googlebot and User-agent: Mediapartners-Google permitted to crawl your public articles and directory pages.',
      },
      {
        question: 'Is a client-side cookie banner enough for basic publisher transparency?',
        answer:
          'For simple sites without invasive tracking, a clear banner linked to an up-to-date Privacy Policy covering advertising cookies and GDPR/CCPA rights establishes transparent notice; sites targeting EU personalized ads should also verify regional CMP requirements inside AdSense.',
      },
    ],
  },

  'finance-docs': {
    kicker: 'International Freelance Accounting & Payout Reference',
    title:
      '2026 International Remote Contractor Tax & Invoicing Handbook: US 1099-NEC, Canada T2125, UK IR35 & Cross-Border Payout Rails',
    intro:
      'Earning USD as an independent AI trainer, software engineer, or virtual operations specialist comes with higher gross hourly rates—alongside full responsibility for tax withholding, quarterly reserves, compliant invoicing, and cross-border currency conversion. Understanding how Tier-1 tax frameworks and modern payout rails interact prevents painful year-end surprises.',
    sections: [
      {
        heading: '1. United States 1099-NEC, Self-Employment Tax & Quarterly Estimates',
        paragraphs: [
          'US-based independent contractors working for AI labs, startups, or consulting agencies typically receive Form 1099-NEC (Nonemployee Compensation) rather than a W-2. Because no federal income tax, Social Security, or Medicare is withheld from payouts, contractors must account for the full 15.3% Self-Employment Tax (12.4% Social Security up to the annual wage cap plus 2.9% Medicare) alongside ordinary federal and state income brackets on Schedule C.',
          'Most solo practitioners avoid underpayment penalties by transferring 25% to 30% of every client settlement into a dedicated high-yield tax reserve account and submitting quarterly estimated payments (Form 1040-ES) in April, June, September, and January. Deductible business expenses—such as cloud staging servers, acoustic microphones, ergonomic seating, software subscriptions, and Errors & Omissions insurance—directly lower net taxable Schedule C profit.',
        ],
        bullets: [
          'Use the 1.45x–1.60x rule when comparing a 1099 hourly rate against a salaried W-2 offer with healthcare and paid leave.',
          'Track deductible hardware and SaaS subscriptions monthly rather than reconstructing bank statements in March.',
          'Keep signed W-9 forms and itemized PDF invoices organized per client for clean audit trails.',
        ],
      },
      {
        heading: '2. Canada T2125 Sole Proprietors & UK IR35 Off-Payroll Rules',
        paragraphs: [
          'Canadian remote contractors operating as sole proprietors report global USD freelancing income in Canadian Dollars (CAD) on Form T2125 (Statement of Business or Professional Activities) using Bank of Canada exchange rates. Once taxable worldwide supplies exceed CAD $30,000 over four consecutive quarters, businesses must register for a GST/HST account—though services exported exclusively to non-resident US corporations are frequently zero-rated (0% tax charged while retaining input tax credit eligibility).',
          'In the United Kingdom, remote engineers contracting for UK clients must evaluate IR35 off-payroll working rules, which determine whether a role reflects genuine self-employment (Outside IR35, taxed through Self Assessment or a Limited Company) or disguised employment (Inside IR35, subject to PAYE and National Insurance deductions). Contracts with foreign US entities that lack a UK permanent establishment place IR35 status responsibility directly on the UK contractor’s intermediary, making clear Statement of Work deliverables, substitution clauses, and independent equipment ownership essential.',
        ],
      },
      {
        heading: '3. Comparing Cross-Border Payout Rails: ACH, Wise, PayPal, Stripe & SWIFT',
        paragraphs: [
          'Headline hourly rates tell only half the story; net take-home pay depends heavily on the settlement rail between your client’s accounts payable team and your local bank. Domestic US ACH / Direct Deposit transfers typically cost 0% for contractors and clear within one to two business days. For international contractors in Canada, the UK, Europe, or APAC, multi-currency accounts such as Wise provide local USD routing details alongside transparent mid-market FX conversion spreads.',
          'By contrast, standard retail payment wallets and card gateways often deduct 2.9% to 4.4% in processing fees plus an additional 2.5% to 3.5% hidden foreign-exchange spread. Across $4,500 in monthly billings, choosing a low-fee ACH or Wise rail instead of a 4.4% legacy checkout gateway preserves nearly $2,400 per year in net income—money that can fund an entire retirement contribution or commercial liability policy.',
        ],
        bullets: [
          'Specify ACH / Direct Deposit or Wise Multi-Currency details explicitly on every invoice to prevent default high-fee transfers.',
          'Standardize payment terms (Net-7 or Net-15) with a clearly stated late-fee clause (e.g., 1.5%/month) inside your Master Services Agreement.',
          'Always reconcile invoice totals in your contract currency (USD) separately from local FX settlement receipts.',
        ],
      },
    ],
    scenarioTitle:
      'Real-World Remote Contractor Scenario: Structuring a $65/hr Cross-Border AI Retainer',
    scenarioBody:
      'A remote Python evaluation specialist based in Toronto lands a 25-hour/week contract with a San Francisco AI lab at $65/hr USD (~$6,500/month). Instead of accepting PayPal payouts that would lose ~4.4% plus FX markups (~$350/month lost), the contractor configures an itemized Net-15 USD invoice routed to a Wise USD local ACH account, sets aside 28% automatically for CRA T2125 income and CPP contributions, and tracks deductible home-office and GPU expenses monthly.',
    faqs: [
      {
        question: 'How much should a new US 1099 contractor set aside for taxes?',
        answer:
          'A practical baseline is 25% to 30% of net profit (gross contractor revenue minus legitimate business expenses), covering both the 15.3% self-employment tax and federal/state income tax.',
      },
      {
        question: 'Do non-US contractors pay US income tax on remote US client work?',
        answer:
          'Generally, non-US residents performing work physically outside the United States submit Form W-8BEN (or W-8BEN-E for entities) to certify foreign status so US clients do not withhold 30% federal tax; income is instead reported in the contractor’s home country.',
      },
      {
        question: 'What details must appear on a professional B2B contractor invoice?',
        answer:
          'Include a unique sequential invoice number, issue and due dates (e.g., Net-15), legal business names and addresses, itemized hours or milestone deliverables, currency (USD), and exact payout instructions (ACH/Wise/SWIFT).',
      },
      {
        question: 'Is PlanetAI Hub’s tax and insurance math formal financial advice?',
        answer:
          'No. All calculators here provide educational mathematical modeling; always confirm jurisdiction-specific filings, GST/HST thresholds, or IR35 determinations with a licensed CPA, chartered accountant, or tax attorney.',
      },
    ],
  },

  'live-earning': {
    kicker: 'Contributor Productivity & Rate Economics Guide',
    title:
      'Asynchronous Shift Management, Focus Cadence & Effective Hourly Rate Optimization for Remote AI Contributors',
    intro:
      'Remote AI data annotation, RLHF reasoning evaluation, voice recording, and microtask contracts offer unmatched geographic freedom—yet unstructured schedules often lead to fragmented attention and lower real earnings than headline pay rates promise. Treating asynchronous platform work with the rigor of an independent studio maximizes both acceptance ratings and net hourly yield.',
    sections: [
      {
        heading: '1. Measuring Effective Hourly Rate (EHR) Beyond Headline Pay',
        paragraphs: [
          'When evaluating platforms ranging from $6–$14/hr starter tasks to $45–$85/hr specialist coding and domain audits, experienced contributors track Effective Hourly Rate (EHR): total verified payouts divided by every minute invested, including unpaid onboarding quizzes, rubric reading, queue waiting time, and payout transfer fees.',
          'For example, a project advertising $30/hr that requires 45 minutes of unpaid guideline calibration for a 90-minute task batch yields an effective rate of $20/hr—whereas a recurring $24/hr project with stable queues and clean rubrics delivers higher weekly earnings with less cognitive friction. Logging active session blocks with a live shift timer reveals which platforms and task queues consistently reward your skill profile.',
        ],
        bullets: [
          'Calculate EHR weekly by dividing net settled payouts by total logged workstation hours (active + prep time).',
          'Prioritize recurring projects where calibration scores unlock persistent queues rather than constantly switching onboarding exams.',
          'Filter out platforms with opaque rejection policies or high withdrawal fees that erode small balances.',
        ],
      },
      {
        heading: '2. Structuring High-Accuracy Focus Cadences for RLHF & Audio Batches',
        paragraphs: [
          'Evaluating multi-step LLM reasoning chains, debugging edge cases, or recording clean conversational voice samples requires sustained executive focus. Quality assurance teams flag fatigue-induced errors quickly—such as copying generic boilerplate critiques or missing subtle factual hallucinations late in a four-hour marathon session.',
          'High-performing contributors work in disciplined 50-minute deep-work sprints followed by 10-minute off-screen recovery blocks. During active sprints, silence unrelated social tabs, keep project rubric checklists open side-by-side, and batch similar task types (such as code verification vs. creative tone grading) so your brain avoids costly context-switching overhead.',
        ],
      },
      {
        heading: '3. Aligning Asynchronous Shifts With Tier-1 Queue Refreshes',
        paragraphs: [
          'Even though remote AI platforms are asynchronous, engineering and operations teams in San Francisco, New York, Toronto, and London frequently release fresh evaluation batches, bonus multipliers, and live qualification waves during North American and UK business overlaps (8:00 AM–12:00 PM EST / 1:00 PM–5:00 PM GMT). Checking queue availability around those core windows while banking steady background sessions during off-peak local hours stabilizes weekly income.',
        ],
        bullets: [
          'Batch technical onboarding assessments when rested at the start of your primary energy peak—never at midnight after a full shift.',
          'Maintain two to three vetted backup platforms so single-client queue pauses never drop your weekly utilization to zero.',
          'Track minimum payout thresholds and weekly settlement windows (e.g., Tuesday/Friday ACH or Wise batches) in a simple ledger.',
        ],
      },
    ],
    scenarioTitle:
      'Real-World Contributor Scenario: Lifting Effective Pay From $16/hr to $38/hr',
    scenarioBody:
      'A bilingual engineering graduate starts on general annotation queues averaging $16/hr while spending excessive time hunting for open batches. By logging two weeks in the Shift Earnings Timer, she notices her STEM debugging and bilingual voice tasks yield 2.4x higher net hourly output with zero unpaid idle time. She focuses exclusively on two specialist pipelines during the 9:00 AM EST batch release window, saves reusable failure-localization checklists, and doubles her weekly net income in fewer total hours.',
    faqs: [
      {
        question: 'How many active platforms should a remote AI contributor keep on roster?',
        answer:
          'Maintaining two primary high-rate platforms plus one reliable starter or voice backup platform protects your income whenever a client pauses a training sprint for model retraining.',
      },
      {
        question: 'Why do platforms reject submissions even when the final answer looks right?',
        answer:
          'Most frontier labs grade process fidelity as heavily as final answers: missing intermediate step localization, weak rubric justification, or background noise above -55 dBFS in audio clips trigger automated QA flags.',
      },
      {
        question: 'Does the Live Shift & USD Earnings Timer send my data to any server?',
        answer:
          'No. Your hourly rate, elapsed shift time, and daily totals stay strictly in your browser’s localStorage with zero account login required.',
      },
      {
        question: 'What is the best way to bridge from $10/hr microtasks to $45+/hr specialist roles?',
        answer:
          'Build verifiable domain proof—such as clean Python/TypeScript debugging samples, structured RLHF rubrics, or studio-quiet bilingual audio tests—and apply directly through specialist ATS portals.',
      },
    ],
  },

  'health-weather': {
    kicker: 'Remote Ergonomics & Visual Sustainability Protocol',
    title:
      'Remote Ergonomics, Circadian Lighting & the 20-20-20 Visual Strain Protocol for Full-Time Desk Workers',
    intro:
      'Full-time remote engineers, AI evaluators, and operations specialists routinely spend eight to ten hours a day looking at back-lit displays from home offices that were never engineered for occupational ergonomics. Small daily posture drifts and uninterrupted near-focus strain accumulate silently into neck tension, dry eyes, afternoon brain fog, and disrupted sleep.',
    sections: [
      {
        heading: '1. Neutral Desk Geometry: Monitor Height, Wrists & Lumbar Support',
        paragraphs: [
          'Working directly on a flat laptop screen forces cervical flexion—tilting the head forward 30 to 45 degrees adds roughly 40 to 50 pounds of effective load onto the upper cervical spine. Elevating your primary display on a stand or monitor arm so the top third of the screen sits at seated eye level, paired with an external keyboard and mouse, restores neutral head alignment immediately.',
          'Keep elbows bent near 90 degrees with forearms parallel to the floor and wrists straight rather than cocked upward on a thick keyboard palm rest. Feet should rest flat on the floor or a firm footrest so pelvic tilt supports the natural inward curve of the lower lumbar spine.',
        ],
        bullets: [
          'Position monitors 20 to 28 inches (roughly arm’s length) from your eyes to minimize accommodation strain.',
          'Alternate between seated posture and brief standing intervals every 45–60 minutes rather than staying locked in either position all day.',
          'Keep frequently referenced items (notebooks, microphones, water bottles) within comfortable forearm reach to prevent repetitive shoulder twisting.',
        ],
      },
      {
        heading: '2. Clinical Evidence Behind the 20-20-20 Visual Strain Protocol',
        paragraphs: [
          'Concentrating on dense code diffs, rubrics, or spreadsheets cuts normal human blink rates by up to 60%, accelerating tear-film evaporation and triggering Computer Vision Syndrome (CVS)—manifesting as burning eyes, blurred distance focus, and tension headaches. Continuous focus at 24 inches also keeps the ciliary muscles inside the eye contracted for hours without release.',
          'Ophthalmologists recommend the 20-20-20 rule: every 20 minutes of screen work, look away at an object at least 20 feet away (such as a window horizon or distant building) for at least 20 full seconds while blinking deliberately. That brief distance gaze relaxes the ciliary muscle completely, restores tear-film lubrication, and prevents late-afternoon visual fatigue without breaking workflow momentum.',
        ],
      },
      {
        heading: '3. Circadian Lighting, Glare Control & Local Micro-Climate Alignment',
        paragraphs: [
          'Human circadian rhythm relies on bright, blue-enriched ambient daylight during morning work hours followed by warmer, lower-intensity illumination in the evening. Placing your desk perpendicular to a window—rather than directly facing bright sunlight or sitting with a glaring window behind your screen—eliminates harsh contrast ratios that force pupils to constrict constantly.',
          'Checking local UV, temperature, and humidity conditions helps remote workers schedule short 10-minute outdoor walks during morning daylight peaks, supporting melatonin timing at night and keeping indoor office humidity balanced (40%–55% relative humidity) to prevent dry eyes and vocal fatigue during audio shifts.',
        ],
        bullets: [
          'Schedule a 10-minute outdoor daylight break before noon whenever local weather permits to anchor circadian alertness.',
          'Match display brightness roughly to the ambient room wall behind your monitor instead of running 100% brightness in a dim room.',
          'Pair hydration checkpoints (250 ml water per 90-minute sprint) with gentle thoracic spine and wrist-extensor stretches.',
        ],
      },
    ],
    scenarioTitle:
      'Real-World Remote Worker Scenario: Eliminating 4 PM Headaches & Neck Stiffness',
    scenarioBody:
      'A remote data QA reviewer working 8-hour shifts from a compact apartment experiences daily afternoon eye strain and upper-back tightness. She raises her laptop onto a $25 aluminum riser with a wireless keyboard, positions her desk 90 degrees to her bedroom window to cut screen glare, enables the 20-20-20 Break Timer during shifts, and takes a brisk 15-minute afternoon walk whenever the local weather forecast shows clear daylight—eliminating tension headaches within ten days.',
    faqs: [
      {
        question: 'Does the 20-20-20 rule actually work if I only do it for 20 seconds?',
        answer:
          'Yes. Focusing at 20+ feet relaxes the eye’s ciliary accommodation muscle almost instantaneously, while 20 seconds of conscious blinking replenishes the protective lipid and aqueous tear layers.',
      },
      {
        question: 'What is the ideal indoor lighting temperature for late-evening remote shifts?',
        answer:
          'Use warm ambient bias lighting (2700K–3000K) behind your monitor during evening shifts so your eyes aren’t straining against a high-contrast bright screen in a pitch-dark room.',
      },
      {
        question: 'How does PlanetAI Hub fetch live weather without asking for an API key?',
        answer:
          'The Weather Widget queries Open-Meteo’s free, zero-key public forecast endpoints directly from your browser using only the city or coordinates you choose.',
      },
      {
        question: 'Are my BMI and daily hydration entries stored privately?',
        answer:
          'Yes. All health vitals, hydration logs, and break timer counts are stored strictly in browser localStorage and never transmitted to external servers.',
      },
    ],
  },

  'workspace-studio': {
    kicker: 'Local-First Systems & Prompt Engineering Guide',
    title:
      'Local-First Privacy Architecture, Rubric Grading Standards & Structured Prompt Engineering Workflows',
    intro:
      'Modern remote AI specialists, operations managers, and technical writers juggle sensitive client SOPs, proprietary evaluation rubrics, sprint backlogs, and draft proposals every day. Choosing local-first workspace tools paired with deterministic prompt contracts protects confidential client data while elevating output consistency.',
    sections: [
      {
        heading: '1. Why Local-First Workspace Architecture Protects Client NDAs',
        paragraphs: [
          'Most cloud productivity apps automatically sync every note, Kanban card, and CRM lead to centralized third-party servers—often triggering strict enterprise security reviews or violating Non-Disclosure Agreements (NDAs) when contractors draft internal project notes on unapproved cloud tools. Local-first architecture flips that default: application state lives directly inside your device’s browser storage (localStorage / IndexedDB) with zero mandatory account registration or background telemetry.',
          'With local-first Markdown docs, Kanban boards, sprint trackers, and cost grids, remote professionals gain instant zero-latency editing offline or on flights while ensuring client deal values, evaluation notes, and draft proposals never leave their workstation unless explicitly exported.',
        ],
        bullets: [
          'Keep client-confidential sprint notes and draft scopes strictly browser-local until pasted into the client’s approved enterprise environment.',
          'Export clean Markdown or CSV snapshots regularly for version-controlled project archives.',
          'Pair local-first drafting with offline password/key hygiene so sensitive API credentials never enter shared prompt logs.',
        ],
      },
      {
        heading: '2. Frontier RLHF & AI Quality Assurance Rubric Standards',
        paragraphs: [
          'Top-paying AI training and evaluation contracts no longer rely on subjective "A looks better than B" gut checks. Frontier labs grade model responses across multi-axis diagnostic rubrics covering factual accuracy, constraint adherence, safety refusal calibration, code executability, and tone appropriateness.',
          'Effective evaluators decompose a prompt into atomic verifiable requirements before reading the model’s completion. If a prompt requests three Python functions using only the standard library with type annotations and edge-case handling for empty arrays, a high-scoring critique pinpoints the exact line where a third-party import slipped in or an empty-list boundary failed—never relying on vague praise.',
        ],
      },
      {
        heading: '3. Structured Prompt Engineering & Reusable Snippet Libraries',
        paragraphs: [
          'Reliable production prompts read like engineering specifications rather than conversational wishes. Separating static Role & Output Contract instructions from dynamic input context—and enclosing untrusted user text inside explicit XML or Markdown delimiters—dramatically lowers instruction drift and prompt injection risk.',
          'Building a personal Prompt & Snippet Vault of verified templates for code audits, rubric checklists, client SOP summaries, and schema validations lets remote AI operators deliver consistent, reproducible results in half the time.',
        ],
        bullets: [
          'Always specify negative constraints (what the model must omit or refuse) alongside positive formatting rules.',
          'Include 2–3 diverse edge-case few-shot examples whenever enforcing strict JSON or YAML output schemas.',
          'Maintain a regression suite of 15–20 tricky test prompts before rolling out changes to production team templates.',
        ],
      },
    ],
    scenarioTitle:
      'Real-World Remote Ops Scenario: Running a Zero-Leakage AI Evaluation Sprint',
    scenarioBody:
      'An independent AI Operations Lead manages three concurrent evaluation clients under strict NDA boundaries. Using Workspace Studio’s local-first Notion SOP builder, Kanban tracker, and Prompt Snippet Vault, she organizes sprint rubrics, scores daily warm-up edge cases, and tracks $14,500 in pipeline retainers entirely in browser memory—exporting clean Markdown handoff docs only to each client’s authorized repository.',
    faqs: [
      {
        question: 'Will clearing my browser site data erase Workspace Studio boards and notes?',
        answer:
          'Yes—because Workspace Studio is 100% browser-local with zero cloud database, clearing browser site storage deletes local boards. Always use the Copy Markdown or Export buttons before wiping browser data.',
      },
      {
        question: 'How do I transfer my Workspace Studio notes to Notion or Google Docs?',
        answer:
          'Every Markdown document and SOP page includes a one-click Copy Markdown button that pastes cleanly with headings, checklists, and callouts intact into Notion, GitHub, or Google Docs.',
      },
      {
        question: 'What makes a rubric evaluation helpful to frontier AI research teams?',
        answer:
          'Specificity and reproducibility: cite exact policy criteria, verify claims or code execution independently, and document minimal counterexamples when a model hallucinates.',
      },
      {
        question: 'Can I save custom reusable prompts inside the Prompt & Snippet Vault?',
        answer:
          'Yes—you can copy existing RLHF, engineering, and outreach snippets in one click or save your own reusable workspace templates locally.',
      },
    ],
  },
};

interface PublisherReferenceGuideProps {
  guideId: PublisherGuideId;
}

export const PublisherReferenceGuide: React.FC<PublisherReferenceGuideProps> = ({
  guideId,
}) => {
  const guide = PUBLISHER_GUIDES[guideId];

  return (
    <div className="no-print space-y-6">
      <article
        aria-labelledby={`publisher-guide-${guideId}-heading`}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8 space-y-8"
      >
      {/* Header */}
      <header className="border-b border-slate-100 pb-6 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{guide.kicker}</span>
        </div>
        <h2
          id={`publisher-guide-${guideId}-heading`}
          className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance"
        >
          {guide.title}
        </h2>
        <p className="text-sm leading-relaxed text-slate-600">{guide.intro}</p>
      </header>

      {/* Multi-Section Educational Prose */}
      <div className="space-y-7">
        {guide.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h3 className="font-display text-lg font-bold tracking-tight text-slate-900">
              {section.heading}
            </h3>
            <div className="space-y-3 text-sm leading-relaxed text-slate-700">
              {section.paragraphs.map((paragraph, pIdx) => (
                <p key={pIdx}>{paragraph}</p>
              ))}
            </div>
            {section.bullets && section.bullets.length > 0 && (
              <ul className="mt-2 space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {section.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]"
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* Real-World Remote Contractor Scenario */}
      <aside
        aria-label="Real-world remote contractor scenario"
        className="rounded-2xl border border-blue-200/80 bg-blue-50/50 p-5 sm:p-6 space-y-2"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
          <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{guide.scenarioTitle}</span>
        </div>
        <p className="text-sm leading-relaxed text-slate-700">
          {guide.scenarioBody}
        </p>
      </aside>

      {/* Visibly Rendered Publisher FAQ */}
      <section className="border-t border-slate-100 pt-6 space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-slate-900">
            Frequently Asked Questions
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {guide.faqs.map((faq) => (
            <div
              key={faq.question}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-1.5"
            >
              <h4 className="text-sm font-bold leading-snug text-slate-900">
                {faq.question}
              </h4>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>
      </article>

      {/* Bottom Partner 300x250 Display Banner */}
      <HilltopBanner scriptSrc="//massivesalad.com/bLXjVLsFd.GklS0kYlWVc-/zeUm/9muaZXU_lkkfPuTbcy2eO/D/EL5VMnDTURthN/z/Ym4UMITykNwIO/QB" />
    </div>
  );
};
