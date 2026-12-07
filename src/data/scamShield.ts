export interface RedFlag {
  id: string;
  text: string;
  critical?: boolean;
}

export const RED_FLAGS: RedFlag[] = [
  { id: 'pay', text: 'They ask me to pay a fee for the job, training, equipment, a "starter kit" or a background check.', critical: true },
  { id: 'gift', text: 'They want payment or money transfers through gift cards, crypto, or a wire to a stranger.', critical: true },
  { id: 'cheque', text: 'They send me a cheque or money and ask me to send part of it onward or buy things with it.', critical: true },
  { id: 'deposit', text: 'I must deposit my own money first to "unlock" tasks, earnings or withdrawals.', critical: true },
  { id: 'id', text: 'They ask for my ID, bank login or card details before any real hiring process.', critical: true },
  { id: 'guarantee', text: 'They promise guaranteed income, very high pay for simple work, or "no experience needed, start today".' },
  { id: 'chat', text: 'The whole process happens on a chat app (Telegram, WhatsApp, text) with no video call or company email.' },
  { id: 'email', text: 'The recruiter uses a free email address, or the web address looks slightly different from the real company.' },
  { id: 'cold', text: 'The offer came out of nowhere, I never applied, and they hired me without a proper interview.' },
  { id: 'urgent', text: 'I am being rushed: "offer expires today", "reply now", or "do not tell anyone".' },
  { id: 'vague', text: 'The job description is vague, has poor spelling, or I cannot find the role on the company\'s own careers page.' },
  { id: 'voice', text: 'Someone who sounds like a person I know is asking for money urgently, and I cannot verify it another way.' },
  { id: 'invest', text: 'An "AI trading bot" or investment promises guaranteed or risk-free returns.', critical: true },
  { id: 'nocompany', text: 'I cannot find reviews, a registered business, or any real information about the company.' },
];

export const SCAM_TYPES: Array<{ title: string; text: string }> = [
  { title: 'Pay-to-work offers', text: 'A "job" that asks you to pay for training, software, equipment or a certificate. Real employers do not charge you to be hired.' },
  { title: 'Task and "boost" scams', text: 'You are paid a little for easy tasks such as liking or reviewing, then asked to deposit larger amounts to continue. The money is not coming back.' },
  { title: 'Fake cheque or overpayment', text: 'You receive a cheque for "supplies" and are told to send part back. The cheque later bounces and you owe the bank.' },
  { title: 'Fake recruiters', text: 'Someone copies a real company\'s name and contacts you on a chat app. Always confirm on the company\'s official site and email domain.' },
  { title: 'AI voice and video fakes', text: 'AI can imitate a voice or face. If someone urgently asks for money, hang up and contact them on a number you already know.' },
  { title: '"AI trading" and crypto promises', text: 'Guaranteed returns do not exist. Be very careful with anyone who promises profits, asks you to recruit others, or pressures you to hurry.' },
];

export const VERIFY_STEPS: string[] = [
  'Find the job on the company\'s own careers page, typed into your browser yourself, not through a link you were sent.',
  'Check the email address. A real recruiter uses the company\'s domain, not a free email service.',
  'Search the company name with the word "scam" or "reviews", and check that the business really exists.',
  'Ask for a video call and a written offer. Be wary of anyone who refuses.',
  'Never pay to get hired, and never send ID or bank details before a signed offer from a verified employer.',
  'Tell a friend or family member about the offer. Scammers rely on you keeping quiet.',
];

export const IF_HAPPENED: string[] = [
  'Stop all contact, and do not send any more money, even to "recover" what you lost.',
  'Contact your bank or payment provider immediately. Quick action sometimes helps.',
  'Change passwords on any account you shared, and turn on two-step verification.',
  'Keep screenshots, messages, payment receipts and the profile or web address.',
  'Report it to the platform where you found it, and to your national consumer-protection or police cybercrime service. In the US you can report at reportfraud.ftc.gov.',
  'Warn friends and family, and be wary of "recovery" services that contact you afterwards, as they are often scams too.',
];
