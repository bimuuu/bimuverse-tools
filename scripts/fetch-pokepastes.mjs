import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CLIENT_DATA = path.join(ROOT, 'client-data');
const CACHE_DIR = path.join(ROOT, 'scripts', 'cache', 'pokepastes');
const OUT_PATH = path.join(ROOT, 'scripts', 'cache', 'pokepaste-trainers.json');

const MODE_FILES = [
  { mode: 'tough-gyms', file: 'Tough_Gyms_PokePaste_Links.txt' },
  { mode: 'hell-mode', file: 'Hell_Mode_PokePaste_Links.txt' },
  { mode: 'tough-triples', file: 'Tough_Triples_PokePaste_Links.txt' },
  { mode: 'hell-mode-triples', file: 'Hell_Mode_Triples_PokePaste_Links.txt' },
];

// Aliases used only to look up order/role in ROLE_ORDER.
// Displayed names come from the COBBLEVERSE datapack (see datapackName).
const ORDER_NAME_ALIASES = {
  Rudi: 'Brawly',
  'Tate&Liza': 'Tate & Liza',
};

const ROLE_ORDER = {
  kanto: ['Brock', 'Misty', 'Lt. Surge', 'Erika', 'Koga', 'Sabrina', 'Blaine', 'Giovanni', 'Lorelei', 'Bruno', 'Agatha', 'Lance', 'Blue'],
  johto: ['Falkner', 'Bugsy', 'Whitney', 'Morty', 'Chuck', 'Jasmine', 'Pryce', 'Clair', 'Will', 'Koga', 'Bruno', 'Karen', 'Lance'],
  hoenn: ['Roxanne', 'Brawly', 'Wattson', 'Flannery', 'Norman', 'Winona', 'Tate & Liza', 'Wallace', 'Sidney', 'Phoebe', 'Glacia', 'Drake', 'Steven'],
  sinnoh: ['Roark', 'Gardenia', 'Maylene', 'Crasher Wake', 'Fantina', 'Byron', 'Candice', 'Volkner', 'Aaron', 'Bertha', 'Flint', 'Lucian', 'Cynthia'],
};

// Every mode shows the same names as the default mode (e.g. Falkner -> Valerio).
// Run parse-default-trainers.mjs first to generate this file.
const DEFAULT_TRAINERS = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts', 'cache', 'default-trainers.json'), 'utf8')
);

function datapackName(region, order, rawName) {
  const match = DEFAULT_TRAINERS.find((t) => t.region === region && t.order === order);
  if (!match) throw new Error(`No datapack name for ${region} ${rawName}`);
  return match.name;
}

function getRole(index) {
  if (index < 8) return 'gym';
  if (index < 12) return 'elite-four';
  return 'champion';
}

function parseLinkFile(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const lines = text.split(/\r?\n/);
  let currentRegion = null;
  const trainers = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const regionMatch = line.match(/^\*\*(Kanto|Johto|Hoenn|Sinnoh)\*\*$/i);
    if (regionMatch) {
      currentRegion = regionMatch[1].toLowerCase();
      continue;
    }

    const linkMatch = line.match(/^([^:]+):\s*<https?:\/\/pokepast\.es\/([a-z0-9]+)>/i);
    if (linkMatch && currentRegion) {
      const rawName = linkMatch[1].trim();
      const pasteId = linkMatch[2].trim();
      const orderIdx = ROLE_ORDER[currentRegion].indexOf(ORDER_NAME_ALIASES[rawName] || rawName);
      trainers.push({
        region: currentRegion,
        name: datapackName(currentRegion, orderIdx + 1, rawName),
        order: orderIdx === -1 ? 99 : orderIdx + 1,
        role: getRole(orderIdx === -1 ? 0 : orderIdx),
        pasteId,
        pasteUrl: `https://pokepast.es/${pasteId}`,
      });
    }
  }
  return trainers;
}

function parseStatsLine(line) {
  const map = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
  for (const part of line.split('/')) {
    const m = part.trim().match(/(\d+)\s+(HP|Atk|Def|SpA|SpD|Spe)/i);
    if (m) map[m[2].toLowerCase()] = Number(m[1]);
  }
  return map;
}

function parseShowdownTeam(rawText) {
  const blocks = rawText
    .replace(/\r/g, '')
    .split(/\n\s*\n+/)
    .map((b) => b.trim())
    .filter(Boolean);

  const team = [];
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;

    const header = lines[0];
    let item = '';
    let left = header;
    const atIdx = header.indexOf(' @ ');
    if (atIdx !== -1) {
      left = header.slice(0, atIdx).trim();
      item = header.slice(atIdx + 3).trim();
    }

    // Remove gender marker (M) or (F)
    left = left.replace(/\s*\([MF]\)\s*$/, '').trim();
    // If nicknamed: "Nickname (Species)"
    let species = left;
    const nickMatch = left.match(/\(([^)]+)\)\s*$/);
    if (nickMatch) {
      species = nickMatch[1].trim();
    }

    let ability = '';
    let level = 50;
    let nature = '';
    let teraType = '';
    let shiny = false;
    let gigantamax = false;
    let evs = null;
    let ivs = null;
    const moves = [];

    for (let i = 1; i < lines.length; i++) {
      const l = lines[i];
      if (l.startsWith('Ability:')) ability = l.slice(8).trim();
      else if (l.startsWith('Level:')) level = Number(l.slice(6).trim()) || 50;
      else if (l.startsWith('Tera Type:')) teraType = l.slice(10).trim();
      else if (l.startsWith('Shiny:')) shiny = l.slice(6).trim().toLowerCase() === 'yes';
      else if (l.startsWith('Gigantamax:')) gigantamax = l.slice(11).trim().toLowerCase() === 'yes';
      else if (l.startsWith('EVs:')) evs = parseStatsLine(l.slice(4));
      else if (l.startsWith('IVs:')) ivs = parseStatsLine(l.slice(4));
      else if (l.endsWith(' Nature')) nature = l.replace(/ Nature$/, '').trim();
      else if (l.startsWith('- ')) moves.push(l.slice(2).trim());
    }

    team.push({
      species,
      item,
      ability,
      level,
      nature,
      teraType,
      shiny,
      gigantamax,
      evs,
      ivs,
      moves: moves.slice(0, 4),
    });
  }
  return team;
}

async function fetchPaste(pasteId) {
  const cacheFile = path.join(CACHE_DIR, `${pasteId}.txt`);
  if (fs.existsSync(cacheFile)) {
    return fs.readFileSync(cacheFile, 'utf8');
  }
  const res = await fetch(`https://pokepast.es/${pasteId}/raw`);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${pasteId}`);
  const text = await res.text();
  fs.writeFileSync(cacheFile, text, 'utf8');
  return text;
}

async function main() {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const results = {};

  for (const { mode, file } of MODE_FILES) {
    const entries = parseLinkFile(path.join(CLIENT_DATA, file));
    console.log(`[${mode}] Found ${entries.length} trainers. Fetching...`);

    results[mode] = [];
    const batchSize = 8;
    for (let i = 0; i < entries.length; i += batchSize) {
      const batch = entries.slice(i, i + batchSize);
      const fetched = await Promise.all(
        batch.map(async (entry) => {
          try {
            const raw = await fetchPaste(entry.pasteId);
            const team = parseShowdownTeam(raw);
            return {
              id: `${mode}-${entry.region}-${entry.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
              mode,
              region: entry.region,
              name: entry.name,
              order: entry.order,
              role: entry.role,
              pasteUrl: entry.pasteUrl,
              team,
            };
          } catch (err) {
            console.error(`Failed ${mode} ${entry.region} ${entry.name} (${entry.pasteId}):`, err.message);
            return {
              id: `${mode}-${entry.region}-${entry.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
              mode,
              region: entry.region,
              name: entry.name,
              order: entry.order,
              role: entry.role,
              pasteUrl: entry.pasteUrl,
              team: [],
            };
          }
        })
      );
      results[mode].push(...fetched);
    }

    // Sort by region then order
    results[mode].sort((a, b) => a.region.localeCompare(b.region) || a.order - b.order);
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify(results, null, 2), 'utf8');
  const total = Object.values(results).reduce((s, arr) => s + arr.length, 0);
  console.log(`Done! Saved ${total} teams to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
