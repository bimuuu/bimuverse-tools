// Opens one issue when COBBLEVERSE has a newer release than the data of the site.
// Without opening anything: node .github/check-modpack.mjs --dry-run
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const VERSIONS = 'https://api.modrinth.com/v2/project/cobbleverse/version';

/** The newest full release if it came out after the one the site uses, or else null. */
export function findNewer(versions, used) {
  const time = (v) => Date.parse(v.date_published);
  const releases = versions.filter((v) => v.version_type === 'release').sort((a, b) => time(b) - time(a));
  if (!releases.length) throw new Error('Modrinth lists no release of COBBLEVERSE');
  const mine = versions.find((v) => v.version_number === used);
  const [latest] = releases;
  if (latest.version_number === used || (mine && time(latest) <= time(mine))) return null;
  return latest;
}

export const getTitle = (version) => `Update the data to COBBLEVERSE ${version}`;

const getBody = (latest, used) => `COBBLEVERSE **${latest.version_number}** ออกเมื่อ ${latest.date_published.slice(0, 10)} (Minecraft ${latest.game_versions.join(', ')}) ตอนนี้เว็บใช้ข้อมูลของ **${used}**

- [ ] อ่านว่ามีอะไรเปลี่ยน: https://modrinth.com/modpack/cobbleverse/version/${latest.id}
- [ ] อัปเดต modpack ในเครื่อง แล้วสร้างข้อมูลใหม่
- [ ] ตรวจหน้าที่เขียนเอง เช่น ปุ่มและเครื่องมือ วิธีใช้พลัง และตัวในตำนาน
- [ ] ตรวจว่าเลขเวอร์ชันใน \`src/data/sources.json\` เป็น ${latest.version_number}

ถ้าเวอร์ชันนี้ไม่กระทบข้อมูลในเว็บ ปิด issue นี้ได้เลย จะไม่เปิดซ้ำจนกว่าจะมีเวอร์ชันใหม่กว่านี้`;

async function main() {
  const used = JSON.parse(readFileSync(new URL('../src/data/sources.json', import.meta.url), 'utf8')).modpack;
  const response = await fetch(VERSIONS, { headers: { 'User-Agent': 'modpack-version-check' }, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Modrinth answered ${response.status}`);
  const latest = findNewer(await response.json(), used);
  if (!latest) return console.log(`The site is up to date with COBBLEVERSE ${used}`);

  const title = getTitle(latest.version_number);
  const body = getBody(latest, used);
  if (process.argv.includes('--dry-run')) return console.log(`${title}\n\n${body}`);

  const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' });
  // Closed ones count too: closing it means that there is nothing to do.
  const issues = JSON.parse(gh('issue', 'list', '--state', 'all', '--limit', '1000', '--json', 'title'));
  if (issues.some((issue) => issue.title === title)) return console.log(`There is an issue already: ${title}`);
  console.log(gh('issue', 'create', '--title', title, '--body', body, '--assignee', process.env.GITHUB_REPOSITORY_OWNER));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
