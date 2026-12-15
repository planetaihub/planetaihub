export interface PhSection {
  id: string;
  heading: string;
  intro: string;
  items: Array<{ title: string; text: string }>;
}

export const PH_INTRO =
  'Remote and online work can be a good fit for people in the Philippines, but the details matter: how you get paid, what you may owe in tax, which time zones you can work in and how to avoid scams. This guide explains the basics in plain English. It makes no income promises, and every platform and agency sets its own pay and rules, so always confirm them on the official site.';

export const PH_SECTIONS: PhSection[] = [
  {
    id: 'getting-paid',
    heading: 'Getting paid from abroad',
    intro:
      'Most international platforms pay through a small set of methods. Before you accept a job, check which ones that platform supports for people in the Philippines.',
    items: [
      { title: 'PayPal', text: 'Widely supported and easy to set up. Check the fees, the currency conversion rate and how long a withdrawal to your bank takes before you rely on it for regular income.' },
      { title: 'Bank transfer', text: 'A direct transfer to your Philippine bank account is the simplest route for some employers. Ask the sender what intermediary or incoming fees may apply, because the amount received can be lower than the amount sent.' },
      { title: 'Payment services', text: 'Services such as Wise or Payoneer are used by many freelancers. Availability, fees and verification rules change, so read the current terms on their own sites.' },
      { title: 'Local e-wallets', text: 'Some platforms can pay to e-wallets such as GCash or Maya, but many cannot. Do not assume support: look for it in the platform\'s payout settings first.' },
      { title: 'Minimums and schedules', text: 'Many platforms only pay after you reach a minimum balance or on a fixed day. Note these rules so you can plan your cash flow.' },
      { title: 'Keep records', text: 'Save invoices, payout statements and screenshots of rates. You will want them for budgeting and, if needed, for your tax records.' },
    ],
  },
  {
    id: 'tax-basics',
    heading: 'Tax and registration basics',
    intro:
      'Tax rules differ by situation and change over time, so this section only gives general awareness. It is not tax or legal advice.',
    items: [
      { title: 'Freelancers may need to register', text: 'People who earn income as self-employed or freelance workers in the Philippines generally need to register with the Bureau of Internal Revenue (BIR) and file returns. Check the BIR website or ask an accountant what applies to you.' },
      { title: 'Foreign clients still count', text: 'Income paid by a company abroad is usually still income. Keep your invoices and payout records organised.' },
      { title: 'Employee or contractor?', text: 'Employees are taxed differently from independent contractors. Find out which one the arrangement is before you sign.' },
      { title: 'Ask a professional', text: 'An accountant or the BIR can tell you the current forms, deadlines and options. Rules and thresholds can change, so avoid relying on old posts or videos.' },
    ],
  },
  {
    id: 'time-zones',
    heading: 'Time zones and working hours',
    intro:
      'The Philippines is on Philippine Time (UTC+8) all year and does not change clocks. Many clients are in other time zones, so know what hours you are agreeing to.',
    items: [
      { title: 'Asia and Australia', text: 'Singapore, Hong Kong, China and Western Australia are in or close to the same time, so daytime overlap is easy.' },
      { title: 'Europe and the Middle East', text: 'Overlap is usually your afternoon and evening. Some teams work your early morning or late evening, and clocks change in Europe, so check the exact times each season.' },
      { title: 'United States and Canada', text: 'Their working day is often your evening and night. Ask whether the role needs live hours or can be done on your own schedule before you accept.' },
      { title: 'Use the planner', text: 'The Remote Work Starter Guide has a time zone overlap planner that works out shared hours for you.' },
    ],
  },
  {
    id: 'scams',
    heading: 'Scams to watch for',
    intro:
      'Fake job offers target job seekers everywhere, including through Facebook, Telegram and messaging apps. Here are the patterns to know.',
    items: [
      { title: 'Pay-to-work offers', text: 'Real employers do not charge you for training, equipment, a "starter kit" or a background check. If you are asked to pay first, stop.' },
      { title: 'Task and deposit scams', text: 'A "job" that pays small amounts at first and then asks you to deposit money to unlock bigger earnings is a common trap.' },
      { title: 'Too-good offers by chat', text: 'Very high pay for simple work, an offer that appears without an interview, or a recruiter who only uses a chat app are warning signs.' },
      { title: 'Overseas job offers', text: 'For work abroad, check that the agency is licensed. The Department of Migrant Workers (DMW) publishes information on licensed agencies. Verify on the official site, not through the recruiter\'s link.' },
      { title: 'If it already happened', text: 'Stop contact, keep screenshots, and report it. In the Philippines, cybercrime reports can be made to law-enforcement units such as the PNP Anti-Cybercrime Group or the NBI Cybercrime Division. Check their official sites for current contact details.' },
    ],
  },
  {
    id: 'role-types',
    heading: 'Types of online work to explore',
    intro:
      'These are common categories, not promises of work. Each company sets its own requirements, pay and availability.',
    items: [
      { title: 'AI data and language work', text: 'Reviewing, labelling or checking AI answers. Roles that need Filipino or Tagalog together with English sometimes appear because AI companies need good local-language data.' },
      { title: 'Voice and audio recording', text: 'Some platforms ask Filipino-English speakers to record short scripts or review audio. Task types, how pay is counted (per task or per hour) and device needs differ, so read each posting. Your voice is personal data: do not give a recording to anyone who asks you to pay, or who does not clearly name the company and its terms.' },
      { title: 'Customer support', text: 'Chat and email support for overseas companies, with clear schedules and training.' },
      { title: 'Virtual assistance', text: 'Admin, scheduling and inbox work for busy people and small businesses.' },
      { title: 'Content and translation', text: 'Writing, editing, captioning and translation between English and Filipino.' },
    ],
  },
];

export const PH_FAQ: Array<{ q: string; a: string }> = [
  { q: 'Do I need experience to start?', a: 'Some roles are open to beginners and others are not. Read each requirement on the employer\'s own site and start with the ones that match what you can already do.' },
  { q: 'How do I know a job is real?', a: 'Find the same role on the company\'s official careers page, check that the recruiter uses a company email, and never pay to be hired. Use Scam Shield if you are unsure.' },
  { q: 'What pay can I expect?', a: 'It varies widely by company, role and country, and platforms change it. We do not publish pay figures here. Check the employer\'s own site and your own costs before you decide.' },
  { q: 'Which job board roles are open to the Philippines?', a: 'Use the "Philippines-friendly" filter on the job board. It shows worldwide roles and those that name the Philippines or Asia. Always confirm eligibility on the application page.' },
];

export const PH_TL = {
  heading: 'Trabaho online para sa mga Pilipino: gabay sa pagsisimula',
  intro:
    'Ito ay libreng gabay para sa mga Pilipinong naghahanap ng remote o BPO na trabaho. Makikita rito ang mga live na bakante mula sa mga website ng kumpanya, mga video aralin, at mga template ng resume at cover letter. Walang sign-up.',
  tips: [
    'Huwag magbayad para mapasukan. Ang tunay na employer ay hindi naniningil para sa training, kagamitan, o background check.',
    'Mag-apply lang sa opisyal na website ng kumpanya.',
    'Alamin ang iskedyul. Maraming account ang naglilingkod sa ibang time zone, kaya posibleng gabi ang shift.',
    'Itanong kung paano ka babayaran, at alamin ang mga bayarin at ang palitan ng pera.',
    'Itala ang lahat ng kita, at magtanong sa BIR o sa isang accountant tungkol sa buwis.',
  ],
  faq: [
    { q: 'Libre ba ang site na ito?', a: 'Oo, libre at walang sign-up. Hindi kami employer at hindi kami nangangako ng kita.' },
    { q: 'Paano malalaman kung peke ang job offer?', a: 'Mag-ingat kung humihingi ng bayad, nangangako ng napakataas na sahod sa simpleng gawain, o nakikipag-usap lang sa chat. Hanapin ang parehong posisyon sa opisyal na careers page ng kumpanya.' },
    { q: 'Kailangan ba ng karanasan?', a: 'May mga role na bukas sa baguhan at may mga hindi. Basahin ang requirements sa mismong job post.' },
  ],
};
