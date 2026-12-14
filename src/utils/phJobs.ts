export type AtsKind = 'greenhouse' | 'lever' | 'ashby';

export interface AtsCompany {
  name: string;
  kind: AtsKind;
  /** the board name in the company's public job-board address */
  board: string;
}

// Add one line per company. Only public job-board feeds are used.
export const PH_ATS_COMPANIES: AtsCompany[] = [
  { name: 'GitLab', kind: 'greenhouse', board: 'gitlab' },
  { name: 'Stripe', kind: 'greenhouse', board: 'stripe' },
  { name: 'Datadog', kind: 'greenhouse', board: 'datadog' },
  { name: 'Twilio', kind: 'greenhouse', board: 'twilio' },
  { name: 'Okta', kind: 'greenhouse', board: 'okta' },
  { name: 'Coursera', kind: 'greenhouse', board: 'coursera' },
  { name: 'Palantir', kind: 'lever', board: 'palantir' },
  { name: 'Wingapp', kind: 'lever', board: 'getwingapp' },
  { name: 'Outsourced Staff', kind: 'lever', board: 'outsourcedstaff' },
  { name: 'Assist World', kind: 'lever', board: 'assist-world' },
  { name: 'Lalamove', kind: 'lever', board: 'lalamove' },
  { name: 'LevelUp', kind: 'lever', board: 'levelup' },
  { name: 'TrustArc', kind: 'lever', board: 'trustarc' },
  { name: 'Traild Software', kind: 'lever', board: 'traildsoftware' },
  { name: 'Welo Global', kind: 'lever', board: 'weloglobal' },
  { name: 'TSMG', kind: 'lever', board: 'tsmg' },
  { name: 'Firework', kind: 'lever', board: 'fireworkhq' },
  { name: 'Blue Light Consulting', kind: 'lever', board: 'bluelightconsulting' },
  { name: 'Gushwork', kind: 'lever', board: 'gushwork' },
  { name: 'Aprio', kind: 'lever', board: 'Aprio' },
  { name: 'Notion', kind: 'ashby', board: 'notion' },
  { name: 'Ramp', kind: 'ashby', board: 'ramp' },
  { name: 'Kraken', kind: 'ashby', board: 'kraken' },
  { name: 'Mindy Support', kind: 'lever', board: 'mindysupport' },
  { name: 'Underdog', kind: 'greenhouse', board: 'underdog' },
  { name: 'CGE', kind: 'ashby', board: 'cge' },
  { name: 'Match Group', kind: 'lever', board: 'matchgroup' },
  { name: 'RISE', kind: 'lever', board: 'rise' },
  { name: 'TowardJobs', kind: 'lever', board: 'usasurveyjob' },
  { name: 'Insider One', kind: 'lever', board: 'insiderone' },
  { name: 'Toku', kind: 'lever', board: 'toku' },
  { name: 'Veeva Systems', kind: 'lever', board: 'veeva' },
  { name: 'Binance', kind: 'lever', board: 'binance' },
  { name: 'Coins.ph', kind: 'lever', board: 'coins' },
  { name: 'Ninja Van', kind: 'lever', board: 'ninjavan' },
  { name: 'Newsela', kind: 'greenhouse', board: 'newsela' },
  { name: 'Fresh Prints', kind: 'greenhouse', board: 'freshprints' },
  { name: 'VGW Philippines', kind: 'greenhouse', board: 'vgw-ph' },
  { name: 'Workstream', kind: 'greenhouse', board: 'workstream' },
  { name: 'Eucalyptus', kind: 'greenhouse', board: 'eucalyptus' },
  { name: 'Wise', kind: 'greenhouse', board: 'wise' },
  { name: 'Airbnb', kind: 'greenhouse', board: 'airbnb' },
  { name: 'Cloudflare', kind: 'greenhouse', board: 'cloudflare' },
  { name: 'MultiplyMii', kind: 'ashby', board: 'multiplymii' },
  { name: 'Extend Your Team (EYT)', kind: 'ashby', board: 'EYT' },
  { name: 'ReadyOn', kind: 'ashby', board: 'readyon.ai' },
  { name: 'Maneuver Marketing', kind: 'ashby', board: 'maneuver-marketing' },
  { name: 'Phil', kind: 'ashby', board: 'phil' },
  { name: 'Shepherd', kind: 'ashby', board: 'shepherd' },
  { name: 'Linear', kind: 'ashby', board: 'linear' },
  { name: 'Vercel', kind: 'ashby', board: 'vercel' },
  { name: 'Supabase', kind: 'ashby', board: 'supabase' },
  { name: 'Mercury', kind: 'ashby', board: 'mercury' },
  { name: 'OpenAI', kind: 'ashby', board: 'openai' },
];

export interface PhJob {
  id: string;
  title: string;
  company: string;
  location: string;
  url: string;
  posted: string;
}

const PH_RE = /philippines|manila|makati|taguig|bgc|cebu|quezon city|pasig|davao|ortigas|mandaluyong/i;
export const isPhLocation = (loc: string) => PH_RE.test(loc || '');

const fetchJson = async (url: string, signal?: AbortSignal) => {
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
};

export async function fetchCompany(c: AtsCompany, signal?: AbortSignal): Promise<PhJob[]> {
  const out: PhJob[] = [];
  if (c.kind === 'greenhouse') {
    const d = await fetchJson(`https://boards-api.greenhouse.io/v1/boards/${c.board}/jobs`, signal);
    for (const j of Array.isArray(d?.jobs) ? d.jobs : []) {
      const loc = String(j?.location?.name || '');
      if (isPhLocation(loc) && j.absolute_url)
        out.push({ id: `gh-${c.board}-${j.id}`, title: String(j.title), company: c.name, location: loc, url: j.absolute_url, posted: String(j.updated_at || '').slice(0, 10) });
    }
  } else if (c.kind === 'lever') {
    const d = await fetchJson(`https://api.lever.co/v0/postings/${c.board}?mode=json`, signal);
    for (const j of Array.isArray(d) ? d : []) {
      const loc = String(j?.categories?.location || '');
      if (isPhLocation(loc) && j.hostedUrl)
        out.push({ id: `lv-${c.board}-${j.id}`, title: String(j.text), company: c.name, location: loc, url: j.hostedUrl, posted: j.createdAt ? new Date(j.createdAt).toISOString().slice(0, 10) : '' });
    }
  } else {
    const d = await fetchJson(`https://api.ashbyhq.com/posting-api/job-board/${c.board}`, signal);
    for (const j of Array.isArray(d?.jobs) ? d.jobs : []) {
      const loc = String(j?.location || '');
      if (isPhLocation(loc) && j.jobUrl)
        out.push({ id: `ab-${c.board}-${j.id}`, title: String(j.title), company: c.name, location: loc, url: j.jobUrl, posted: String(j.publishedAt || '').slice(0, 10) });
    }
  }
  return out;
}
