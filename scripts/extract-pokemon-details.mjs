// Writes one small JSON per Pokémon (public/data/pokemon/<dex>.json) plus shared move and ability
// data (public/data/battle-data.json), read from the installed modpack. The site loads them on demand.
// Usage: node scripts/extract-pokemon-details.mjs "<path to the instance's minecraft folder>"
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fetchSprite, findPacks, loadShowdownTable, norm, readZipJson, slugify } from './lib/modpack.mjs';

const ROOT = process.cwd();
const SPAWNS_PATH = path.join(ROOT, 'src', 'data', 'spawns.json');
const VERSION_PATH = path.join(ROOT, 'src', 'data', 'pokemon-details-version.json');
const OUT_DIR = path.join(ROOT, 'public', 'data');

const mcDir = process.argv[2];
if (!mcDir) {
  console.error('Usage: node scripts/extract-pokemon-details.mjs "<minecraft folder>"');
  process.exit(1);
}

// Learnset prefixes used by Cobblemon; numbers are levels.
const SOURCES = ['tm', 'egg', 'tutor', 'legacy', 'special', 'form_change'];
// Transformations live in special-forms.json. "Bias" forms only steer evolution.
const SKIPPED_FORMS = /mega|gmax|primal|ultra|-bias$/i;

// PokéAPI names that differ from "<species>-<form>".
const SPRITE_ALIASES = {
  'tauros-paldea-combat': 'tauros-paldea-combat-breed',
  'tauros-paldea-blaze': 'tauros-paldea-blaze-breed',
  'tauros-paldea-aqua': 'tauros-paldea-aqua-breed',
  'darmanitan-galar': 'darmanitan-galar-standard',
  'greninja-bond': 'greninja-battle-bond',
  'meowstic-f': 'meowstic-female',
  'indeedee-f': 'indeedee-female',
  'basculegion-f': 'basculegion-female',
  'oinkologne-f': 'oinkologne-female',
  'zygarde-10-c': 'zygarde-10',
  'minior-meteor': 'minior-red-meteor',
  'necrozma-dusk-mane': 'necrozma-dusk',
  'necrozma-dawn-wings': 'necrozma-dawn',
  'eiscue-noice-face': 'eiscue-noice',
  'squawkabilly-yellow': 'squawkabilly-yellow-plumage',
  'ogerpon-wellspring': 'ogerpon-wellspring-mask',
  'ogerpon-hearthflame': 'ogerpon-hearthflame-mask',
  'ogerpon-cornerstone': 'ogerpon-cornerstone-mask',
};

const species = new Map(); // dex id -> species JSON (highest priority pack wins)
const extraForms = new Map(); // species -> forms, highest priority first
const lang = {};
for (const pack of findPacks(mcDir)) {
  const entries = readZipJson(
    pack,
    (n) => /^data\/cobblemon\/species(_additions)?\//.test(n) || /^assets\/\w+\/lang\/en_us\.json$/.test(n)
  );
  for (const { name, json } of entries) {
    if (name.startsWith('assets/')) {
      for (const [key, value] of Object.entries(json)) lang[key] ??= value;
      continue;
    }
    if (json.nationalPokedexNumber && !species.has(json.nationalPokedexNumber)) {
      species.set(json.nationalPokedexNumber, json);
    }
    const key = norm(json.name || json.target);
    extraForms.set(key, [...(extraForms.get(key) || []), ...(json.forms || [])]);
  }
}

const usedMoves = new Set();
const usedAbilities = new Set();

const toStats = (s) => ({
  hp: s.hp,
  atk: s.attack,
  def: s.defence,
  spa: s.special_attack,
  spd: s.special_defence,
  spe: s.speed,
});

function toLearnset(moves) {
  const result = { level: [] };
  for (const entry of moves) {
    const [source, id] = entry.split(':');
    usedMoves.add(id);
    if (/^\d+$/.test(source)) result.level.push([Number(source), id]);
    else if (SOURCES.includes(source)) (result[source] ??= []).push(id);
    else throw new Error(`Unknown learnset source ${entry}`);
  }
  result.level.sort((a, b) => a[0] - b[0]);
  return result;
}

function toForm(src, base) {
  const abilities = src.abilities?.length ? src.abilities : base.abilities;
  const strip = (a) => a.replace(/^h:/, '');
  const normal = [...new Set(abilities.filter((a) => !a.startsWith('h:')))];
  const hidden = [...new Set(abilities.filter((a) => a.startsWith('h:')).map(strip))].filter((a) => !normal.includes(a));
  for (const a of [...normal, ...hidden]) usedAbilities.add(a);
  return {
    types: (src.primaryType ? [src.primaryType, src.secondaryType] : [base.primaryType, base.secondaryType]).filter(Boolean),
    baseStats: toStats(src.baseStats || base.baseStats),
    abilities: normal,
    hidden,
  };
}

const spawns = JSON.parse(fs.readFileSync(SPAWNS_PATH, 'utf8'));
const files = new Map();
const pendingSprites = [];
for (const { dexId, name } of spawns) {
  const base = species.get(dexId);
  if (!base) throw new Error(`No species data for ${name}`);
  const learnsets = [];
  const learnsetIndex = (moves) => {
    const set = toLearnset(moves);
    const known = learnsets.findIndex((l) => JSON.stringify(l) === JSON.stringify(set));
    return known >= 0 ? known : learnsets.push(set) - 1;
  };

  const forms = [{ ...toForm(base, base), learnset: learnsetIndex(base.moves) }];
  // Only forms that play differently; cosmetic ones would repeat the same numbers.
  const seen = new Set([JSON.stringify(forms[0])]);
  for (const src of extraForms.get(norm(base.name)) || []) {
    if (SKIPPED_FORMS.test(src.name) || forms.some((f) => f.label === src.name)) continue;
    const form = { ...toForm(src, base), learnset: learnsetIndex(src.moves?.length ? src.moves : base.moves) };
    const signature = JSON.stringify(form);
    if (seen.has(signature)) continue;
    seen.add(signature);
    const entry = { label: src.name, ...form };
    forms.push(entry);
    pendingSprites.push([entry, `${slugify(base.name)}-${slugify(src.name)}`]);
  }

  files.set(dexId, {
    ev: Object.fromEntries(Object.entries(toStats(base.evYield)).filter(([, v]) => v)),
    catchRate: base.catchRate,
    height: base.height / 10,
    weight: base.weight / 10,
    eggGroups: base.eggGroups,
    maleRatio: base.maleRatio,
    forms,
    learnsets,
  });
}

const BATCH = 20;
for (let i = 0; i < pendingSprites.length; i += BATCH) {
  await Promise.all(
    pendingSprites.slice(i, i + BATCH).map(async ([entry, slug]) => {
      const sprite = await fetchSprite([SPRITE_ALIASES[slug] || slug]);
      if (sprite) entry.sprite = sprite;
    })
  );
}

function describe(kind, id) {
  const key = `cobblemon.${kind}.${id}`;
  if (!lang[`${key}.desc`]) throw new Error(`No text for ${kind} ${id}`);
  return { name: lang[key], desc: lang[`${key}.desc`] };
}
const showdownMoves = loadShowdownTable(mcDir, 'data/moves.js', 'Moves');
const battleData = { moves: {}, abilities: {} };
for (const id of [...usedMoves].sort()) {
  const m = showdownMoves[id];
  if (!m) throw new Error(`Unknown move ${id}`);
  const entry = { ...describe('move', id), type: m.type.toLowerCase(), category: m.category.toLowerCase(), pp: m.pp };
  if (m.basePower) entry.power = m.basePower;
  if (m.accuracy !== true) entry.accuracy = m.accuracy;
  if (m.priority) entry.priority = m.priority;
  battleData.moves[id] = entry;
}
// Transformed forms may have abilities no normal form has.
const specialForms = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'special-forms.json'), 'utf8'));
for (const { forms } of Object.values(specialForms)) for (const f of forms) if (f.ability) usedAbilities.add(f.ability);
for (const id of [...usedAbilities].sort()) battleData.abilities[id] = describe('ability', id);

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT_DIR, 'pokemon'), { recursive: true });
const hash = crypto.createHash('sha256');
const write = (file, data) => {
  const text = JSON.stringify(data);
  hash.update(file).update(text);
  fs.writeFileSync(path.join(OUT_DIR, file), text, 'utf8');
  return text.length;
};
write('battle-data.json', battleData);
const sizes = [...files].map(([id, data]) => write(`pokemon/${id}.json`, data));
// Changes whenever the data does, so browsers drop their cached copies.
fs.writeFileSync(VERSION_PATH, `${JSON.stringify({ version: hash.digest('hex').slice(0, 10) })}\n`, 'utf8');
console.log(
  `Wrote ${files.size} Pokémon (avg ${Math.round(sizes.reduce((a, b) => a + b) / sizes.length)} B, max ${Math.max(...sizes)} B), ` +
    `${usedMoves.size} moves, ${usedAbilities.size} abilities`
);
const noSprite = pendingSprites.filter(([e]) => !e.sprite).map(([, slug]) => slug);
if (noSprite.length) console.log(`No PokéAPI sprite for: ${noSprite.join(', ')}`);
