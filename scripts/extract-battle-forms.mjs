// Extracts Mega / Dynamax / Gigantamax / Tera data for every trainer from the installed modpack.
// Usage: node scripts/extract-battle-forms.mjs "<path to the instance's minecraft folder>"
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { attachBattleForms, trainerKey } from './lib/attach-battle-forms.mjs';
import { computeRole } from './lib/compute-role.mjs';

const ROOT = process.cwd();
const TRAINERS_PATH = path.join(ROOT, 'src', 'data', 'trainers.json');
const DEFAULT_TRAINERS_DIR = path.join(ROOT, 'client-data', 'trainers');
const OUT_PATH = path.join(ROOT, 'client-data', 'battle-forms.json');

// Showdown: HP x (1.5 + 0.05 * dynamaxLevel). The trainer packs never set a level, so Cobblemon's default 0 applies.
const DYNAMAX_HP_MULTIPLIER = 1.5;
const MODE_SUFFIX = {
  'tough-gyms': '_tough',
  'hell-mode': '_hell',
  'tough-triples': '_triples',
  'hell-mode-triples': '_helltriples',
};

const mcDir = process.argv[2];
if (!mcDir) {
  console.error('Usage: node scripts/extract-battle-forms.mjs "<minecraft folder>"');
  process.exit(1);
}

/** Minimal zip reader: returns [{ name, json }] for the .json entries accepted by `filter`. */
function readZipJson(file, filter) {
  const buf = fs.readFileSync(file);
  const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const total = buf.readUInt16LE(eocd + 10);
  let pos = buf.readUInt32LE(eocd + 16);
  const out = [];
  for (let i = 0; i < total; i++) {
    const method = buf.readUInt16LE(pos + 10);
    const size = buf.readUInt32LE(pos + 20);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const local = buf.readUInt32LE(pos + 42);
    const name = buf.toString('utf8', pos + 46, pos + 46 + nameLen);
    pos += 46 + nameLen + extraLen + commentLen;
    if (!name.endsWith('.json') || !filter(name)) continue;
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + size);
    const text = (method === 8 ? zlib.inflateRawSync(raw) : raw).toString('utf8').replace(/^\uFEFF/, '');
    out.push({ name, json: JSON.parse(text) });
  }
  return out;
}

function findFile(dir, pattern) {
  const full = path.join(mcDir, dir);
  const hits = fs.readdirSync(full).filter((f) => pattern.test(f));
  if (hits.length !== 1) throw new Error(`Expected one file matching ${pattern} in ${full}, found ${hits.length}`);
  return path.join(full, hits[0]);
}

const norm = (s) => String(s || '').toLowerCase().replace(/^\w+:/, '').replace(/[^a-z0-9]/g, '');
const slugify = (s) => s.toLowerCase().replace(/['’.]/g, '').replace(/[\s_]+/g, '-');

// Highest priority first: datapacks override mods.
const packs = [
  findFile('datapacks', /^COBBLEVERSE-DP-.*\.zip$/),
  findFile('mods', /^mega_showdown-.*\.jar$/),
  findFile('mods', /^zamega-.*\.jar$/),
  findFile('mods', /^Cobblemon-fabric-.*\.jar$/),
];

const stones = new Map(); // item id -> { pokemons, aspect }
const speciesForms = new Map(); // species -> forms, highest priority first
for (const pack of packs) {
  const entries = readZipJson(
    pack,
    (n) => /^data\/cobblemon\/species(_additions)?\//.test(n) || /^data\/\w+\/mega_showdown\/mega\//.test(n)
  );
  for (const { name, json } of entries) {
    if (name.includes('/mega_showdown/mega/')) {
      const aspect = json.aspect_conditions?.apply?.aspects?.[0]?.split('=')[1];
      const stone = { pokemons: (json.pokemons || []).map(norm), aspect };
      for (const id of [path.posix.basename(name, '.json'), json.showdown_id]) {
        if (id && !stones.has(norm(id))) stones.set(norm(id), stone);
      }
    } else {
      const key = norm(json.name || json.target);
      speciesForms.set(key, [...(speciesForms.get(key) || []), ...(json.forms || [])]);
    }
  }
}

function findMegaForm(species, aspect) {
  return (speciesForms.get(norm(species)) || []).find(
    (f) => f.baseStats && f.aspects?.length === 1 && norm(f.aspects[0]) === norm(aspect)
  );
}

async function requestSprite(slug) {
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${slug}`);
  if (!res.ok && res.status !== 404) throw new Error(`PokéAPI HTTP ${res.status} for ${slug}`);
  const sprites = res.ok ? (await res.json()).sprites : null;
  return sprites?.front_default || sprites?.other?.['official-artwork']?.front_default || '';
}

const spriteCache = new Map(); // slug -> Promise<url>, so parallel lookups share one request
async function fetchSprite(slugs) {
  for (const slug of slugs) {
    if (!spriteCache.has(slug)) spriteCache.set(slug, requestSprite(slug));
    const url = await spriteCache.get(slug);
    if (url) return url;
  }
  return '';
}

async function buildMega(mon, src) {
  const heldItem = [].concat(src.heldItem || [])[0] || '';
  const stone = stones.get(norm(heldItem));
  const hasMegaAspect = (src.aspects || []).includes('mega');
  if (!stone && !hasMegaAspect) {
    if (/ite(_[xyz])?$/.test(heldItem) && !/eviolite$/.test(heldItem)) throw new Error(`Unknown mega stone ${heldItem}`);
    return null;
  }
  if (stone && !stone.pokemons.includes(norm(src.species))) return null;
  const aspect = stone?.aspect || 'mega';
  const form = findMegaForm(src.species, aspect);
  if (!form) throw new Error(`No ${aspect} form found for ${src.species} (${heldItem})`);

  const s = form.baseStats;
  const baseStats = {
    hp: s.hp,
    atk: s.attack,
    def: s.defence,
    spa: s.special_attack,
    spd: s.special_defence,
    spe: s.speed,
  };
  const suffix = aspect.replace(/_/g, '-');
  const entry = {
    kind: 'mega',
    label: aspect.split('_').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '),
    baseStats,
    role: computeRole(baseStats),
  };
  if (form.primaryType) entry.types = [form.primaryType, form.secondaryType].filter(Boolean);
  if (form.abilities?.length) entry.ability = form.abilities[0].replace(/^h:/, '');
  const sprite = await fetchSprite([`${slugify(mon.species)}-${suffix}`]);
  if (sprite) entry.sprite = sprite;
  return entry;
}

async function buildDynamax(mon, src) {
  if (!src.gimmicks?.dynamax && !src.gimmicks?.gmax) return null;
  const iv = src.ivs?.hp ?? 0;
  const ev = src.evs?.hp ?? 0;
  const normal =
    norm(src.species) === 'shedinja'
      ? 1
      : Math.floor(((2 * mon.baseStats.hp + iv + Math.floor(ev / 4)) * src.level) / 100) + src.level + 10;
  const entry = {
    kind: src.gimmicks.gmax ? 'gmax' : 'dynamax',
    label: src.gimmicks.gmax ? 'Gigantamax' : 'Dynamax',
    hp: { normal, boosted: Math.floor(normal * DYNAMAX_HP_MULTIPLIER), multiplier: DYNAMAX_HP_MULTIPLIER },
  };
  if (src.gimmicks.gmax) {
    const slug = slugify(mon.species);
    const sprite = await fetchSprite([`${slug}-gmax`, `${slug}-amped-gmax`, `${slug}-single-strike-gmax`]);
    if (sprite) entry.sprite = sprite;
  }
  return entry;
}

function buildTera(src) {
  const type = src.gimmicks?.tera;
  return type ? { kind: 'tera', label: 'Tera', types: [type] } : null;
}

const aio = new Map(
  readZipJson(findFile('datapacks', /Doctors AIO Series.*\.zip$/), (n) => n.startsWith('data/rctmod/trainers/')).map(
    ({ name, json }) => [path.posix.basename(name, '.json'), json]
  )
);

// Trainer slot -> datapack file id, e.g. "johto|1" -> "johto_valerio"
const parserSource = fs.readFileSync(path.join(ROOT, 'scripts', 'parse-default-trainers.mjs'), 'utf8');
const fileIds = new Map(
  [...parserSource.matchAll(/region: '(\w+)', order: (\d+),.*files: \['(\w+)\.json'\]/g)].map((m) => [
    `${m[1]}|${m[2]}`,
    m[3],
  ])
);

const allTrainers = JSON.parse(fs.readFileSync(TRAINERS_PATH, 'utf8'));
const out = {};
const counts = {};
const BATCH_SIZE = 8;
for (const [mode, trainers] of Object.entries(allTrainers)) {
  async function processTrainer(trainer) {
    const fileId = fileIds.get(`${trainer.region}|${trainer.order}`);
    const source =
      mode === 'default'
        ? JSON.parse(fs.readFileSync(path.join(DEFAULT_TRAINERS_DIR, `${fileId}.json`), 'utf8'))
        : aio.get(fileId + MODE_SUFFIX[mode]);
    if (!source || source.team.length !== trainer.team.length) throw new Error(`Team mismatch for ${trainer.id}`);

    const slots = {};
    for (const [idx, mon] of trainer.team.entries()) {
      const src = source.team[idx];
      if (!norm(mon.species).startsWith(norm(src.species)) || mon.level !== src.level) {
        throw new Error(`${trainer.id} slot ${idx}: ${mon.species} does not match ${src.species}`);
      }
      const forms = [await buildMega(mon, src), await buildDynamax(mon, src), buildTera(src)].filter(Boolean);
      if (!forms.length) continue;
      slots[idx] = { species: mon.species, forms };
      for (const f of forms) counts[`${mode} ${f.kind}`] = (counts[`${mode} ${f.kind}`] || 0) + 1;
    }
    return slots;
  }

  for (let i = 0; i < trainers.length; i += BATCH_SIZE) {
    const batch = trainers.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(batch.map(processTrainer));
    batch.forEach((trainer, j) => {
      if (Object.keys(results[j]).length) out[trainerKey(trainer)] = results[j];
    });
  }
}

fs.writeFileSync(OUT_PATH, JSON.stringify(out, null, 1) + '\n', 'utf8');
fs.writeFileSync(TRAINERS_PATH, JSON.stringify(attachBattleForms(allTrainers)), 'utf8');
console.log('Wrote client-data/battle-forms.json and updated src/data/trainers.json', counts);
const noSprite = [];
for (const [slug, url] of spriteCache) if (!(await url)) noSprite.push(slug);
if (noSprite.length) console.log('No PokéAPI sprite for:', noSprite.join(', '));
