import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SPAWNS_PATH = path.join(ROOT, 'src', 'data', 'spawns.json');
const TRAINERS_PATH = path.join(ROOT, 'src', 'data', 'trainers.json');
const POKEAPI_CACHE_PATH = path.join(ROOT, 'scripts', 'cache', 'pokeapi-cache.json');
const SPECIES_MAP_CACHE = path.join(ROOT, 'scripts', 'cache', 'species-chain-map.json');
const CHAINS_RAW_CACHE = path.join(ROOT, 'scripts', 'cache', 'evolution-chains-raw.json');
const OUT_PATH = path.join(ROOT, 'src', 'data', 'evolution-chains.json');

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

function titleCaseSlug(slug) {
  return String(slug || '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function extractIdFromUrl(url) {
  const m = String(url || '').match(/\/(\d+)\/?$/);
  return m ? Number(m[1]) : null;
}

function formatEvoDetail(details) {
  if (!Array.isArray(details) || details.length === 0) return [];
  const formatted = new Set();

  for (const d of details) {
    const parts = [];
    const trigger = d.trigger?.name || '';

    if (trigger === 'use-item' && d.item?.name) {
      parts.push(titleCaseSlug(d.item.name));
    } else if (trigger === 'trade') {
      if (d.held_item?.name) parts.push(`Trade w/ ${titleCaseSlug(d.held_item.name)}`);
      else if (d.trade_species?.name) parts.push(`Trade w/ ${titleCaseSlug(d.trade_species.name)}`);
      else parts.push('Trade');
    } else if (trigger === 'shed') {
      parts.push('Shed (Lv. 20)');
    } else if (d.min_level) {
      parts.push(`Lv. ${d.min_level}`);
    }

    if (d.min_happiness) parts.push('Friendship');
    if (d.min_affection) parts.push('Affection');
    if (d.min_beauty) parts.push('Beauty');
    if (d.held_item?.name && trigger !== 'trade') parts.push(`Hold ${titleCaseSlug(d.held_item.name)}`);
    if (d.known_move?.name) parts.push(`Know ${titleCaseSlug(d.known_move.name)}`);
    if (d.known_move_type?.name) parts.push(`${titleCaseSlug(d.known_move_type.name)} Move`);
    if (d.time_of_day) parts.push(titleCaseSlug(d.time_of_day));
    if (d.needs_overworld_rain) parts.push('Rain');
    if (d.location?.name) parts.push(titleCaseSlug(d.location.name));
    if (d.gender === 1) parts.push('Female');
    if (d.gender === 2) parts.push('Male');
    if (d.turn_upside_down) parts.push('Upside Down');

    if (parts.length === 0 && trigger && trigger !== 'level-up') {
      parts.push(titleCaseSlug(trigger));
    } else if (parts.length === 0) {
      parts.push('Special');
    }

    formatted.add(parts.join(' · '));
  }

  return [...formatted].slice(0, 2);
}

function normalizeNode(chainNode) {
  const slug = chainNode.species.name;
  const dexId = extractIdFromUrl(chainNode.species.url);
  const name = titleCaseSlug(slug);
  const sprite = dexId
    ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${dexId}.png`
    : '';
  const conditions = formatEvoDetail(chainNode.evolution_details);
  const evolvesTo = (chainNode.evolves_to || []).map(normalizeNode);

  return {
    slug,
    name,
    dexId,
    sprite,
    conditions,
    evolvesTo,
  };
}

function loadJson(filePath, fallback) {
  if (fs.existsSync(filePath)) {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  }
  return fallback;
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) return null;
  return res.json();
}

async function main() {
  const spawns = loadJson(SPAWNS_PATH, []);
  const trainers = loadJson(TRAINERS_PATH, {});
  const pokeapiCache = loadJson(POKEAPI_CACHE_PATH, {});

  // Build slug -> dexId map from spawns & pokeapi cache
  const dexBySlug = new Map();
  for (const s of spawns) {
    if (s.dexId) dexBySlug.set(toSlug(s.name), s.dexId);
  }
  for (const [slug, info] of Object.entries(pokeapiCache)) {
    if (info && info.id) {
      dexBySlug.set(slug, info.id);
      if (slug.includes('-')) dexBySlug.set(slug.split('-')[0], info.id);
    }
  }

  const allDexIds = new Set();
  for (const s of spawns) {
    if (s.dexId) allDexIds.add(s.dexId);
  }
  for (const list of Object.values(trainers)) {
    for (const tr of list) {
      for (const mon of tr.team || []) {
        const sl = toSlug(mon.species);
        const id = dexBySlug.get(sl) || dexBySlug.get(sl.split('-')[0]);
        if (id) allDexIds.add(id);
      }
    }
  }

  const speciesMap = loadJson(SPECIES_MAP_CACHE, {});
  const rawChains = loadJson(CHAINS_RAW_CACHE, {});

  const missingSpecies = [...allDexIds].filter((id) => !(String(id) in speciesMap));
  console.log(`Unique dex IDs: ${allDexIds.size}, to fetch species: ${missingSpecies.length}`);

  const batchSize = 20;
  for (let i = 0; i < missingSpecies.length; i += batchSize) {
    const batch = missingSpecies.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (id) => {
        const data = await fetchJson(`https://pokeapi.co/api/v2/pokemon-species/${id}`);
        if (data?.evolution_chain?.url) {
          const chainId = extractIdFromUrl(data.evolution_chain.url);
          speciesMap[String(id)] = {
            slug: data.name,
            chainId,
            chainUrl: data.evolution_chain.url,
          };
        } else {
          speciesMap[String(id)] = null;
        }
      })
    );
    if ((i + batchSize) % 200 === 0 || i + batchSize >= missingSpecies.length) {
      fs.writeFileSync(SPECIES_MAP_CACHE, JSON.stringify(speciesMap), 'utf8');
      console.log(`Species fetched: ${Math.min(i + batchSize, missingSpecies.length)} / ${missingSpecies.length}`);
    }
  }

  // Collect unique chain IDs to fetch
  const neededChainUrls = new Map();
  for (const entry of Object.values(speciesMap)) {
    if (entry?.chainId && entry?.chainUrl && !(String(entry.chainId) in rawChains)) {
      neededChainUrls.set(String(entry.chainId), entry.chainUrl);
    }
  }

  const missingChains = [...neededChainUrls.entries()];
  console.log(`Unique evolution chains to fetch: ${missingChains.length}`);

  for (let i = 0; i < missingChains.length; i += batchSize) {
    const batch = missingChains.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async ([chainId, url]) => {
        const data = await fetchJson(url);
        rawChains[chainId] = data?.chain ? normalizeNode(data.chain) : null;
      })
    );
    if ((i + batchSize) % 100 === 0 || i + batchSize >= missingChains.length) {
      fs.writeFileSync(CHAINS_RAW_CACHE, JSON.stringify(rawChains), 'utf8');
      console.log(`Chains fetched: ${Math.min(i + batchSize, missingChains.length)} / ${missingChains.length}`);
    }
  }

  // Build final compact output indexed by chainId and species slug
  const chains = {};
  const speciesToChain = {};

  function indexNodes(node, chainId) {
    speciesToChain[node.slug] = chainId;
    if (node.dexId) speciesToChain[`#${node.dexId}`] = chainId;
    for (const child of node.evolvesTo || []) {
      indexNodes(child, chainId);
    }
  }

  for (const [chainId, rootNode] of Object.entries(rawChains)) {
    if (!rootNode) continue;
    chains[chainId] = rootNode;
    indexNodes(rootNode, Number(chainId));
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify({ chains, speciesToChain }), 'utf8');
  console.log(`Wrote ${OUT_PATH} (${Object.keys(chains).length} chains, ${Object.keys(speciesToChain).length} indexed keys)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
