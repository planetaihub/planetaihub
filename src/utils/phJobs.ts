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
  { name: 'Notion', kind: 'ashby', board: 'notion' },
  { name: 'Ramp', kind: 'ashby', board: 'ramp' },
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
