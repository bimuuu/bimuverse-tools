import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const HTML_PATH = path.join(ROOT, 'lumyverse_debug.html');
const OUT_DIR = path.join(ROOT, 'scripts', 'cache');
const OUT_PATH = path.join(OUT_DIR, 'spawns-raw.json');

// Out of Scope (V1): Extra Paradox Mons
const PARADOX_NAMES = new Set([
  'great tusk', 'scream tail', 'brute bonnet', 'flutter mane', 'slither wing', 'sandy shocks',
  'roaring moon', 'walking wake', 'gouging fire', 'raging bolt',
  'iron treads', 'iron bundle', 'iron hands', 'iron jugulis', 'iron moth', 'iron thorns',
  'iron valiant', 'iron leaves', 'iron boulder', 'iron crown',
  'koraidon', 'miraidon',
]);

// Misspelled in the source table; the modpack's own names are used instead
const NAME_FIXES = {
  Vivillion: 'Vivillon',
  Crabomibale: 'Crabominable',
};

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8211;/g, '-')
    .replace(/&#8212;/g, '—')
    .replace(/&#160;|&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function cleanText(html) {
  return decodeEntities(
    html
      .replace(/<br\s*\/?>/gi, ', ')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

function splitBiomes(spawnText) {
  if (!spawnText) return [];
  const raw = spawnText
    .split(/[,;/\n]+/)
    .map((s) => s.replace(/\.+$/, '').trim())
    .filter(Boolean);
  return [...new Set(raw)];
}

function normalizeRarity(rarity) {
  if (!rarity) return 'Unknown';
  const r = rarity.trim().toLowerCase();
  if (r.includes('ultra')) return 'Ultra-Rare';
  if (r.includes('uncommon')) return 'Uncommon';
  if (r.includes('common')) return 'Common';
  if (r.includes('rare')) return 'Rare';
  if (r.includes('legend')) return 'Legendary';
  if (r.includes('myth')) return 'Mythical';
  if (r.includes('fossil')) return 'Fossil';
  if (r.includes('trade')) return 'Trade';
  if (r.includes('evo')) return 'Evolution';
  if (r.includes('struct') || r.includes('quest') || r.includes('event')) return 'Special';
  return rarity.trim();
}

function toSlug(name) {
  return name
    .toLowerCase()
    .replace(/♀/g, '-f')
    .replace(/♂/g, '-m')
    .replace(/é/g, 'e')
    .replace(/['’.]/g, '')
    .replace(/[:\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const html = fs.readFileSync(HTML_PATH, 'utf8');
const tables = [...html.matchAll(/<table[\s\S]*?<\/table>/gi)];

const entries = [];
let excludedParadox = 0;

tables.forEach((tableMatch, tableIdx) => {
  const trs = [...tableMatch[0].matchAll(/<tr[\s\S]*?<\/tr>/gi)];
  const gen = tableIdx + 1;

  for (let i = 1; i < trs.length; i++) {
    const tds = [...trs[i][0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) =>
      cleanText(m[1])
    );
    if (tds.length < 4) continue;

    const dexStr = tds[0] || '';
    const dexMatch = dexStr.match(/(\d+)/);
    const dexId = dexMatch ? Number(dexMatch[1]) : null;
    const rawName = (tds[1] || '').trim();
    const name = NAME_FIXES[rawName] ?? rawName;
    if (!name || name.toUpperCase() === 'POKÉMON') continue;

    if (PARADOX_NAMES.has(name.toLowerCase())) {
      excludedParadox++;
      continue;
    }

    const model = tds[2] || '';
    const spawnRaw = tds[3] || '';
    const rarityRaw = tds[4] || '';
    const condition = tds[5] || '';
    const forms = tds[6] || '';

    entries.push({
      id: `${dexId ?? 'x'}-${toSlug(name)}`,
      dexId,
      gen,
      name,
      slug: toSlug(name),
      model,
      rarity: normalizeRarity(rarityRaw),
      rarityRaw,
      spawnRaw,
      biomes: splitBiomes(spawnRaw),
      condition,
      forms,
    });
  }
});

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(entries, null, 2), 'utf8');
console.log(`Parsed ${entries.length} spawn entries from ${tables.length} tables (excluded ${excludedParadox} Paradox mons).`);
const rarityCounts = {};
for (const e of entries) rarityCounts[e.rarity] = (rarityCounts[e.rarity] || 0) + 1;
console.log('Rarity breakdown:', rarityCounts);
