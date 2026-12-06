// Reports apply links in src/data/jobs.json that no longer open.
// It cannot tell whether a role is still hiring; review those by hand.
import { readFile } from 'node:fs/promises';

const jobs = JSON.parse(await readFile('src/data/jobs.json', 'utf8'));
const urls = [...new Set(jobs.map((job) => job.applyUrl).filter(Boolean))];
const broken = [];

for (const url of urls) {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000) });
    if (res.status === 404 || res.status === 410) broken.push(`${res.status} ${url}`);
    else console.log(`${res.status} ${url}`);
  } catch (error) {
    broken.push(`unreachable ${url} (${error.name})`);
  }
}

console.log(`\nChecked ${urls.length} links, ${broken.length} need review.`);
if (broken.length) {
  console.log(broken.join('\n'));
  process.exit(1);
}
