import type { Biome, BiomesData, PlaceArea, SpawnBucket, SpawnDetail, SpawnPosition } from '../types';
import { findGroup } from './biomeGroups';
import { matchPokemon } from './searchName';
import { candidatesAt, type Place } from './spawnFood';

export type BiomeSpot = 'land' | 'water' | 'cave' | 'fishing';
export type BiomeTime = 'day' | 'night';
export const BIOME_SPOTS: BiomeSpot[] = ['land', 'water', 'cave', 'fishing'];

/** One Pokémon at one kind of spot. */
export interface BiomeRow {
  key: string;
  dex: number;
  label?: string;
  chance: number;
  bucket: SpawnBucket;
  position: SpawnPosition;
}

const none: ReadonlySet<number> = new Set();
const RARITY: SpawnBucket[] = ['common', 'uncommon', 'rare', 'ultra-rare'];
/** "Bias" forms look the same and only evolve differently. */
const labelOf = (data: BiomesData, form: number) => {
  const { label } = data.forms[form];
  return label && !/bias/i.test(label) ? label : undefined;
};
const keyOf = (data: BiomesData, form: number) => `${data.forms[form].dex}|${labelOf(data, form) ?? ''}`;

/** Positions and heights that make up a kind of spot. Only the Overworld has a surface and an underground. */
function getPlaces(biome: Biome, spot: BiomeSpot): Pick<Place, 'position' | 'sky' | 'see' | 'y'>[] {
  const cave = biome.area === 'cave';
  const open = biome.dim === 'overworld' && !cave;
  const under = { sky: 0, see: false };
  if (spot === 'land') return cave ? [] : [{ position: 'grounded', sky: open ? 15 : 0, see: open, y: 70 }];
  if (spot === 'cave') return biome.dim === 'overworld' ? [30, -30].map((y) => ({ position: 'grounded', ...under, y })) : [];
  const top = open ? { sky: 15, see: true, y: 62 } : { ...under, y: 30 };
  if (spot === 'fishing') return [{ position: 'fishing', ...top }];
  const deep = open ? { sky: 10, see: false, y: 50 } : { ...under, y: 30 };
  return [{ position: 'surface', ...top }, { position: 'submerged', ...deep }, { position: 'seafloor', ...deep }];
}

function readSpot(data: BiomesData, index: number, spot: BiomeSpot, time: BiomeTime): BiomeRow[] {
  const base = data.refs.findIndex((r) => r.id === '#cobblemon:natural');
  const buckets = spot === 'fishing' ? data.buckets.fishing : data.buckets.world;
  const found = new Map<string, BiomeRow>();
  for (const at of getPlaces(data.biomes[index], spot)) {
    const list = candidatesAt(data, { ...at, biome: index, time, tick: time === 'day' ? 9000 : 18000, weather: 'clear', x: 100, moon: 2, slime: false, lure: 0, fluid: 'water', base }, none, false);
    const weights: Record<string, number> = {};
    for (const c of list) weights[c.bucket] = (weights[c.bucket] ?? 0) + c.weight;
    // Alphas are not in the data, but their share of the spawns is taken.
    const total = Object.keys(weights).reduce((sum, b) => sum + (weights[b] ? buckets[b] ?? 0 : 0), buckets.boss ?? 0);
    const here = new Map<string, BiomeRow>();
    for (const { detail, bucket, weight } of list) {
      if (!weight) continue;
      const who = detail[7];
      const members = typeof who === 'number' ? [[who, 1]] : who;
      const all = members.reduce((sum, m) => sum + m[1], 0);
      for (const [form, part] of members) {
        const chance = ((buckets[bucket] ?? 0) / total) * (weight / weights[bucket]) * (part / all);
        const key = keyOf(data, form);
        const row = here.get(key);
        if (!row) here.set(key, { key, dex: data.forms[form].dex, label: labelOf(data, form), chance, bucket, position: at.position });
        else {
          row.chance += chance;
          if (RARITY.indexOf(bucket) < RARITY.indexOf(row.bucket)) row.bucket = bucket;
        }
      }
    }
    for (const row of here.values()) if (row.chance > (found.get(row.key)?.chance ?? 0)) found.set(row.key, row);
  }
  return [...found.values()].sort((a, b) => b.chance - a.chance);
}

const spots = new WeakMap<BiomesData, Map<string, BiomeRow[]>>();
/** What comes at an ordinary spot in clear weather, likeliest first. */
export function getSpot(data: BiomesData, index: number, spot: BiomeSpot, time: BiomeTime): BiomeRow[] {
  let known = spots.get(data);
  if (!known) spots.set(data, (known = new Map()));
  const key = `${index}|${spot}|${time}`;
  let rows = known.get(key);
  if (!rows) known.set(key, (rows = readSpot(data, index, spot, time)));
  return rows;
}

/** Spots of a biome where something comes. */
export const getBiomeSpots = (data: BiomesData, index: number): BiomeSpot[] =>
  BIOME_SPOTS.filter((spot) => getSpot(data, index, spot, 'day').length || getSpot(data, index, spot, 'night').length);

/** Biomes with a card of their own, and the names each card stands for. */
export interface BiomeCard {
  index: number;
  members: Biome[];
}
const cards = new WeakMap<BiomesData, BiomeCard[]>();
export function getCards(data: BiomesData): BiomeCard[] {
  let list = cards.get(data);
  if (!list) {
    list = data.biomes.flatMap((b, index) => (b.same === undefined ? [{ index, members: data.biomes.filter((o, i) => i === index || o.same === index) }] : []));
    cards.set(data, list);
  }
  return list;
}
export const findCard = (data: BiomesData, id: string): BiomeCard | undefined => getCards(data).find((c) => c.members.some((b) => b.id === id));

const totals = new WeakMap<BiomesData, Map<string, number>>();
/** The chances of a Pokémon in all biomes together, each at its best spot. */
function getTotals(data: BiomesData): Map<string, number> {
  let all = totals.get(data);
  if (all) return all;
  all = new Map();
  for (const { index } of getCards(data)) {
    const best = new Map<string, number>();
    for (const spot of BIOME_SPOTS) for (const time of ['day', 'night'] as const) for (const { key, chance } of getSpot(data, index, spot, time)) best.set(key, Math.max(best.get(key) ?? 0, chance));
    for (const [key, chance] of best) all.set(key, (all.get(key) ?? 0) + chance);
  }
  totals.set(data, all);
  return all;
}

const FEW = 0.0015;
/** Those that are much easier to find here than elsewhere, the best first. */
export function getStars(data: BiomesData, rows: BiomeRow[], most: number): BiomeRow[] {
  const all = getTotals(data);
  const average = getCards(data).length;
  const score = (r: BiomeRow) => (r.chance * r.chance) / all.get(r.key)!;
  return rows
    .filter((r) => r.chance >= FEW && r.chance > (all.get(r.key)! / average) * 3)
    .sort((a, b) => score(b) - score(a))
    .slice(0, most);
}

/** For the card of a biome: from its main spot, by day and night. */
export function getCardStars(data: BiomesData, index: number, most: number): BiomeRow[] {
  const { area } = data.biomes[index];
  const main: BiomeSpot[] = area === 'cave' ? ['cave'] : area === 'ocean' && /ocean/.test(data.biomes[index].id) ? ['water'] : ['land'];
  const best = new Map<string, BiomeRow>();
  for (const spot of main) for (const time of ['day', 'night'] as const) for (const row of getSpot(data, index, spot, time)) if (row.position !== 'seafloor' && row.position !== 'surface' && row.chance > (best.get(row.key)?.chance ?? 0)) best.set(row.key, row);
  const rows = [...best.values()].sort((a, b) => b.chance - a.chance);
  const stars = getStars(data, rows, most);
  return [...stars, ...rows.filter((r) => !stars.includes(r))].slice(0, most);
}

/** Something more a spawn asks for: a reason with the block or structure it names. */
export type Need =
  | { kind: 'rain' | 'thunder' | 'dusk' | 'dawn' | 'slime' | 'lava' | 'lure' | 'other' }
  | { kind: 'moon'; moon: number }
  | { kind: 'near' | 'on' | 'in'; ref: number };
export interface NeedGroup {
  key: string;
  needs: Need[];
  rows: { key: string; dex: number; label?: string }[];
}

function getNeeds(data: BiomesData, index: number, detail: SpawnDetail): Need[] | null {
  const c = data.conditions[detail[4]];
  const needs: Need[] = [];
  const pick = (list: number[]) => list.find((i) => !data.refs[i].missing);
  if (c.structure) {
    const ref = c.structure.find((i) => data.biomeSets[data.refs[i].biomes!].includes(index));
    if (ref === undefined) return null;
    needs.push({ kind: 'in', ref });
  }
  if (c.near) {
    const ref = pick(c.near);
    if (ref === undefined) return null;
    needs.push({ kind: 'near', ref });
  }
  const natural = data.refs.findIndex((r) => r.id === '#cobblemon:natural');
  if (c.base && !c.base.includes(natural)) {
    const ref = pick(c.base);
    if (ref === undefined) return null;
    if (!c.near?.includes(ref)) needs.push({ kind: 'on', ref });
  }
  if (c.snack) return null;
  if (c.thunder) needs.push({ kind: 'thunder' });
  else if (c.rain) needs.push({ kind: 'rain' });
  if (c.time === 'dusk' || c.time === 'twilight') needs.push({ kind: 'dusk' });
  if (c.time === 'dawn') needs.push({ kind: 'dawn' });
  if (c.moon) needs.push({ kind: 'moon', moon: c.moon[0][0] });
  if (c.slime) needs.push({ kind: 'slime' });
  if (c.fluid === 'lava') needs.push({ kind: 'lava' });
  if (c.lure?.[0]) needs.push({ kind: 'lure' });
  if (!needs.length) needs.push({ kind: 'other' });
  return needs;
}

/** Those that never come at an ordinary spot of the biome, by what they need. Everyone is listed once, at the simplest. */
export function getSpecial(data: BiomesData, index: number): NeedGroup[] {
  const usual = new Set(BIOME_SPOTS.flatMap((spot) => (['day', 'night'] as const).flatMap((time) => getSpot(data, index, spot, time).map((r) => r.key))));
  const best = new Map<string, { form: number; needs: Need[]; weight: number }>();
  for (const detail of data.details) {
    if (!data.biomeSets[detail[3]].includes(index)) continue;
    const forms = typeof detail[7] === 'number' ? [detail[7]] : detail[7].map((m) => m[0]);
    if (forms.every((form) => usual.has(keyOf(data, form)))) continue;
    const needs = getNeeds(data, index, detail);
    if (!needs) continue;
    for (const form of forms) {
      const key = keyOf(data, form);
      if (usual.has(key)) continue;
      const weight = data.buckets.world[detail[0]] * detail[1];
      const known = best.get(key);
      if (!known || needs.length < known.needs.length || (needs.length === known.needs.length && weight > known.weight)) best.set(key, { form, needs, weight });
    }
  }
  const groups = new Map<string, NeedGroup>();
  for (const [key, { form, needs }] of best) {
    const id = JSON.stringify(needs);
    if (!groups.has(id)) groups.set(id, { key: id, needs, rows: [] });
    groups.get(id)!.rows.push({ key, dex: data.forms[form].dex, label: labelOf(data, form) });
  }
  return [...groups.values()];
}

export function findBiomes(data: BiomesData, { text, area }: { text: string; area: PlaceArea | '' }): BiomeCard[] {
  const group = text ? findGroup(data, text) : null;
  const all = getCards(data);
  const cards = group ? all.map((card) => ({ ...card, members: card.members.filter((b) => group.biomes.has(data.biomes.indexOf(b))) })).filter(({ members }) => members.length) : all;
  return cards
    .filter(({ index }) => !area || data.biomes[index].area === area)
    .map((card) => ({ card, rank: text && !group ? Math.min(...card.members.map((b) => matchPokemon({ name: b.name, th: b.th }, text)).filter((r) => r >= 0)) : 0 }))
    .filter(({ rank }) => rank !== Infinity)
    .sort((a, b) => a.rank - b.rank || (data.biomes[a.card.index].hoenn ?? 0) - (data.biomes[b.card.index].hoenn ?? 0) || data.biomes[a.card.index].name.localeCompare(data.biomes[b.card.index].name, 'en'))
    .map(({ card }) => card);
}

export interface SpotChances {
  spot: BiomeSpot;
  day?: number;
  night?: number;
}

/** Where in a biome a Pokémon comes, the best spot first. */
export function getSpotsOf(data: BiomesData, index: number, dex: number): SpotChances[] {
  const at = (spot: BiomeSpot, time: BiomeTime) => getSpot(data, index, spot, time).find((r) => r.dex === dex)?.chance;
  const best = (s: SpotChances) => Math.max(s.day ?? 0, s.night ?? 0);
  return BIOME_SPOTS.map((spot) => ({ spot, day: at(spot, 'day'), night: at(spot, 'night') }))
    .filter(best)
    .sort((a, b) => best(b) - best(a));
}

/** Biomes where a Pokémon comes most. */
export function getBestBiomes(data: BiomesData, dex: number, most: number): Biome[] {
  return getCards(data)
    .map(({ index }) => ({ biome: data.biomes[index], chance: Math.max(0, ...getSpotsOf(data, index, dex).flatMap((s) => [s.day ?? 0, s.night ?? 0])) }))
    .filter(({ chance }) => chance)
    .sort((a, b) => b.chance - a.chance)
    .slice(0, most)
    .map(({ biome }) => biome);
}
