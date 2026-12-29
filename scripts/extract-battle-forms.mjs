// Extracts Mega / Dynamax / Gigantamax / Tera / Z-Move data for every trainer from the installed modpack.
// Usage: node scripts/extract-battle-forms.mjs "<path to the instance's minecraft folder>"
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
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

/** Minimal zip reader: returns [{ name, data }] for the entries accepted by `filter`. */
function readZip(buf, filter) {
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
    if (!filter(name)) continue;
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + size);
    out.push({ name, data: method === 8 ? zlib.inflateRawSync(raw) : raw });
  }
  return out;
}

function readZipJson(file, filter) {
  return readZip(fs.readFileSync(file), (n) => n.endsWith('.json') && filter(n)).map(({ name, data }) => ({
    name,
    json: JSON.parse(data.toString('utf8').replace(/^\uFEFF/, '')),
  }));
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

// Battle rules bundled with Cobblemon (Showdown): item and move definitions.
const showdownZip = readZip(
  fs.readFileSync(findFile('mods', /^Cobblemon-fabric-.*\.jar$/)),
  (n) => n === 'data/cobblemon/showdown.zip'
)[0].data;

function loadShowdownTable(file, exportName) {
  const [entry] = readZip(showdownZip, (n) => n === file);
  const module = { exports: {} };
  vm.runInNewContext(entry.data.toString('utf8'), { module }, { filename: file });
  return module.exports[exportName];
}
const showdownItems = loadShowdownTable('data/items.js', 'Items');
const showdownMoves = loadShowdownTable('data/moves.js', 'Moves');

// Generic Z-Move per type, e.g. Fire -> Inferno Overdrive. Generic ones have a placeholder power of 1.
const genericZMoves = new Map(
  Object.values(showdownMoves)
    .filter((m) => m.isZ && m.basePower === 1 && showdownItems[m.isZ]?.zMove === true)
    .map((m) => [m.type, m.name])
);

// Same steps as Showdown's sim/dex-moves.js.
function getZPower(move) {
  if (move.zMove?.basePower) return move.zMove.basePower;
  const power = move.basePower * (Array.isArray(move.multihit) ? 3 : 1);
  if (!power) return 100;
  const steps = [[140, 200], [130, 195], [120, 190], [110, 185], [100, 180], [90, 175], [80, 160], [70, 140], [60, 120]];
  return steps.find(([min]) => power >= min)?.[1] ?? 100;
}

function buildZMove(mon, src) {
  const heldItem = [].concat(src.heldItem || [])[0] || '';
  const crystal = showdownItems[norm(heldItem)];
  if (!crystal?.zMove) {
    if (/ium_?z$/.test(heldItem)) throw new Error(`Unknown Z-Crystal ${heldItem}`);
    return null;
  }
  if (crystal.itemUser && !crystal.itemUser.some((u) => norm(u) === norm(mon.species))) return null;

  const zMoves = [];
  for (const [slot, name] of mon.moves.entries()) {
    const move = showdownMoves[norm(name)];
    if (!move) throw new Error(`Unknown move ${name} on ${mon.species}`);
    const type = move.type.toLowerCase();
    if (crystal.zMoveFrom) {
      if (move.name !== crystal.zMoveFrom) continue;
      const signature = showdownMoves[norm(crystal.zMove)];
      zMoves.push({ slot, name: signature.name, type: signature.type.toLowerCase(), power: move.basePower, zPower: signature.basePower });
    } else if (move.type === crystal.zMoveType) {
      if (move.category === 'Status') {
        const entry = { slot, name: `Z-${move.name}`, type };
        if (move.zMove?.boost) entry.boost = move.zMove.boost;
        if (move.zMove?.effect) entry.effect = move.zMove.effect;
        zMoves.push(entry);
      } else {
        const entry = { slot, name: genericZMoves.get(move.type), type, power: move.basePower, zPower: getZPower(move) };
        if (move.multihit) entry.hits = move.multihit;
        zMoves.push(entry);
      }
    }
  }
  if (!zMoves.length) {
    unusableCrystals.push(`${mon.species} (${heldItem})`);
    return null;
  }
  return { kind: 'zmove', label: 'Z-Move', zMoves };
}
const unusableCrystals = [];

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
      const forms = [await buildMega(mon, src), await buildDynamax(mon, src), buildTera(src), buildZMove(mon, src)].filter(Boolean);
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
if (unusableCrystals.length) console.log('Z-Crystal held without a matching move:', unusableCrystals.join(', '));
