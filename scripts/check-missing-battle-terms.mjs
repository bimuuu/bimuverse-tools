import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TRAINERS_PATH = path.join(ROOT, 'src', 'data', 'trainers.json');
const DICT_PATH = path.join(ROOT, 'src', 'data', 'battle_terms_th.json');

function normalizeSlug(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/é/g, 'e')
    .replace(/['’.,:()]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const trainers = JSON.parse(fs.readFileSync(TRAINERS_PATH, 'utf8'));
const dict = JSON.parse(fs.readFileSync(DICT_PATH, 'utf8'));

const compactToSlug = {
  move: new Map(),
  ability: new Map(),
  item: new Map(),
};

for (const kind of ['move', 'ability', 'item']) {
  for (const slug of Object.keys(dict[kind] || {})) {
    compactToSlug[kind].set(slug.replace(/[^a-z0-9]/g, ''), slug);
  }
}

function hasTranslation(kind, rawName) {
  const slug = normalizeSlug(rawName);
  if (dict[kind]?.[slug]) return true;
  const compact = slug.replace(/[^a-z0-9]/g, '');
  return compactToSlug[kind].has(compact);
}

const counts = {
  move: new Map(),
  ability: new Map(),
};

for (const modeList of Object.values(trainers)) {
  for (const trainer of modeList) {
    for (const mon of trainer.team || []) {
      if (mon.ability) {
        counts.ability.set(mon.ability, (counts.ability.get(mon.ability) || 0) + 1);
      }
      for (const move of mon.moves || []) {
        if (move) {
          counts.move.set(move, (counts.move.get(move) || 0) + 1);
        }
      }
    }
  }
}

for (const kind of ['ability', 'move']) {
  const all = [...counts[kind].entries()];
  const missingBySlug = new Map();

  for (const [rawName, count] of all) {
    if (!hasTranslation(kind, rawName)) {
      const slug = normalizeSlug(rawName);
      const prev = missingBySlug.get(slug);
      if (prev) {
        prev.count += count;
        if (!prev.rawNames.includes(rawName)) prev.rawNames.push(rawName);
      } else {
        missingBySlug.set(slug, { slug, count, rawNames: [rawName] });
      }
    }
  }

  const missingList = [...missingBySlug.values()].sort(
    (a, b) => b.count - a.count || a.slug.localeCompare(b.slug),
  );

  console.log(`\n=== Missing ${kind.toUpperCase()} translations (${missingList.length} unique slugs) ===`);
  for (const item of missingList) {
    console.log(`- ${item.rawNames.join(' / ')} [${item.slug}] (${item.count})`);
  }
}
