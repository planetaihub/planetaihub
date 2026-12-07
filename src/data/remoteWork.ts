export const TIME_ZONES: Array<{ id: string; label: string }> = [
  { id: 'Asia/Manila', label: 'Manila' },
  { id: 'Asia/Singapore', label: 'Singapore' },
  { id: 'Asia/Kolkata', label: 'India (Mumbai, Delhi)' },
  { id: 'Asia/Dubai', label: 'Dubai' },
  { id: 'Europe/London', label: 'London' },
  { id: 'Europe/Berlin', label: 'Berlin' },
  { id: 'Africa/Lagos', label: 'Lagos' },
  { id: 'America/New_York', label: 'New York' },
  { id: 'America/Chicago', label: 'Chicago' },
  { id: 'America/Los_Angeles', label: 'Los Angeles' },
  { id: 'Australia/Sydney', label: 'Sydney' },
  { id: 'Pacific/Auckland', label: 'Auckland' },
];

export const SELF_CHECK: string[] = [
  'I can focus without someone next to me, and I can set my own routine.',
  'I am comfortable explaining things in writing, clearly and politely.',
  'I have a quiet space and a reliable internet connection (ideally a backup, such as a phone hotspot).',
  'I can manage time zones and deadlines without reminders.',
  'I will ask questions early instead of waiting until I am stuck.',
];

export const SETUP_ITEMS: Array<{ title: string; text: string }> = [
  { title: 'Internet and power', text: 'Test your speed at your usual work hours. Keep a backup, such as a phone hotspot, and a charged laptop or power bank.' },
  { title: 'Seat and screen', text: 'Raise your screen to eye level, keep elbows near 90 degrees and feet supported. A cheap stand and external keyboard make a big difference.' },
  { title: 'Sound and light', text: 'A simple headset improves calls more than a new laptop. Face a window or lamp so your face is lit, not backlit.' },
  { title: 'Accounts and security', text: 'Use a password manager and two-step verification, and keep work files separate from personal ones.' },
  { title: 'Breaks', text: 'Stand and look away from the screen regularly. Short breaks protect your eyes and back.' },
];

export const TEMPLATES: Array<{ title: string; text: string }> = [
  { title: 'Daily update', text: 'Done: (what you finished). Next: (what you will do). Blocked: (anything you need help with, and from whom).' },
  { title: 'Asking for help', text: 'I am working on (task). I tried (what you tried). I expected (X) but got (Y). Could you point me to (what you need)?' },
  { title: 'Deadline at risk', text: 'Quick heads-up: (task) may be late. The reason is (reason). I can deliver (part) by (date) and the rest by (date). Does that work?' },
  { title: 'Confirming instructions', text: 'To confirm, you would like me to (summary). I will send it by (time). Please tell me if I misunderstood.' },
];

export const FIRST_30: Array<{ when: string; text: string }> = [
  { when: 'Week 1', text: 'Learn the tools, working hours and who to ask. Read any guidelines twice and keep notes.' },
  { when: 'Week 2', text: 'Complete small tasks carefully, and ask for feedback early.' },
  { when: 'Week 3', text: 'Build a steady routine. Send clear updates without being asked.' },
  { when: 'Week 4', text: 'Review what went well, agree next goals, and note what to improve.' },
];
