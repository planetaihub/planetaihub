import { DESK_AGENCIES, DESK_BIR_STEPS, DESK_FAQ, PH_DESK_ASOF } from '../data/phDesk';
import { PH_VIDEOS } from '../data/phVideos';
import { BPO_QUESTIONS } from '../data/bpoKit';
import { PH_EMPLOYERS } from '../data/phEmployers';
import { PH_FAQ, PH_INTRO, PH_SECTIONS, PH_TL } from '../data/philippines';
import {AI_LESSONS, lessonPath, type AiLesson} from '../data/aiEducation';
import {GLOSSARY_PAGES, CHEAT_SHEETS, refPath, type RefPage} from '../data/aiReference';

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const shell = (inner: string) =>
  `<main style="max-width:760px;margin:0 auto;padding:24px 16px;font-family:Inter,Arial,sans-serif;color:#334155;line-height:1.65">${inner}</main>`;
const nav =
  '<p><a href="/">PlanetAI Hub</a> · <a href="/ai-education">AI Education</a> · <a href="/ai-education/glossary">AI Glossary</a> · <a href="/ai-education/cheat-sheets">Cheat sheets</a></p>';

export const lessonBody = (l: AiLesson) =>
  shell(
    `${nav}<h1>${esc(l.title)}</h1><p>${esc(l.summary)}</p>` +
      l.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('') +
      `<h2>Key takeaways</h2><ul>${l.takeaways.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`
  );

export const refBody = (p: RefPage) =>
  shell(
    `${nav}<h1>${esc(p.kind === 'glossary' ? `${p.title}: meaning in plain English` : p.title)}</h1><p>${esc(p.short)}</p>` +
      p.sections
        .map(
          (s) =>
            `<h2>${esc(s.heading)}</h2>` +
            (s.text ?? []).map((t) => `<p>${esc(t)}</p>`).join('') +
            (s.list ? `<ul>${s.list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '')
        )
        .join('')
  );

export const refIndexBody = (kind: 'glossary' | 'cheat-sheets') => {
  const list = kind === 'glossary' ? GLOSSARY_PAGES : CHEAT_SHEETS;
  return shell(
    `${nav}<h1>${kind === 'glossary' ? 'AI Glossary: AI words in plain English' : 'Printable AI cheat sheets'}</h1><ul>` +
      list.map((p) => `<li><a href="${refPath(p)}">${esc(p.title)}</a>: ${esc(p.short)}</li>`).join('') +
      '</ul>'
  );
};

export const educationBody = () =>
  shell(
    `${nav}<h1>AI Education: understand AI, no tech background needed</h1>` +
      '<p>Free, plain-English lessons on how AI started, how chatbots work, how to write good prompts, how to stay safe and how to use AI for study, work and business. Written for people who are not technical.</p><ul>' +
      AI_LESSONS.map((l) => `<li><a href="${lessonPath(l.id)}">${esc(l.title)}</a>: ${esc(l.summary)}</li>`).join('') +
      '</ul>'
  );

const homeShell = (inner: string) =>
  `<main style="min-height:100vh;box-sizing:border-box;background:linear-gradient(135deg,#020617,#172554 55%,#020617);color:#e2e8f0;padding:48px 20px;font-family:Inter,Arial,sans-serif;line-height:1.65"><div style="max-width:760px;margin:0 auto">${inner}</div></main>`;

export const homeBody = () =>
  homeShell(
    `<p style="color:#93c5fd;font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:12px">PlanetAI Hub · Where human meets AI</p><h1 style="color:#fff;font-size:34px;line-height:1.2">Learn AI and find remote work</h1>` +
      '<p>PlanetAI Hub is an independent guide. It teaches AI in plain English, lists remote jobs from public company job boards, and offers free tools for resumes, interview practice, scam checking and remote work planning. We do not hire or pay anyone; applications go to each company.</p>' +
      '<ul style="color:#bfdbfe"><li><a style="color:#bfdbfe" href="/ai-education">AI Education: free lessons, glossary and cheat sheets</a></li><li><a href="/jobs">Remote jobs</a></li><li><a href="/career-studio">Career Studio</a></li><li><a href="/scam-shield">Scam Shield</a></li><li><a href="/remote-work">Remote Work Starter Guide</a></li><li><a href="/live-earning">Live Earning platforms</a></li><li><a href="/about">About</a></li></ul>'
  );

/** Places static content inside the empty React root so crawlers that skip JavaScript can read it. */
export const philippinesBody = () =>
  '<main><h1>Philippines Remote Work Guide</h1><p>' + PH_INTRO + '</p>' +
  PH_SECTIONS.map((s) => '<h2>' + s.heading + '</h2><p>' + s.intro + '</p><ul>' + s.items.map((i) => '<li><strong>' + i.title + ':</strong> ' + i.text + '</li>').join('') + '</ul>').join('') +
  '<section lang="fil"><h2>' + PH_TL.heading + '</h2><p>' + PH_TL.intro + '</p><ul>' + PH_TL.tips.map((t) => '<li>' + t + '</li>').join('') + '</ul>' + PH_TL.faq.map((f) => '<h3>' + f.q + '</h3><p>' + f.a + '</p>').join('') + '</section>' +
  '<h2>Video lessons</h2><ul>' + PH_VIDEOS.map((v) => '<li>' + v.title + ': ' + v.summary + '</li>').join('') + '</ul>' +
  '<h2>BPO career kit</h2><p>Resume tips, cover letter templates, sample call scripts, interview questions and a mock call practice for customer service and support applications.</p><ul>' + BPO_QUESTIONS.map((q) => '<li>' + q.q + ' ' + q.tip + '</li>').join('') + '</ul>' +
  '<h2>Companies that hire in the Philippines</h2><ul>' + PH_EMPLOYERS.map((e) => '<li>' + e.name + ': ' + e.blurb + '</li>').join('') + '</ul>' +
  '<h2>Common questions</h2>' + PH_FAQ.map((f) => '<h3>' + f.q + '</h3><p>' + f.a + '</p>').join('') +
  '<p><a href="/jobs">Browse remote jobs</a> · <a href="/scam-shield">Scam Shield</a> · <a href="/remote-work">Remote Work Starter Guide</a></p></main>';

export const trackBody = () =>
  '<main><h1>PlanetAI Hub Track: a free personal safety dashboard</h1><p>Track runs in your browser. See your location while the page is open, save safe zones such as home or work, keep a call log of numbers you want to watch, check suspicious messages with a scam scanner, and keep a list of alerts. You can lock the dashboard with a 4-digit PIN.</p><h2>What Track can and cannot do</h2><ul><li>It only works while the page is open.</li><li>It cannot read your phone call history, so the call log is entered by you.</li><li>It does not contact emergency services or anyone else on its own. In an emergency, call your local emergency number.</li><li>All data stays in your browser local storage on your device and is never sent to PlanetAI Hub.</li></ul><p><a href="/scam-shield">Scam Shield</a> · <a href="/security-vault">Security Vault</a></p></main>';

export const phTaxBody = () =>
  '<main><h1>PH Tax &amp; BIR Desk</h1><p>A plain-English guide to BIR registration, the 8% income tax option versus graduated rates, and SSS, PhilHealth and Pag-IBIG contributions for employees and freelancers in the Philippines.</p>' +
  DESK_AGENCIES.map((a) => '<h2>' + a.name + '</h2><p>' + a.what + '</p><p>' + a.rateNote + '</p><p>' + a.selfEmployed + '</p>').join('') +
  '<h2>BIR basics for freelancers</h2><ul>' + DESK_BIR_STEPS.map((s) => '<li><strong>' + s.title + ':</strong> ' + s.text + '</li>').join('') + '</ul>' +
  '<h2>Questions</h2>' + DESK_FAQ.map((f) => '<h3>' + f.q + '</h3><p>' + f.a + '</p>').join('') +
  '<p>General information only, not tax advice. Rates checked ' + PH_DESK_ASOF + '.</p></main>';

export const injectBody = (html: string, body: string) =>
  html.replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
