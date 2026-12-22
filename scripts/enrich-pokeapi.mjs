import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CACHE_PATH = path.join(ROOT, 'scripts', 'cache', 'pokeapi-cache.json');
const SPAWNS_RAW_PATH = path.join(ROOT, 'scripts', 'cache', 'spawns-raw.json');
const POKEPASTE_PATH = path.join(ROOT, 'scripts', 'cache', 'pokepaste-trainers.json');
const DEFAULT_PATH = path.join(ROOT, 'scripts', 'cache', 'default-trainers.json');

const OUT_DATA_DIR = path.join(ROOT, 'src', 'data');

const SPECIES_ALIASES = {
  'nidoran-f': 'nidoran-f',
  'nidoran-m': 'nidoran-m',
  'mr-mime': 'mr-mime',
  'mr-mime-galar': 'mr-mime-galar',
  'mr-rime': 'mr-rime',
  'mime-jr': 'mime-jr',
  'farfetchd': 'farfetchd',
  'farfetch-d': 'farfetchd',
  'farfetchd-galar': 'farfetchd-galar',
  'sirfetchd': 'sirfetchd',
  'sirfetch-d': 'sirfetchd',
  'flabebe': 'flabebe',
  'type-null': 'type-null',
  'tapu-koko': 'tapu-koko',
  'tapu-lele': 'tapu-lele',
  'tapu-bulu': 'tapu-bulu',
  'tapu-fini': 'tapu-fini',
  'ho-oh': 'ho-oh',
  'porygon-z': 'porygon-z',
  'porygon2': 'porygon2',
  'jangmo-o': 'jangmo-o',
  'hakamo-o': 'hakamo-o',
  'kommo-o': 'kommo-o',
  'wo-chien': 'wo-chien',
  'chien-pao': 'chien-pao',
  'ting-lu': 'ting-lu',
  'chi-yu': 'chi-yu',
  'deoxys': 'deoxys-normal',
  'wormadam': 'wormadam-plant',
  'giratina': 'giratina-altered',
  'shaymin': 'shaymin-land',
  'basculin': 'basculin-red-striped',
  'darmanitan': 'darmanitan-standard',
  'tornadus': 'tornadus-incarnate',
  'thundurus': 'thundurus-incarnate',
  'landorus': 'landorus-incarnate',
  'keldeo': 'keldeo-ordinary',
  'meloetta': 'meloetta-aria',
  'meowstic': 'meowstic-male',
  'aegislash': 'aegislash-shield',
  'pumpkaboo': 'pumpkaboo-average',
  'gourgeist': 'gourgeist-average',
  'zygarde': 'zygarde-50',
  'oricorio': 'oricorio-baile',
  'lycanroc': 'lycanroc-midday',
  'wishiwashi': 'wishiwashi-solo',
  'minior': 'minior-red-meteor',
  'mimikyu': 'mimikyu-disguised',
  'toxtricity': 'toxtricity-amped',
  'eiscue': 'eiscue-ice',
  'indeedee': 'indeedee-male',
  'morpeko': 'morpeko-full-belly',
  'urshifu': 'urshifu-single-strike',
  'urshifu-rapid-strike': 'urshifu-rapid-strike',
  'basculegion': 'basculegion-male',
  'basculegion-f': 'basculegion-female',
  'enamorus': 'enamorus-incarnate',
  'oinkologne': 'oinkologne-male',
  'maushold': 'maushold-family-of-four',
  'squawkabilly': 'squawkabilly-green-plumage',
  'palafin': 'palafin-zero',
  'tatsugiri': 'tatsugiri-curly',
  'dudunsparce': 'dudunsparce-two-segment',
  'tauros-paldea-combat': 'tauros-paldea-combat-breed',
  'tauros-paldea-blaze': 'tauros-paldea-blaze-breed',
  'tauros-paldea-aqua': 'tauros-paldea-aqua-breed',
  'necrozma-dusk-mane': 'necrozma-dusk',
  'necrozma-dawn-wings': 'necrozma-dawn',
  'calyrex-ice': 'calyrex-ice',
  'calyrex-shadow': 'calyrex-shadow',
  'rotom-wash': 'rotom-wash',
  'rotom-heat': 'rotom-heat',
  'rotom-mow': 'rotom-mow',
  'rotom-frost': 'rotom-frost',
  'rotom-fan': 'rotom-fan',
};

function toSlug(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/♀/g, '-f')
    .replace(/♂/g, '-m')
    .replace(/é/g, 'e')
    .replace(/['’.]/g, '')
    .replace(/[:\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function getApiSlug(name) {
  const s = toSlug(name);
  return SPECIES_ALIASES[s] || s;
}

function titleCase(s) {
  return s.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function computeRole(stats) {
  if (!stats) return 'Balanced';
  const { hp, atk, def, spa, spd, spe } = stats;
  const maxOff = Math.max(atk, spa);
  const maxDef = Math.max(def, spd);
  if (spe >= 100 && atk >= 95 && atk >= spa) return 'Fast Physical';
  if (spe >= 100 && spa >= 95 && spa > atk) return 'Fast Special';
  if (atk >= 110 && atk >= spa + 15) return 'Physical Sweeper';
  if (spa >= 110 && spa >= atk + 15) return 'Special Sweeper';
  if (hp >= 90 && (def >= 95 || spd >= 95) && maxOff < 100) return 'Tank / Wall';
  if (def >= 105 || spd >= 105) return 'Defensive';
  if (spe >= 105) return 'Speedster';
  if (maxOff >= 95 && maxDef >= 85) return 'Bulky Attacker';
  return 'Balanced';
}

let cache = {};
if (fs.existsSync(CACHE_PATH)) {
  cache = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
}

async function fetchPokemonData(name, fallbackDexId = null) {
  const slug = getApiSlug(name);
  if (cache[slug]) return cache[slug];

  const tryUrls = [`https://pokeapi.co/api/v2/pokemon/${slug}`];
  // Try stripping regional/form suffix as fallback
  if (slug.includes('-')) {
    tryUrls.push(`https://pokeapi.co/api/v2/pokemon/${slug.split('-')[0]}`);
  }
  if (fallbackDexId) {
    tryUrls.push(`https://pokeapi.co/api/v2/pokemon/${fallbackDexId}`);
  }

  for (const url of tryUrls) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const d = await res.json();
      const stats = {};
      for (const s of d.stats || []) {
        const key = s.stat.name
          .replace('special-attack', 'spa')
          .replace('special-defense', 'spd')
          .replace('attack', 'atk')
          .replace('defense', 'def')
          .replace('speed', 'spe');
        stats[key] = s.base_stat;
      }
      const entry = {
        id: d.id,
        types: (d.types || []).map((t) => t.type.name),
        stats,
        sprite:
          d.sprites?.other?.['official-artwork']?.front_default ||
          d.sprites?.front_default ||
          `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${d.id}.png`,
        pixelSprite:
          d.sprites?.front_default ||
          `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${d.id}.png`,
      };
      cache[slug] = entry;
      return entry;
    } catch {
      // try next url
    }
  }

  cache[slug] = null;
  return null;
}

async function main() {
  const spawnsRaw = JSON.parse(fs.readFileSync(SPAWNS_RAW_PATH, 'utf8'));
  const pokepastes = JSON.parse(fs.readFileSync(POKEPASTE_PATH, 'utf8'));
  const defaultTrainers = JSON.parse(fs.readFileSync(DEFAULT_PATH, 'utf8'));

  // Collect all unique species to fetch
  const toFetch = new Map();
  for (const s of spawnsRaw) {
    const k = getApiSlug(s.name);
    if (!toFetch.has(k)) toFetch.set(k, { name: s.name, dexId: s.dexId });
  }
  for (const modeList of Object.values(pokepastes)) {
    for (const t of modeList) {
      for (const m of t.team) {
        const k = getApiSlug(m.species);
        if (!toFetch.has(k)) toFetch.set(k, { name: m.species, dexId: null });
      }
    }
  }
  for (const t of defaultTrainers) {
    for (const m of t.team) {
      const k = getApiSlug(m.species);
      if (!toFetch.has(k)) toFetch.set(k, { name: m.species, dexId: null });
    }
  }

  const missing = [...toFetch.entries()].filter(([k]) => !(k in cache));
  console.log(`Total unique species: ${toFetch.size}, to fetch from PokéAPI: ${missing.length}`);

  const batchSize = 16;
  for (let i = 0; i < missing.length; i += batchSize) {
    const batch = missing.slice(i, i + batchSize);
    await Promise.all(batch.map(([, v]) => fetchPokemonData(v.name, v.dexId)));
    if ((i + batchSize) % 160 === 0 || i + batchSize >= missing.length) {
      fs.writeFileSync(CACHE_PATH, JSON.stringify(cache), 'utf8');
      console.log(`Fetched ${Math.min(i + batchSize, missing.length)} / ${missing.length}`);
    }
  }

  fs.mkdirSync(OUT_DATA_DIR, { recursive: true });

  // Build final spawns.json
  const spawns = spawnsRaw.map((s) => {
    const info = cache[getApiSlug(s.name)] || null;
    return {
      id: s.id,
      dexId: s.dexId ?? info?.id ?? null,
      gen: s.gen,
      name: s.name,
      types: info?.types || [],
      rarity: s.rarity,
      biomes: s.biomes,
      spawnRaw: s.spawnRaw,
      condition: s.condition,
      forms: s.forms,
      sprite: info?.pixelSprite || info?.sprite || '',
      artwork: info?.sprite || '',
    };
  });

  // Build final trainers.json
  const allTrainers = {
    default: defaultTrainers,
    'tough-gyms': pokepastes['tough-gyms'] || [],
    'hell-mode': pokepastes['hell-mode'] || [],
    'tough-triples': pokepastes['tough-triples'] || [],
    'hell-mode-triples': pokepastes['hell-mode-triples'] || [],
  };

  for (const mode of Object.keys(allTrainers)) {
    allTrainers[mode] = allTrainers[mode].map((trainer) => ({
      ...trainer,
      team: trainer.team.map((mon) => {
        const info = cache[getApiSlug(mon.species)] || null;
        return {
          species: mon.species,
          item: mon.item,
          ability: mon.ability,
          level: mon.level,
          nature: mon.nature,
          teraType: mon.teraType || '',
          shiny: Boolean(mon.shiny),
          gigantamax: Boolean(mon.gigantamax),
          moves: mon.moves || [],
          types: info?.types || [],
          baseStats: info?.stats || null,
          role: computeRole(info?.stats),
          sprite: info?.pixelSprite || info?.sprite || '',
        };
      }),
    }));
  }

  fs.writeFileSync(path.join(OUT_DATA_DIR, 'spawns.json'), JSON.stringify(spawns), 'utf8');
  fs.writeFileSync(path.join(OUT_DATA_DIR, 'trainers.json'), JSON.stringify(allTrainers), 'utf8');

  const missingSprites = spawns.filter((s) => !s.sprite).length;
  console.log(`Wrote src/data/spawns.json (${spawns.length} entries, ${missingSprites} missing sprites)`);
  console.log(
    'Wrote src/data/trainers.json:',
    Object.fromEntries(Object.entries(allTrainers).map(([k, v]) => [k, v.length]))
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
