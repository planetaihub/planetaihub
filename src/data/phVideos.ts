export interface PhVideo {
  id: string;
  title: string;
  summary: string;
  /** Optional: paste a YouTube video ID here later and the lesson plays from YouTube instead. */
  youtubeId?: string;
}

// Files live in public/videos/ph-<id>.mp4 with a matching ph-<id>.jpg poster.
export const PH_VIDEOS: PhVideo[] = [
  { id: 'bpo-interview', title: 'How to pass a BPO interview', summary: 'Five common questions and honest ways to answer them.', youtubeId: 'PVLyY9yXml8' },
  { id: 'first-call', title: 'Your first call, step by step', summary: 'A simple structure for greeting, verifying, solving and closing.', youtubeId: 'rXh6QrpplmQ' },
  { id: 'angry-customer', title: 'Handle an angry customer', summary: 'Five steps that keep you calm and in control.', youtubeId: 'bpHoGjV6KHQ' },
  { id: 'bpo-resume', title: 'A BPO resume with no experience', summary: 'What to include, what to avoid, and how to use what you have.', youtubeId: 'diW-C9UXXgw' },
  { id: 'fake-job-offers', title: 'Spot fake job offers', summary: 'Warning signs, how to verify a recruiter and what to do if it happened.', youtubeId: 'aDsrJtFwMjg' },
  { id: 'work-from-home', title: 'Your work-from-home setup', summary: 'A checklist for internet, power, headset, space and routine.', youtubeId: 'IlifgJ6a9OU' },
  { id: 'night-shift', title: 'Night shift routine tips', summary: 'General habits for sleep, meals and breaks. Not medical advice.', youtubeId: '9L7uLmfnSzg' },
  { id: 'getting-paid', title: 'Getting paid from abroad', summary: 'Payment methods, fees, records and tax awareness. Not tax advice.', youtubeId: '6xr_JzJifls' },
];
