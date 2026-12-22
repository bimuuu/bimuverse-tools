import fs from 'node:fs';
import path from 'node:path';

const SPAWNS_PATH = path.join(process.cwd(), 'src', 'data', 'spawns.json');
const spawns = JSON.parse(fs.readFileSync(SPAWNS_PATH, 'utf8'));

function cleanLeadingNoise(str) {
  return String(str || '')
    .replace(/^(\s*,\s*)+/, '')
    .replace(/(\s*,\s*)+$/, '')
    .replace(/\s*,\s*,\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractConditionTags(rawText, spawnRaw) {
  const tags = new Set();
  const combined = `${rawText || ''} ${spawnRaw || ''}`.toLowerCase();

  if (/\bday\b/.test(combined)) tags.add('Day');
  if (/\bnight\b/.test(combined)) tags.add('Night');
  if (/\bdusk\b/.test(combined)) tags.add('Dusk');
  if (/\bdawn\b/.test(combined)) tags.add('Dawn');
  if (/weather\s*clear|\bclear\b/.test(combined)) tags.add('Weather Clear');
  if (/\brain(ing)?\b/.test(combined)) tags.add('Rain');
  if (/\b(thunder)?storm\b/.test(combined)) tags.add('Storm');
  if (/\bfish(ing)?\b/.test(combined)) tags.add('Fishing');
  if (/\b(submerged|seafloor|underwater)\b/.test(combined)) tags.add('Underwater');
  if (/(resurrection\s*machine|suspicious\s*sand|suspicious\s*gravel|\bfossil\b)/.test(combined)) {
    tags.add('Fossil / Resurrection');
  }
  if (/(structure:|illager outpost|mansion|temple|monument|stronghold|fortress|village|bastion|end city|ruins|tower|legendary monuments)/.test(combined)) {
    tags.add('Structure');
  }
  if (/\b(underground|cave|deepslate|below y|y\s*[<=]|above y)\b/.test(combined)) {
    tags.add('Height / Cave');
  }

  return [...tags].sort((a, b) => a.localeCompare(b));
}

// Known biome keywords when splitting leaked biome names from condition
const BIOME_RE = /\b(forest|jungle|plains|ocean|swamp|desert|badlands|meadow|savanna|taiga|peaks|slopes|hills|river|beach|shore|grove|caves?|fields|the end|nether|deltas|wastes|valley)\b/i;

let cleanedNames = 0;
let extractedBiomes = 0;

const updated = spawns.map((entry) => {
  const prevName = entry.name;
  const name = cleanLeadingNoise(entry.name);
  if (name !== prevName) cleanedNames++;

  const condition = cleanLeadingNoise(entry.condition);
  const spawnRaw = cleanLeadingNoise(entry.spawnRaw);
  const forms = cleanLeadingNoise(entry.forms);

  // Clean existing biomes: remove empty/leading commas and strip inline "(Raining)" style qualifiers
  const biomeSet = new Set();
  for (const rawB of entry.biomes || []) {
    const b = cleanLeadingNoise(rawB)
      .replace(/\s*\((raining|rain|storm|day|night|clear|weather clear|only|also)\)\s*/gi, '')
      .trim();
    if (b && b !== '-' && b !== '—') biomeSet.add(b);
  }

  // Pull any pure biome tokens that leaked into condition (ignore "except in ..." or "in same biomes")
  const condTokens = condition
    .split(/[,;/]+/)
    .map((t) => cleanLeadingNoise(t))
    .filter(Boolean);

  const conditionNoteParts = [];
  for (const tok of condTokens) {
    const lower = tok.toLowerCase();
    const isPureBiome =
      BIOME_RE.test(tok) &&
      !/(except|same biome|fishing|submerged|seafloor|weather|day|night|rain|storm|structure|resurrection|suspicious|fossil|\()/i.test(
        lower
      ) &&
      tok.length <= 32;

    if (isPureBiome) {
      if (!biomeSet.has(tok)) {
        biomeSet.add(tok);
        extractedBiomes++;
      }
    } else {
      conditionNoteParts.push(tok);
    }
  }

  const conditions = extractConditionTags(condition, spawnRaw);

  return {
    ...entry,
    name,
    spawnRaw,
    biomes: [...biomeSet],
    condition: conditionNoteParts.join(', '),
    conditions,
    forms,
  };
});

fs.writeFileSync(SPAWNS_PATH, JSON.stringify(updated), 'utf8');

const condCounts = {};
for (const e of updated) {
  for (const c of e.conditions) {
    condCounts[c] = (condCounts[c] || 0) + 1;
  }
}

console.log(`Updated ${updated.length} entries.`);
console.log(`Cleaned ${cleanedNames} names with leading/trailing commas.`);
console.log(`Moved ${extractedBiomes} leaked biome tokens out of condition into biomes.`);
console.log('Condition tag breakdown:', condCounts);
