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
  { name: 'Support Ninja', kind: 'lever', board: 'supportninja' },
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
  { name: 'Pen Brothers', kind: 'lever', board: 'penbrothers' },
  { name: 'Booth & Partners', kind: 'lever', board: 'boothandpartners' },
  { name: 'Remotify', kind: 'lever', board: 'remotify' },
  { name: 'Yempo', kind: 'lever', board: 'yempo' },
  { name: 'ScaleX', kind: 'lever', board: 'scalex' },
  { name: 'CloudWalk', kind: 'lever', board: 'cloudwalk' },
  { name: 'Notion', kind: 'ashby', board: 'notion' },
  { name: 'Ramp', kind: 'ashby', board: 'ramp' },
  { name: 'Match Group', kind: 'lever', board: 'matchgroup' },
  { name: 'RISE', kind: 'lever', board: 'rise' },
  { name: 'TowardJobs', kind: 'lever', board: 'usasurveyjob' },
  { name: 'Insider One', kind: 'lever', board: 'insiderone' },
  { name: 'Toku', kind: 'lever', board: 'toku' },
  { name: 'Veeva Systems', kind: 'lever', board: 'veeva' },
  { name: 'Coinbase', kind: 'lever', board: 'coinbase' },
  { name: 'Kraken', kind: 'lever', board: 'kraken' },
  { name: 'Binance', kind: 'lever', board: 'binance' },
  { name: 'PayMongo', kind: 'lever', board: 'paymongo' },
  { name: 'Xendit', kind: 'lever', board: 'xendit' },
  { name: 'Advance Intelligence Group', kind: 'lever', board: 'advancegroup' },
  { name: 'Atome', kind: 'lever', board: 'atome' },
  { name: 'Coins.ph', kind: 'lever', board: 'coins' },
  { name: 'Sprout Solutions', kind: 'lever', board: 'sprout' },
  { name: 'First Circle', kind: 'lever', board: 'firstcircle' },
  { name: 'Kumu', kind: 'lever', board: 'kumu' },
  { name: 'Angkas', kind: 'lever', board: 'angkas' },
  { name: 'Pick.A.Roo', kind: 'lever', board: 'pickaroo' },
  { name: 'Edamama', kind: 'lever', board: 'edamama' },
  { name: 'FlowerStore.ph', kind: 'lever', board: 'flowerstore' },
  { name: 'Zilingo', kind: 'lever', board: 'zilingo' },
  { name: 'ShopBack', kind: 'lever', board: 'shopback' },
  { name: 'Carousell', kind: 'lever', board: 'carousell' },
  { name: 'Honestbee', kind: 'lever', board: 'honestbee' },
  { name: 'Ninja Van', kind: 'lever', board: 'ninjavan' },
  { name: 'Flash Express', kind: 'lever', board: 'flashexpress' },
  { name: 'Teleport', kind: 'lever', board: 'teleport' },
  { name: 'Locad', kind: 'lever', board: 'golocad' },
  { name: 'QuadX', kind: 'lever', board: 'quadx' },
  { name: 'Booky', kind: 'lever', board: 'booky' },
  { name: 'Kalibrr', kind: 'lever', board: 'kalibrr' },
  { name: 'JobKred', kind: 'lever', board: 'jobkred' },
  { name: 'Glints', kind: 'lever', board: 'glints' },
  { name: 'Deel', kind: 'lever', board: 'deel' },
  { name: 'Remote.com', kind: 'lever', board: 'remote' },
  { name: 'Oyster HR', kind: 'lever', board: 'oyster' },
  { name: 'Multiplier', kind: 'lever', board: 'usemultiplier' },
  { name: 'Papaya Global', kind: 'lever', board: 'papayaglobal' },
  { name: 'Testlio', kind: 'lever', board: 'testlio' },
  { name: 'Applause', kind: 'lever', board: 'applause' },
  { name: 'Scale AI', kind: 'lever', board: 'scaleai' },
  { name: 'Turing', kind: 'lever', board: 'turing' },
  { name: 'Invisible Technologies', kind: 'lever', board: 'invisible' },
  { name: 'Sama', kind: 'lever', board: 'samasource' },
  { name: 'CloudFactory', kind: 'lever', board: 'cloudfactory' },
  { name: 'Remotasks', kind: 'lever', board: 'remotasks' },
  { name: 'Outlier', kind: 'lever', board: 'outlier' },
  { name: 'DataAnnotation', kind: 'lever', board: 'dataannotation' },
  { name: 'Newsela', kind: 'greenhouse', board: 'newsela' },
  { name: 'Fresh Prints', kind: 'greenhouse', board: 'freshprints' },
  { name: 'VGW Philippines', kind: 'greenhouse', board: 'vgw-ph' },
  { name: 'Auctane', kind: 'greenhouse', board: 'auctane' },
  { name: 'Workstream', kind: 'greenhouse', board: 'workstream' },
  { name: 'Eucalyptus', kind: 'greenhouse', board: 'eucalyptus' },
  { name: 'TaskUs', kind: 'greenhouse', board: 'taskus' },
  { name: 'Cloudstaff', kind: 'greenhouse', board: 'cloudstaff' },
  { name: 'Foundever', kind: 'greenhouse', board: 'foundever' },
  { name: 'TTEC', kind: 'greenhouse', board: 'ttec' },
  { name: 'TELUS Digital', kind: 'greenhouse', board: 'telusinternational' },
  { name: 'boldr', kind: 'greenhouse', board: 'boldr' },
  { name: 'Canva', kind: 'greenhouse', board: 'canva' },
  { name: 'Wise', kind: 'greenhouse', board: 'wise' },
  { name: 'DoorDash', kind: 'greenhouse', board: 'doordash' },
  { name: 'Airbnb', kind: 'greenhouse', board: 'airbnb' },
  { name: 'Uber', kind: 'greenhouse', board: 'uber' },
  { name: 'Grab', kind: 'greenhouse', board: 'grab' },
  { name: 'Zendesk', kind: 'greenhouse', board: 'zendesk' },
  { name: 'HubSpot', kind: 'greenhouse', board: 'hubspot' },
  { name: 'Automattic', kind: 'greenhouse', board: 'automattic' },
  { name: 'Zapier', kind: 'greenhouse', board: 'zapier' },
  { name: 'Cloudflare', kind: 'greenhouse', board: 'cloudflare' },
  { name: 'MultiplyMii', kind: 'ashby', board: 'multiplymii' },
  { name: 'Extend Your Team (EYT)', kind: 'ashby', board: 'EYT' },
  { name: 'ReadyOn', kind: 'ashby', board: 'readyon.ai' },
  { name: 'Maneuver Marketing', kind: 'ashby', board: 'maneuver-marketing' },
  { name: 'Phil', kind: 'ashby', board: 'phil' },
  { name: 'Athena', kind: 'ashby', board: 'athena' },
  { name: 'Shepherd', kind: 'ashby', board: 'shepherd' },
  { name: 'Somewhere', kind: 'ashby', board: 'somewhere' },
  { name: 'Pearl Talent', kind: 'ashby', board: 'pearltalent' },
  { name: 'Paired', kind: 'ashby', board: 'paired' },
  { name: 'Magic', kind: 'ashby', board: 'getmagic' },
  { name: 'BruntWork', kind: 'ashby', board: 'bruntwork' },
  { name: 'Cyberbacker', kind: 'ashby', board: 'cyberbacker' },
  { name: 'Filta', kind: 'ashby', board: 'filta' },
  { name: 'KMC Solutions', kind: 'ashby', board: 'kmc' },
  { name: 'Toptal', kind: 'ashby', board: 'toptal' },
  { name: 'Linear', kind: 'ashby', board: 'linear' },
  { name: 'Vercel', kind: 'ashby', board: 'vercel' },
  { name: 'Supabase', kind: 'ashby', board: 'supabase' },
  { name: 'Mercury', kind: 'ashby', board: 'mercury' },
  { name: 'Brex', kind: 'ashby', board: 'brex' },
  { name: 'OpenAI', kind: 'ashby', board: 'openai' },
  { name: 'Anthropic', kind: 'ashby', board: 'anthropic' },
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
