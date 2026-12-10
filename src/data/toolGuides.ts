import type { TabId } from '../types';

export interface ToolGuide {
  heading: string;
  intro: string[];
  steps: string[];
  tips: string[];
  faq: Array<{ q: string; a: string }>;
  note?: string;
  deepDive?: Array<{ heading: string; text: string[] }>;
}

export const TOOL_GUIDE_TABS = [
  'career-studio',
  'ai-assistants',
  'dev-tools',
  'finance-docs',
  'productivity',
  'health-weather',
  'live-earning',
  'video-academy',
  'security-vault',
  'workspace-studio',
] as const;

export type ToolGuideTab = (typeof TOOL_GUIDE_TABS)[number];

export const TOOL_GUIDES: Record<ToolGuideTab, ToolGuide> = {
  'career-studio': {
    heading: 'How to use Career Studio to prepare a stronger application',
    intro: [
      'Career Studio puts the paperwork of a job search in one place: a role prep hub, a resume and cover letter builder, a mock interview script, a quick email drafter, rubric and voice preparation, and an application tracker. The tools need no sign-up.',
      'A good application is specific, honest and easy to skim. The tools here are meant to save you formatting time so you can spend it on the part that matters: showing clearly what you have done and what you can do.',
    ],
    steps: [
      'Start with the Role Prep Hub to see what a type of role usually expects, then note the skills you already have and the ones to build.',
      'Build a one-page resume. Lead with your most relevant experience and describe results with real numbers where you have them.',
      'Adjust the resume and cover letter for each job by using the wording of the job post, but only for things that are true about you.',
      'Practise the mock interview script out loud, answering with the STAR method: Situation, Task, Action, Result.',
      'Log every application in the tracker with the date, the contact and a follow-up reminder.',
    ],
    tips: [
      'Keep one master resume and make a copy for each application.',
      'Read your resume aloud once. Awkward sentences are easy to hear.',
      'Send a short thank-you or follow-up email within a day or two of an interview.',
      'Never invent experience. It tends to surface in interviews and background checks.',
    ],
    faq: [
      { q: 'Are the tools free?', a: 'Yes. The Career Studio tools are free to use and do not require an account.' },
      { q: 'How long should a resume be?', a: 'One page is usually enough early in your career. Two pages can suit people with more experience. Keep every line relevant to the role.' },
      { q: 'Can I use AI to help write my resume?', a: 'You can use an AI assistant for wording ideas, but check every line for accuracy and make it sound like you. The facts must be yours.' },
    ],
  },
  'ai-assistants': {
    heading: 'How to choose the right AI assistant for your task',
    intro: [
      'This directory lists well-known AI assistants and AI tools, including Gemini, Claude, ChatGPT, Perplexity, Microsoft Copilot, Meta AI, NotebookLM and others. Each card links to the official site so you can check the current features and plans yourself.',
      'There is no single best assistant. They differ in writing style, how they handle long documents, whether they search the web and show sources, and what their free plans allow. The most reliable way to choose is to test two or three on a task you actually do.',
    ],
    steps: [
      'Write down the task: summarising an article, drafting an email, explaining a topic, planning a trip or writing a script.',
      'Open two or three assistants from the directory and give each the same request.',
      'Compare the answers for accuracy, clarity and tone. Check any facts against a trusted source.',
      'Check the free plan limits and the privacy settings before you settle on one.',
      'Save the prompts that worked so you can reuse them.',
    ],
    tips: [
      'Do not paste passwords, private documents or other people\'s personal data into any assistant.',
      'Tools with web search can show sources. Open the sources, because AI can misread them.',
      'Plans, limits and features change often, so check the official site before paying for anything.',
      'Ask follow-up questions instead of starting over. It is the fastest way to a better answer.',
    ],
    deepDive: [
      {
        heading: 'How to run a fair three-way test',
        text: [
          'Pick one real task, such as "explain this contract clause in simple words" or "plan a three-day trip on a small budget". Paste the same request into each assistant and keep the wording identical. Score each answer on four things: is it correct, is it clear, does it fit your tone, and does it admit what it does not know? Write the scores down. After two or three tasks a favourite usually appears.',
          'Repeat the test every few months. Assistants improve and plans change, so the best choice today may not be the best choice next year.',
        ],
      },
      {
        heading: 'Matching the assistant to the job',
        text: [
          'Some tools are strongest at writing and long documents, some at searching the web and showing sources, and some at working inside apps you already use, such as email, documents or spreadsheets. If you need sources you can open and check, choose a tool that cites them. If you work in a particular office suite, an assistant built into it may save steps.',
          'For anything involving health, money, law or school work, treat the answer as a starting point. Verify the key facts with an official source before you act on them.',
        ],
      },
    ],
    faq: [
      { q: 'Which AI assistant is best?', a: 'It depends on the job. Try several on the same task and keep the one that gives you the most useful, accurate result.' },
      { q: 'Are these tools free?', a: 'Most offer a free plan with limits and a paid plan with more usage or features. Details change, so confirm on each official site.' },
      { q: 'Does listing a tool mean PlanetAI Hub endorses it?', a: 'No. The directory is a guide. Some links may be referral links, which is explained in our Privacy Policy.' },
    ],
  },
  'dev-tools': {
    heading: 'How to go from an idea to a working app with these builders',
    intro: [
      'The Builder Directory collects AI app builders, coding assistants, hosting and database services, and no-code tools, including Claude, ChatGPT, Google AI Studio, GitHub Copilot, Supabase, Netlify, Vercel, Replit, Bolt.new, v0 and others. Each entry links to the official site.',
      'AI builders make it possible to get a first version running quickly, even if you are new to coding. They do not remove the need to test, to understand what was generated, and to protect your users\' data.',
    ],
    steps: [
      'Describe your app in one or two sentences: who it is for and the one problem it solves.',
      'Pick a builder that matches your skill. No-code and AI builders suit beginners, and coding assistants suit people who already write code.',
      'Build the smallest working version first, then add features one at a time.',
      'Keep your project in version control, such as GitHub, so you can undo mistakes.',
      'Deploy to a hosting service with a free tier, then test on a phone and a laptop before sharing it.',
    ],
    tips: [
      'Never put passwords or API keys directly in code. Store them as environment variables.',
      'Read and test AI-generated code before you trust it, especially anything touching logins or payments.',
      'Check pricing and usage limits before you rely on a free tier for real users.',
      'Back up your project regularly.',
    ],
    faq: [
      { q: 'Can I build an app without knowing how to code?', a: 'Often you can build a simple first version with no-code or AI builders. Expect to learn as you go, especially for anything involving user accounts or payments.' },
      { q: 'Which builder should a beginner start with?', a: 'Start with one that shows you a live preview and lets you change things by describing them. Try two and keep the one you find easiest to understand.' },
      { q: 'Is AI-written code safe to publish?', a: 'Not automatically. Review it, test it, and keep secrets out of it, the same as you would with code from any other source.' },
    ],
  },
  'finance-docs': {
    heading: 'How to use the Finance Desk for simple money planning',
    intro: [
      'The Finance Desk has four practical tools: an expense and budget tracker, a take-home and reverse-rate calculator, an invoice and quote generator, and a currency converter. They help freelancers and remote workers organise the everyday numbers of independent work.',
      'The calculators give estimates based on the figures you enter. They are not financial, tax or legal advice, and your real results depend on your country, your contracts and your personal situation.',
    ],
    steps: [
      'Use the expense tracker to log income and spending for a month, so you can see where your money goes.',
      'Use the take-home calculator to estimate what you keep after costs. Enter the tax or fee rate that applies to you.',
      'Use the reverse-rate calculator to work out the rate you would need to reach a take-home target.',
      'Create invoices and quotes with the generator, and keep a copy of every one you send.',
      'Use the currency converter for a rough idea of amounts in another currency before you quote or invoice.',
    ],
    tips: [
      'Keep business and personal money in separate accounts where you can.',
      'Set money aside for taxes. Rules differ by country, so ask a local accountant what applies to you.',
      'Converter rates may differ from what your bank or payment service charges, because of fees and timing.',
      'Write payment terms on every invoice: amount, due date and how you want to be paid.',
    ],
    faq: [
      { q: 'Is this financial or tax advice?', a: 'No. The tools are for planning and estimates. For decisions about tax, contracts or investments, ask a qualified professional.' },
      { q: 'Are the currency rates exact?', a: 'They are a guide only. Your bank or payment provider will apply its own rate and fees.' },
      { q: 'Is an invoice from the generator legally sufficient?', a: 'Requirements differ by country. Check what must appear on an invoice where you work.' },
    ],
    note: 'General information only. Not financial, tax or legal advice.',
  },
  productivity: {
    heading: 'How to build a simple daily routine with the Productivity tools',
    intro: [
      'The Productivity suite brings together a clock and alarm, a shift timer, quick text snippets, notes and a calendar, an ambient sound machine and a calculator. Everything opens in the browser with no sign-up.',
      'Tools do not create focus on their own, but a clear routine helps. The aim here is to reduce small frictions: knowing the time in two places, keeping reusable text one click away, and giving yourself a timed block to work in.',
    ],
    steps: [
      'Pick the one or two most important tasks for the day and write them in Notes.',
      'Set a timer for a focused block, for example 25 to 50 minutes, and work on one task only.',
      'Take a short break when the timer ends, then start the next block.',
      'Save replies you send often as snippets, such as a greeting, a status update or an invoice reminder.',
      'Review your notes at the end of the day and move unfinished items to tomorrow.',
    ],
    tips: [
      'Turn off notifications during a focus block.',
      'Notes are stored in your own browser, so clearing site data can remove them. Copy anything important somewhere safe.',
      'Use the clock to check overlap with clients in other time zones before you schedule a call.',
      'Quiet background sound helps some people focus. Use whatever works for you.',
    ],
    deepDive: [
      {
        heading: 'A one-hour example you can copy',
        text: [
          'Say you have an hour to work on a report. Write the single outcome you want in Notes, for example "finish the first draft of section two". Set a 25-minute timer and work only on that. When it ends, stand up for five minutes, then run a second 25-minute block to review and fix what you wrote. Finish by writing one line about where to restart tomorrow. This small ritual removes the hardest part of work, which is deciding where to begin.',
          'If you work with people in other countries, open the clock before you reply to a message. Checking whether it is morning or midnight for the other person takes seconds and avoids awkward late-night meeting requests.',
        ],
      },
      {
        heading: 'Why short, timed blocks work',
        text: [
          'Many people find it easier to start a task when it has a clear end. A timer turns an open-ended job into a small agreement with yourself. It also makes breaks feel earned instead of guilty. There is no single perfect length, so try 15, 25 and 50 minutes across a week and keep the one that fits your attention.',
          'Reusable snippets help in the same way. If you write the same polite reminder or status update every week, saving it once removes a small decision and keeps your tone consistent.',
        ],
      },
    ],
    faq: [
      { q: 'Do I need an account?', a: 'No. The tools work without signing up.' },
      { q: 'Where are my notes saved?', a: 'In your browser on this device. They do not follow you to another device, so back up important notes.' },
      { q: 'How long should a focus block be?', a: 'It varies by person and task. Many people start with 25 minutes and adjust to what feels sustainable.' },
    ],
  },
  'health-weather': {
    heading: 'How to use the Health tools for healthier screen days',
    intro: [
      'This suite has a BMI and daily vitals tracker, a live weather widget and a 20-20-20 break timer. They are meant to support everyday habits, especially for people who spend long hours at a screen.',
      'The tools are for general information and self-tracking. They do not diagnose or treat any condition, and they are not a substitute for medical advice.',
    ],
    steps: [
      'Use the break timer to follow the 20-20-20 rule: every 20 minutes, look at something about 20 feet (6 metres) away for 20 seconds.',
      'Check the weather widget before you plan outdoor time, a walk or travel.',
      'Use the vitals tracker to note things like weight, sleep or water intake over time, if you find that helpful.',
      'Stand up, stretch and drink water at regular points in your day.',
    ],
    tips: [
      'Position your screen at eye level and about an arm\'s length away.',
      'Blink often and rest your eyes. Dry or tired eyes are common after long screen sessions.',
      'BMI is a simple screening number. It does not account for muscle, age or body type, so it should not be used alone to judge your health.',
      'Short walks during the day are an easy habit to start with.',
    ],
    faq: [
      { q: 'Is BMI accurate?', a: 'It is a rough screening measure. Many things it ignores, such as muscle mass and build, matter. Talk to a health professional about what is right for you.' },
      { q: 'What is the 20-20-20 rule?', a: 'Every 20 minutes, look at something about 20 feet away for 20 seconds, to give your eyes a rest from close-up focus.' },
      { q: 'When should I see a doctor?', a: 'If you have symptoms, pain, vision problems or health worries, speak to a qualified healthcare professional rather than relying on a tool.' },
    ],
    note: 'General information only. Not medical advice.',
  },
  'live-earning': {
    heading: 'How to approach online earning platforms carefully',
    intro: [
      'This page lists a few online platforms that offer flexible work such as AI training tasks, data work and language or audio projects, including Loggy3, GlooTrain, micro1 and Babel Audio. We link to them so you can read each platform\'s own information and decide for yourself.',
      'PlanetAI Hub does not hire you, pay you or guarantee any income. Availability, requirements and pay differ by platform, person and country, and they can change at any time. Some links are referral links, which is explained in our Privacy Policy. PlanetAI Hub never charges you.',
    ],
    steps: [
      'Open the platform\'s official site and read what the work is, who it is for and the stated requirements.',
      'Read the terms, payment methods, payout schedule and any fees before you create an account.',
      'Search for independent reviews and the company name with the word "scam" to see what other people report.',
      'Start with a small amount of time and track your hours against what you are actually paid.',
      'Keep records of your earnings, because you may have to report income in your country.',
    ],
    tips: [
      'A legitimate employer or platform does not ask you to pay to start working.',
      'Be careful with any promise of guaranteed or very high pay for simple tasks.',
      'Use the Scam Shield checklist if an offer feels off.',
      'Treat online work as flexible extra income to test, not as a sure thing.',
    ],
    faq: [
      { q: 'Will I definitely earn money from these platforms?', a: 'No. Work is not guaranteed and varies by platform and by person. Check each platform\'s own information.' },
      { q: 'Are these referral links?', a: 'Some may be. If you sign up through one, the platform may reward us at no cost to you. Our Privacy Policy explains this.' },
      { q: 'Do I need to pay taxes on this income?', a: 'Often yes, but rules depend on your country. Ask a local tax professional.' },
    ],
    note: 'No income is guaranteed. Always check pay and terms on each platform\'s own site.',
  },
  'video-academy': {
    heading: 'How to get the most from the Video Academy',
    intro: [
      'The Video Academy gathers educational videos on interview technique, system design, how AI models are trained with human feedback (RLHF) and prompt engineering, including the STAR method and Google AI Studio. The videos are embedded from YouTube and belong to their creators.',
      'Watching is only the first step. People remember much more when they stop, take notes and practise out loud, so the plan below turns each video into something you can use in an application or an interview.',
    ],
    steps: [
      'Choose one topic that matches your next goal, such as interviews, prompt writing or AI concepts.',
      'Watch with a notebook. Write down three ideas and one question after each video.',
      'Pause and try the technique yourself. For STAR, write out a real example from your own experience.',
      'Practise your answer out loud, then record yourself or ask a friend for feedback.',
      'Use Career Studio to apply it, for example by adding the example to your interview script.',
    ],
    tips: [
      'Watch one video fully before starting the next, rather than skipping around.',
      'Use captions and slower playback if the material is dense.',
      'Do not rely only on videos. Read the official documentation of any tool you plan to use.',
      'Revisit a video after a week to see what you still remember.',
    ],
    faq: [
      { q: 'Who made these videos?', a: 'They are embedded from YouTube and belong to their creators. PlanetAI Hub links to them for educational purposes.' },
      { q: 'Do I need an account?', a: 'No account is needed to watch on this page.' },
      { q: 'Where can I learn AI basics first?', a: 'The AI Education section explains AI in plain language, with short lessons and videos made for beginners.' },
    ],
  },
  'security-vault': {
    heading: 'How to protect your accounts with the Security Vault',
    intro: [
      'The Security Vault offers four tools: a password and passphrase generator, an entropy and crack-time lab, an AES-256-GCM text encryptor, and a TOTP authenticator for two-step verification codes. They are designed to run locally in your browser using standard web cryptography.',
      'Good security is mostly habits: long unique passwords, a password manager, two-step verification and caution with links and messages. These tools help you practise each one.',
    ],
    steps: [
      'Generate a long passphrase or a random password with the generator, and use a different one for every account.',
      'Test your own habits in the entropy lab. It shows why length matters more than clever substitutions.',
      'Turn on two-step verification using an authenticator app wherever your accounts allow it.',
      'Use the encryptor for sensitive text you want to store or send, and share the passphrase through a different channel.',
      'Store passwords in a reputable password manager and save your account recovery codes offline.',
    ],
    tips: [
      'Length beats complexity. A long passphrase is stronger and easier to remember than a short, tricky password.',
      'Never reuse a password across important accounts such as email and banking.',
      'Crack-time results are estimates. Real attacks vary a lot.',
      'If you forget the passphrase used to encrypt text, it cannot be recovered. Keep a safe backup.',
    ],
    deepDive: [
      {
        heading: 'Passwords, passphrases and why length wins',
        text: [
          'Attackers do not guess one password at a time by hand. They use software that tries enormous numbers of guesses, starting with common words, names and patterns such as a capital first letter and a number at the end. A short password with substitutions like "@" for "a" is far easier to guess than it looks. A passphrase made of four or more unrelated words is long, harder to guess and easier to remember.',
          'The entropy lab shows this visually. Compare an eight-character password with a four-word passphrase and watch how the estimate changes. The numbers are only estimates, but the lesson holds: add length first, and make every important account unique.',
        ],
      },
      {
        heading: 'A simple security routine for ordinary people',
        text: [
          'Start with your email account, because most other accounts can be reset through it. Give it a long unique passphrase and turn on two-step verification with an authenticator app instead of text messages where possible. Then repeat for banking, social media and shopping accounts. Use a reputable password manager so you only need to remember one strong passphrase.',
          'Keep your recovery codes somewhere offline, such as a printed copy in a safe place. If someone messages you urgently asking for a code, a payment or a password, stop and contact the person or company through an official channel you already trust.',
        ],
      },
    ],
    faq: [
      { q: 'Is my password sent to PlanetAI Hub?', a: 'The tools are designed to work in your browser. Even so, do not enter your real account passwords into any website tool you do not fully trust. Use the generator to create new ones.' },
      { q: 'How accurate is the crack-time estimate?', a: 'It is a rough guide based on assumptions. Treat it as a way to compare options, not a guarantee.' },
      { q: 'What is two-step verification?', a: 'A second proof of identity, such as a code from an app, on top of your password. It protects you if a password leaks.' },
    ],
    note: 'Educational tools. For critical data, use well-established security software.',
  },
  'workspace-studio': {
    heading: 'How to run your work with the Workspace & Docs studio',
    intro: [
      'Workspace & Docs combines a simple task board, ready-to-edit document templates such as status briefings, SOPs and proposal pitches, and a Notion workspace builder. It is designed for freelancers, small teams and remote workers who want structure without a heavy setup.',
      'A clear workspace means fewer dropped tasks and clearer communication with clients. The idea is to keep one place for what to do, what you decided and what you promised.',
    ],
    steps: [
      'List everything you need to do on the task board, and group items by status such as to do, doing and done.',
      'Pick the three most important tasks for the day and move them to the top.',
      'Use a document template when you need a weekly status update, a standard operating procedure or a client proposal, and edit it for your situation.',
      'Write decisions and next steps in the document right after a meeting while they are fresh.',
      'Review the board once a week and archive finished work.',
    ],
    tips: [
      'Keep task names short and start them with a verb, such as "Draft invoice" or "Update README".',
      'Limit work in progress. Fewer open tasks means more finished ones.',
      'Write standard procedures for tasks you repeat, so you or a teammate can do them without guessing.',
      'Adjust any template to your situation. Do not send a proposal that still contains placeholder text.',
    ],
    faq: [
      { q: 'Do I need to sign up?', a: 'No. The studio works in your browser without an account.' },
      { q: 'Can I use the templates for client work?', a: 'Yes, edit them for your own use, and check that all details are accurate before you send anything.' },
      { q: 'Where is my data stored?', a: 'In your browser on this device, so keep your own backup of anything important.' },
    ],
  },
};

export const isToolGuideTab = (tab: TabId): tab is ToolGuideTab =>
  (TOOL_GUIDE_TABS as readonly string[]).includes(tab);
