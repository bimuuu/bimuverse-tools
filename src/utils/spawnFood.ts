import type {
  BaitSeasoning,
  HerdMember,
  MealSeasoning,
  SpawnBucket,
  SpawnCondition,
  SpawnDetail,
  SpawnFoodData,
  SpawnFormInfo,
  SpawnPool,
  SpawnPosition,
} from '../types';

// Chance that one spawn roll gives a Pokémon, with and without food, by the rules of Cobblemon and
// CobbleCuisine: the game picks a rarity first, then a spawn of that rarity by weight.

/** Seasoning slots of the campfire pot. */
const SLOTS = 3;
/** A meal has to raise the chance by this much to be worth adding to a set. */
const WORTH_ADDING = 1.03;
/** Baits this strong are loot only (enchanted golden apple). */
const RARE_BAIT = 10;

/** Ranges of ticks; the names are the game's. */
const TIMES: Record<string, [number, number][]> = {
  any: [[0, 23999]],
  day: [[23460, 23999], [0, 12541]],
  night: [[12542, 23459]],
  morning: [[23000, 23999], [0, 4999]],
  noon: [[5000, 6999]],
  afternoon: [[7000, 12999]],
  evening: [[13000, 16999]],
  midnight: [[17000, 18999]],
  predawn: [[19000, 22999]],
  dawn: [[22300, 23999], [0, 166]],
  dusk: [[11834, 13701]],
  twilight: [[11834, 13701], [22300, 23999], [0, 166]],
};
export type SpawnTime = 'day' | 'night' | 'dusk' | 'dawn';
/** Moments tried for each part of the day: dusk and dawn have a day half and a night half. */
const TICKS: [SpawnTime, number][] = [
  ['day', 9000],
  ['night', 18000],
  ['dusk', 12200],
  ['dusk', 13200],
  ['dawn', 23700],
  ['dawn', 22500],
];

/** A spot that a spawn can use. */
export interface Place {
  biome: number;
  position: SpawnPosition;
  time: SpawnTime;
  tick: number;
  weather: 'clear' | 'rain' | 'thunder';
  sky: number;
  see: boolean;
  y: number;
  x: number;
  moon: number;
  slime: boolean;
  lure: number;
  fluid: string;
  /** Block stood on, block close by and structure; indexes in `refs`. */
  base: number;
  near?: number;
  structure?: number;
}

const inside = (bounds: [number | null, number | null] | undefined, value: number) =>
  !bounds || ((bounds[0] == null || value >= bounds[0]) && (bounds[1] == null || value <= bounds[1]));

/** Light reaching a spot at that hour: night dims the sky by 11. */
const lightAt = (place: Place) => (place.tick > 12541 && place.tick < 23460 ? Math.max(0, place.sky - 11) : place.sky);

const named = (data: SpawnPool, list: number[], ref: number | undefined) => ref !== undefined && list.some((i) => data.refs[ref].also.includes(i));

function fits(data: SpawnPool, c: SpawnCondition, place: Place, snack: boolean): boolean {
  if (c.biomes !== undefined && !data.biomeSets[c.biomes].includes(place.biome)) return false;
  if (!inside(c.y, place.y) || !inside(c.x, place.x) || !inside(c.sky, place.sky) || !inside(c.light, lightAt(place)) || !inside(c.lure, place.lure)) return false;
  if (c.see !== undefined && c.see !== place.see) return false;
  if (c.rain !== undefined && c.rain !== (place.weather !== 'clear')) return false;
  if (c.thunder !== undefined && c.thunder !== (place.weather === 'thunder')) return false;
  if (c.time && !TIMES[c.time].some(([a, b]) => place.tick >= a && place.tick <= b)) return false;
  if (c.moon && !c.moon.some(([a, b]) => place.moon >= a && place.moon <= b)) return false;
  if (c.slime && !place.slime) return false;
  if (c.snack !== undefined && c.snack !== snack) return false;
  if (c.near && !named(data, c.near, place.near)) return false;
  if (c.base && !named(data, c.base, place.base)) return false;
  if (c.structure && !named(data, c.structure, place.structure)) return false;
  return !c.fluid || c.fluid === place.fluid;
}

export interface Candidate {
  detail: SpawnDetail;
  bucket: SpawnBucket;
  weight: number;
  /** Share of this spawn that is the wanted Pokémon. */
  hit: number;
}

const byBiome = new WeakMap<SpawnPool, Map<string, SpawnDetail[]>>();
function detailsAt(data: SpawnPool, biome: number, position: SpawnPosition): SpawnDetail[] {
  let index = byBiome.get(data);
  if (!index) {
    byBiome.set(data, (index = new Map()));
    for (const d of data.details)
      for (const b of data.biomeSets[d[3]]) {
        const key = `${b}|${d[2]}`;
        const list = index.get(key);
        if (list) list.push(d);
        else index.set(key, [d]);
      }
  }
  return index.get(`${biome}|${position}`) ?? [];
}

/** `first`: only one Pokémon comes at a time, so of a herd only the first counts. */
function shareOf(who: number | HerdMember[], target: ReadonlySet<number>, first: boolean): number {
  if (typeof who === 'number') return target.has(who) ? 1 : 0;
  let miss = 1;
  let sum = 0;
  for (const [form, , contain, asFirst] of who) {
    if (!target.has(form)) continue;
    miss *= 1 - contain;
    sum += asFirst;
  }
  return first ? sum : 1 - miss;
}

export function candidatesAt(data: SpawnPool, place: Place, target: ReadonlySet<number>, snack: boolean): Candidate[] {
  const one = snack || place.position === 'fishing';
  const found: Candidate[] = [];
  for (const detail of detailsAt(data, place.biome, place.position)) {
    if (!fits(data, data.conditions[detail[4]], place, snack)) continue;
    if (detail[5].some((i) => fits(data, data.conditions[i], place, snack))) continue;
    let weight = detail[1];
    for (const [i, multiplier] of detail[6]) if (fits(data, data.conditions[i], place, snack)) weight *= multiplier;
    found.push({ detail, bucket: detail[0], weight, hit: shareOf(detail[7], target, one) });
  }
  return found;
}

/** Baits, and Luck of the Sea on a rod, flatten the rarities: every weight is raised to a power below 1. The first tier counts for more when fishing. */
function flatten(buckets: Record<string, number>, tier: number, fishing: boolean): Record<string, number> {
  if (tier <= 0) return buckets;
  const power = 1 / ((fishing ? 1.29 : 1.2) + 0.2 * (tier - 1));
  return Object.fromEntries(Object.entries(buckets).map(([k, v]) => [k, v ** power]));
}

/** `factor` changes the weight of a spawn; 0 keeps it from appearing. */
function chance(list: Candidate[], buckets: Record<string, number>, factor?: (c: Candidate, index: number) => number): number {
  const all: Record<string, number> = {};
  const hits: Record<string, number> = {};
  list.forEach((c, i) => {
    const weight = factor ? c.weight * factor(c, i) : c.weight;
    all[c.bucket] = (all[c.bucket] ?? 0) + weight;
    if (c.hit) hits[c.bucket] = (hits[c.bucket] ?? 0) + weight * c.hit;
  });
  const total = Object.values(buckets).reduce((a, b) => a + b, 0);
  return Object.keys(hits).reduce((sum, b) => sum + (all[b] ? ((buckets[b] ?? 0) / total) * (hits[b] / all[b]) : 0), 0);
}

/** How often one spawn at a spot is the wanted Pokémon, without food. */
export const chanceAt = (data: SpawnFoodData, place: Place, target: ReadonlySet<number>): number =>
  chance(candidatesAt(data, place, target, false), place.position === 'fishing' ? data.buckets.fishing : data.buckets.world);

// ---- Places ------------------------------------------------------------------------------------

const clamp = (value: number, [min, max]: [number | null, number | null]) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, value));

/** Biomes that only exist underground. */
export const CAVES = new Set(['minecraft:lush_caves', 'minecraft:dripstone_caves', 'minecraft:deep_dark', 'minecraft:sulfur_caves']);
const isOpenCave = (data: SpawnFoodData, place: Place) => place.sky > 0 && CAVES.has(data.biomes[place.biome].id);
/** Blocks that are around anyway where the biome has them. */
const EVERYDAY = new Set(['#minecraft:leaves', '#cobblemon:trees', 'minecraft:water']);

/** Spots where a spawn is possible, with everything it does not ask for left ordinary. */
export function placesFor(data: SpawnFoodData, detail: SpawnDetail): Place[] {
  const [, , position, set, conditionId, exceptions, multipliers] = detail;
  const c = data.conditions[conditionId];
  const asked = [c, ...multipliers.map(([i]) => data.conditions[i])];
  const natural = data.refs.findIndex((r) => r.id === '#cobblemon:natural');
  const pick = (list: number[] | undefined) => list?.find((i) => !data.refs[i].missing);
  if ((c.near && pick(c.near) === undefined) || (c.base && pick(c.base) === undefined)) return [];
  const base = !c.base || c.base.includes(natural) ? natural : pick(c.base)!;

  const special = asked.some((x) => x.time && !['day', 'night'].includes(x.time));
  const ticks = TICKS.filter(([time]) => special || time === 'day' || time === 'night');
  const weathers: Place['weather'][] = ['clear'];
  if (asked.some((x) => x.rain)) weathers.push('rain');
  if (asked.some((x) => x.thunder)) weathers.push('thunder');

  const found: Place[] = [];
  for (const biome of data.biomeSets[set]) {
    const structure = c.structure?.find((i) => data.biomeSets[data.refs[i].biomes!].includes(biome));
    if (c.structure && structure === undefined) continue;
    const { dim, id } = data.biomes[biome];
    // Open sky, under trees, underground. The Nether and the End have no sky light.
    const underground: [number, boolean, number[]] = [0, false, dim === 'overworld' ? [30, -30] : [70]];
    const ground = CAVES.has(id) ? 40 : 70; // a cave open to the sky
    const skies: [number, boolean, number[]][] = dim === 'overworld' ? [[15, true, [ground]], [10, false, [ground]], underground] : [underground];
    for (const [sky, see, heights] of skies)
      for (const y of new Set(heights.map((h) => (c.y ? clamp(h, c.y) : h))))
        for (const [time, tick] of ticks)
          for (const weather of weathers) {
            const place: Place = {
              biome, position, time, tick, weather, sky, see, y,
              x: c.x ? clamp(100, c.x) : 100,
              moon: c.moon?.[0][0] ?? 2,
              slime: c.slime ?? false,
              lure: c.lure?.[0] ?? 0,
              fluid: c.fluid ?? 'water',
              base,
              near: pick(c.near),
              structure,
            };
            if (fits(data, c, place, false) && !exceptions.some((i) => fits(data, data.conditions[i], place, false))) found.push(place);
          }
  }
  return found;
}

export interface WildPlace {
  biome: number;
  position: 'grounded' | 'surface';
  time: 'day' | 'night';
}

/**
 * Everything that appears at an ordinary spot of a biome, with its share. Structures, rain and special blocks are left out.
 * Empty where nothing common appears: waiting there for the rare ones takes far too long.
 */
export function getWild(data: SpawnFoodData, { biome, position, time }: WildPlace): { form: number; chance: number }[] {
  const { id, dim } = data.biomes[biome];
  const open = dim === 'overworld' && !CAVES.has(id);
  const place: Place = {
    biome, position, time, tick: time === 'day' ? 9000 : 18000, weather: 'clear', sky: open ? 15 : 0, see: open, y: CAVES.has(id) ? 30 : 70, x: 100,
    moon: 2, slime: false, lure: 0, fluid: 'water', base: data.refs.findIndex((r) => r.id === '#cobblemon:natural'),
  };
  const list = candidatesAt(data, place, new Set(), false);
  const weights: Record<string, number> = {};
  for (const c of list) weights[c.bucket] = (weights[c.bucket] ?? 0) + c.weight;
  if (!weights.common) return [];
  const total = Object.keys(weights).reduce((sum, b) => sum + (weights[b] ? data.buckets.world[b] ?? 0 : 0), 0);
  const found = new Map<number, number>();
  for (const { detail, bucket, weight } of list) {
    if (!weight) continue;
    const share = ((data.buckets.world[bucket] ?? 0) / total) * (weight / weights[bucket]);
    const who = detail[7];
    const members = typeof who === 'number' ? [[who, 1]] : who;
    const all = members.reduce((sum, m) => sum + m[1], 0);
    for (const [form, part] of members) found.set(form, (found.get(form) ?? 0) + (share * part) / all);
  }
  return [...found].map(([form, chance]) => ({ form, chance }));
}

/** Forms of a species that food treats alike are one choice. */
export interface SpawnTarget {
  key: string;
  label?: string;
  forms: ReadonlySet<number>;
  info: SpawnFormInfo;
}

export function getTargets(data: SpawnFoodData, dexId: number): SpawnTarget[] {
  const groups = new Map<string, { info: SpawnFormInfo; forms: Set<number> }>();
  const spawning = new Set(data.details.flatMap((d) => (typeof d[7] === 'number' ? [d[7]] : d[7].map((m) => m[0]))));
  data.forms.forEach((info, i) => {
    if (info.dex !== dexId || !spawning.has(i)) return;
    const key = JSON.stringify([info.types, info.eggs, info.evs]);
    const known = groups.get(key);
    if (!known) groups.set(key, { info, forms: new Set([i]) });
    else {
      known.forms.add(i);
      if (!info.label) known.info = info;
    }
  });
  return [...groups.values()]
    .sort((a, b) => Number(Boolean(a.info.label)) - Number(Boolean(b.info.label)))
    .map(({ info, forms }) => ({ key: info.label ?? '', label: info.label, forms, info }));
}

/** Enchantments of a rod: Lure and Luck of the Sea. */
export interface Rod {
  lure: number;
  luck: number;
}
/** How often each rarity comes up on a rod. */
export const getRodBuckets = (data: SpawnFoodData, luck: number, tier = 0): Record<string, number> => flatten(data.buckets.fishing, luck + tier, true);

/** The best spot of a biome for one Pokémon. */
export interface Spot {
  key: string;
  place: Place;
  /** Without food. */
  chance: number;
  bucket: SpawnBucket;
  anyTime: boolean;
  /** Needs a structure, special blocks, rain or the like. */
  special: boolean;
  /** Only in one phase of the moon. */
  moon: boolean;
}

const isSpecial = (data: SpawnFoodData, { place, moon }: { place: Place; moon: boolean }) =>
  moon || place.lure > 0 || isOpenCave(data, place) || place.weather !== 'clear' || place.slime || place.structure !== undefined || (place.near !== undefined && !EVERYDAY.has(data.refs[place.near].id));

const ordinaryRod = (place: Place): Place => ({ ...place, lure: 0 });

/**
 * The best spot of every biome where the Pokémon can appear, best first. A biome comes twice when
 * special conditions make it clearly better. With `rod`, only what that rod can catch counts.
 */
export function getSpots(data: SpawnFoodData, target: SpawnTarget, fishing: boolean, rod?: Rod): Spot[] {
  const best = new Map<string, Spot>();
  const tried = new Set<string>();
  const buckets = fishing ? getRodBuckets(data, rod?.luck ?? 0) : data.buckets.world;
  for (const detail of data.details) {
    if ((detail[2] === 'fishing') !== fishing || !shareOf(detail[7], target.forms, false)) continue;
    const moon = data.conditions[detail[4]].moon !== undefined;
    for (const ordinary of placesFor(data, detail)) {
      const place = rod ? { ...ordinary, lure: rod.lure } : ordinary;
      const id = JSON.stringify(place);
      if (tried.has(id)) continue;
      tried.add(id);
      const list = candidatesAt(data, place, target.forms, false);
      const value = chance(list, buckets);
      const special = isSpecial(data, { place: rod ? ordinaryRod(place) : place, moon });
      const key = `${data.biomes[place.biome].id}${special ? '+' : ''}`;
      const known = best.get(key);
      if (value <= (known?.chance ?? 0) * 1.02) continue; // a simpler spot wins when it hardly matters
      const main = list.filter((c) => c.hit).sort((a, b) => b.weight * b.hit * (buckets[b.bucket] ?? 0) - a.weight * a.hit * (buckets[a.bucket] ?? 0))[0];
      best.set(key, { key, place, chance: value, bucket: main.bucket, anyTime: false, special, moon });
    }
  }
  return [...best.values()]
    .filter((spot) => !spot.special || spot.chance > (best.get(spot.key.slice(0, -1))?.chance ?? 0) * 1.3)
    .map((spot) => {
      const at = (time: SpawnTime, tick: number) => chance(candidatesAt(data, { ...spot.place, time, tick }, target.forms, false), buckets);
      return { ...spot, anyTime: Math.min(at('day', 9000), at('night', 18000)) > spot.chance * 0.95 };
    })
    .sort((a, b) => b.chance - a.chance);
}

/** Percent with few digits, never 0% for something that can happen. */
export function formatShare(chance: number): string {
  const percent = chance * 100;
  if (percent < 0.01) return '<0.01%';
  return `${Number(percent.toFixed(percent < 1 ? 2 : 1))}%`;
}
export const formatTimes = (times: number) => (times >= 10 ? Math.round(times).toLocaleString('en') : String(Number(times.toFixed(1))));
/** 0.05 -> "20" of "1 in 20". */
export const oneIn = (chance: number) => formatTimes(1 / chance);

// ---- Food --------------------------------------------------------------------------------------

export type MealKind = 'type' | 'egg' | 'ev' | 'herd';
export interface Dish {
  item: string;
  /** What the dish itself aims at; Poké Snack and Poké Bait have no aim of their own. */
  aim?: { kind: MealKind; target: string };
  seasonings: [item: string, count: number][];
}
export interface FoodOption {
  key: string;
  way: 'meal' | 'snack' | 'bait';
  dishes: Dish[];
  chance: number;
  /** Chance of the same dish with nothing added. */
  plain?: number;
  /** Things to gather. */
  cost: number;
  /** Uses something that cannot be crafted. */
  rare: boolean;
}

const eggMatches = (eggs: string[], target: string) => (target === 'water23' ? eggs.includes('water2') || eggs.includes('water3') : eggs.includes(target));
const matches = (form: SpawnFormInfo, kind: 'type' | 'egg', target: string) =>
  kind === 'type' ? (form.types as string[]).includes(target) : eggMatches(form.eggs, target);

/** Average over a herd by weight; a lone Pokémon counts as itself. */
function average(data: SpawnFoodData, who: number | HerdMember[], value: (form: SpawnFormInfo) => number): number {
  if (typeof who === 'number') return value(data.forms[who]);
  let sum = 0;
  let total = 0;
  for (const [form, weight] of who) {
    sum += weight * value(data.forms[form]);
    total += weight;
  }
  return total ? sum / total : 1;
}

type Counts = Record<MealKind, Map<string, number>>;
function countEffects(data: SpawnFoodData, seasonings: [string, number][]): Counts {
  const counts: Counts = { type: new Map(), egg: new Map(), ev: new Map(), herd: new Map() };
  for (const [item, n] of seasonings) {
    const gives = data.seasonings.find(([id]) => id === item)![1];
    for (const kind of ['type', 'egg', 'ev', 'herd'] as const)
      for (const target of gives[kind] ?? []) counts[kind].set(target, (counts[kind].get(target) ?? 0) + n);
  }
  return counts;
}

/** What one meal does to a spawn. Drinks let only some Pokémon through, and their extras add up. */
interface MealEffect {
  factor: number;
  /** For drinks: whether the spawn gives the wanted EV. */
  gives?: boolean;
  bonus: number;
}
function mealEffects(data: SpawnFoodData, details: SpawnDetail[], { aim, seasonings }: Dish): MealEffect[] {
  const counts = countEffects(data, seasonings);
  const evExtras = [...counts.ev].filter(([ev]) => !(aim?.kind === 'ev' && aim.target === ev));
  return details.map(([, , , , , , , who, alpha]) => {
    let factor = 1;
    for (const kind of ['type', 'egg'] as const) {
      const rule = data.rules[kind];
      const main = aim?.kind === kind ? aim.target : undefined;
      if (!main && !counts[kind].size) continue;
      factor *= average(data, who, (form) => {
        let extra = 1;
        for (const [target, n] of counts[kind]) if (target !== main && matches(form, kind, target)) extra *= 1 + rule.seasoning * n;
        if (!main) return extra;
        if (matches(form, kind, main)) return rule.main * (1 + rule.seasoning * (counts[kind].get(main) ?? 0)) * extra;
        return (extra > 1 ? Math.min(1, 2 * rule.cut) : rule.cut) * extra;
      });
    }
    const up = counts.herd.get('more') ?? 0;
    const down = counts.herd.get('less') ?? 0;
    const herdMain = aim?.kind === 'herd' ? aim.target : undefined;
    if (herdMain || up !== down) {
      const rule = data.rules.herd;
      const main = herdMain === 'more' ? rule.main : herdMain === 'less' ? 1 / rule.main : 1;
      if (typeof who !== 'number') factor *= alpha ? 1 : (main * (1 + rule.seasoning * up)) / (1 + rule.seasoning * down);
      else if (herdMain) factor *= herdMain === 'more' ? rule.cut : 1 / rule.cut;
    }
    const gives = (ev: string) => (typeof who === 'number' ? data.forms[who].evs.includes(ev) : who.some(([form]) => data.forms[form].evs.includes(ev)));
    const bonus = evExtras.reduce((sum, [ev, n]) => sum + data.rules.evSeasoning * n * average(data, who, (form) => (form.evs.includes(ev) ? 1 : 0)), 0);
    return { factor, bonus, ...(aim?.kind === 'ev' && { gives: gives(aim.target) }) };
  });
}

/** Meals eaten together: weights multiply, extras for EVs add up, and any of the drinks may let a spawn through. */
const together = (a: MealEffect[], b: MealEffect[]): MealEffect[] =>
  a.map((x, i) => {
    const y = b[i];
    const gives = x.gives === undefined ? y.gives : y.gives === undefined ? x.gives : x.gives || y.gives;
    return { factor: x.factor * y.factor, bonus: x.bonus + y.bonus, gives };
  });
const weightOf = ({ factor, bonus, gives }: MealEffect) => (gives === false ? 0 : factor * (1 + bonus));

/** Weight changes and rarity tier of the things added to a Poké Snack or Poké Bait. */
export function baitFactors(data: SpawnFoodData, details: SpawnDetail[], seasonings: [string, number][]): { factors: number[]; tier: number } {
  const list = seasonings.flatMap(([item, n]): BaitSeasoning[] => Array(n).fill(data.baits.find(([id]) => id === item)![1]));
  // Only the first type and the first stat count; more of the same adds nothing.
  const type = list.flatMap((b) => b.type ?? [])[0];
  const ev = list.flatMap((b) => b.ev ?? [])[0];
  const eggs = list.flatMap((b) => b.egg ?? []);
  const factors = details.map(([, , , , , , , who]) => {
    if (typeof who !== 'number') return 1; // herds are not affected
    const form = data.forms[who];
    if (ev && !form.evs.includes(ev[0])) return 0;
    const egg = eggs.find(([group]) => form.eggs.includes(group));
    return (type && (form.types as string[]).includes(type[0]) ? type[1] : 1) * (egg ? egg[1] : 1);
  });
  return { factors, tier: list.reduce((sum, b) => sum + (b.rarity ?? 0), 0) };
}

/** Every way to fill up to `slots` slots from `items`, the empty one first. */
function mixes(items: string[], slots: number): [string, number][][] {
  const result: [string, number][][] = [[]];
  const walk = (from: number, left: number, chosen: [string, number][]) => {
    for (let i = from; i < items.length; i++)
      for (let n = 1; n <= left; n++) {
        const next: [string, number][] = [...chosen, [items[i], n]];
        result.push(next);
        walk(i + 1, left - n, next);
      }
  };
  walk(0, slots, []);
  return result;
}
const sizeOf = (mix: [string, number][]) => mix.reduce((sum, [, n]) => sum + n, 0);

function dishCost(data: SpawnFoodData, { item, seasonings }: Dish): number {
  const { cost, makes = 1 } = data.items[item];
  return cost + seasonings.reduce((sum, [id, n]) => sum + n * data.items[id].cost, 0) / makes;
}
const effectKeys = (dish: Dish, counts: Counts) => [
  ...(dish.aim ? [`${dish.aim.kind}:${dish.aim.kind === 'herd' ? '' : dish.aim.target}`] : []),
  ...(['type', 'egg', 'ev'] as const).flatMap((kind) =>
    [...counts[kind].keys()].filter((x) => !(dish.aim?.kind === kind && dish.aim.target === x)).map((x) => `${kind}+${x}`),
  ),
  ...(dish.aim?.kind !== 'herd' && (counts.herd.get('more') ?? 0) !== (counts.herd.get('less') ?? 0) ? ['herd:'] : []),
];

export interface FoodAdvice {
  options: FoodOption[];
  /** Most gained for each thing gathered. */
  value?: FoodOption;
  /** Highest chance with things that can be made. */
  top?: FoodOption;
  /** The most a meal can reach here: meals do not change how often each rarity comes up. */
  mealCap: number;
}

interface BaitMix {
  mix: [string, number][];
  value: number;
}
/** What to add to a Poké Snack or, when fishing, put on a rod or in a Poké Bait. */
export function getBaitMixes(data: SpawnFoodData, target: SpawnTarget, place: Place, luck = 0): { plain: number; single: BaitMix; easy: BaitMix; best: BaitMix } {
  const { types, eggs, evs } = target.info;
  const fishing = place.position === 'fishing';
  const list = candidatesAt(data, place, target.forms, !fishing);
  const details = list.map((c) => c.detail);
  const useful = data.baits
    .filter(([, b]) => b.type?.some(([x]) => (types as string[]).includes(x)) || b.egg?.some(([x]) => eggs.includes(x)) || b.ev?.some(([x]) => evs.includes(x)) || b.rarity)
    .map(([id]) => id);
  // Of the weaker rarity items only the cheapest is worth showing.
  const weak = useful.filter((id) => data.baits.find(([b]) => b === id)![1].rarity && !isRareBait(data, id));
  const pool = useful.filter((id) => !weak.includes(id) || id === (weak.includes('minecraft:golden_carrot') ? 'minecraft:golden_carrot' : weak[0]));
  const evaluate = (mix: [string, number][]) => {
    const { factors, tier } = baitFactors(data, details, mix);
    return chance(list, fishing ? getRodBuckets(data, luck, tier) : flatten(data.buckets.snack, tier, false), (_, i) => factors[i]);
  };
  const all = mixes(pool, SLOTS);
  const common = all.filter((mix) => !mix.some(([id]) => isRareBait(data, id)));
  return {
    plain: evaluate([]),
    single: bestMix(common.filter((mix) => sizeOf(mix) < 2), evaluate),
    easy: bestMix(common, evaluate),
    best: bestMix(all, evaluate),
  };
}
const isRareBait = (data: SpawnFoodData, id: string) => (data.baits.find(([b]) => b === id)?.[1].rarity ?? 0) >= RARE_BAIT;
/** Best mix; a simpler one wins unless more really helps. */
function bestMix(list: [string, number][][], value: (mix: [string, number][]) => number): BaitMix {
  let best: BaitMix | undefined;
  for (const mix of [...list].sort((a, b) => sizeOf(a) - sizeOf(b))) {
    const v = value(mix);
    if (!best || v > best.value * 1.002) best = { mix, value: v };
  }
  return best!;
}

/** What helps at a spot, best first. */
export function getFoodAdvice(data: SpawnFoodData, target: SpawnTarget, spot: Spot): FoodAdvice {
  const { place } = spot;
  const { types, eggs, evs } = target.info;
  const fishing = place.position === 'fishing';
  const options: FoodOption[] = [];
  const add = (way: FoodOption['way'], dishes: Dish[], value: number, plain?: number) =>
    options.push({
      key: `${way}|${dishes.map((d) => `${d.item}+${d.seasonings.map(([id, n]) => `${id}*${n}`).join()}`).join('|')}`,
      way,
      dishes,
      chance: value,
      plain,
      cost: dishes.reduce((sum, d) => sum + dishCost(data, d), 0),
      rare: dishes.some((d) => d.seasonings.some(([id]) => isRareBait(data, id))),
    });

  let mealCap = 0;
  if (!fishing) {
    const list = candidatesAt(data, place, target.forms, false);
    const details = list.map((c) => c.detail);
    const total = Object.values(data.buckets.world).reduce((a, b) => a + b, 0);
    for (const b of new Set(list.filter((c) => c.hit).map((c) => c.bucket)))
      mealCap += ((data.buckets.world[b] ?? 0) / total) * Math.max(...list.filter((c) => c.bucket === b).map((c) => c.hit));
    const helps = (gives: MealSeasoning) =>
      gives.type?.some((x) => (types as string[]).includes(x)) || gives.egg?.some((x) => eggMatches(eggs, x)) || gives.ev?.some((x) => evs.includes(x)) || Boolean(gives.herd);
    // Two sauces of the same kind do the same thing, so one is enough.
    const seen = new Set<string>();
    const useful = data.seasonings.flatMap(([id, gives]) => {
      const key = JSON.stringify(gives);
      if (!helps(gives) || seen.has(key)) return [];
      seen.add(key);
      return [id];
    });
    const fillings = mixes(useful, SLOTS);
    const mains: Dish[] = [
      ...types.map((x) => ({ item: data.meals.type[x], aim: { kind: 'type' as const, target: x as string }, seasonings: [] })),
      ...Object.keys(data.meals.egg).filter((x) => eggMatches(eggs, x)).map((x) => ({ item: data.meals.egg[x], aim: { kind: 'egg' as const, target: x }, seasonings: [] })),
      ...evs.map((x) => ({ item: data.meals.ev[x], aim: { kind: 'ev' as const, target: x }, seasonings: [] })),
      ...(['more', 'less'] as const).map((x) => ({ item: data.meals.herd[x], aim: { kind: 'herd' as const, target: x }, seasonings: [] })),
    ];
    const effects = new Map(fillings.map((mix) => [mix, countEffects(data, mix)]));
    const dishEffects = mains.map((main) => fillings.map((mix) => mealEffects(data, details, { ...main, seasonings: mix })));
    const evaluate = (m: number, f: number, before?: MealEffect[]) => {
      const all = before ? together(before, dishEffects[m][f]) : dishEffects[m][f];
      return chance(list, data.buckets.world, (_, i) => weightOf(all[i]));
    };

    const singles = mains.map((main, m) => {
      const plain = evaluate(m, 0);
      const best = bestMix(fillings, (mix) => evaluate(m, fillings.indexOf(mix)));
      if (plain > spot.chance * WORTH_ADDING) add('meal', [main], plain);
      if (best.mix.length && best.value > Math.max(plain, spot.chance) * WORTH_ADDING) add('meal', [{ ...main, seasonings: best.mix }], best.value, plain);
      return { m, ...best };
    });

    // Meals eaten together: start from the best one and add what still helps.
    const start = [...singles].sort((a, b) => b.value - a.value)[0];
    if (start.value > spot.chance * WORTH_ADDING) {
      const chosen: Dish[] = [{ ...mains[start.m], seasonings: start.mix }];
      const used = new Set(effectKeys(chosen[0], effects.get(start.mix)!));
      let eaten = dishEffects[start.m][fillings.indexOf(start.mix)];
      let value = start.value;
      while (chosen.length < data.rules.maxMeals) {
        let next: { dish: Dish; f: number; m: number; value: number } | undefined;
        mains.forEach((main, m) => {
          fillings.forEach((mix, f) => {
            if (effectKeys(main, effects.get(mix)!).some((k) => used.has(k))) return; // it would replace an earlier effect
            const v = evaluate(m, f, eaten);
            const simpler = next && sizeOf(mix) > sizeOf(next.dish.seasonings);
            if (!next || v > next.value * (simpler ? 1.002 : 1)) next = { dish: { ...main, seasonings: mix }, f, m, value: v };
          });
        });
        if (!next || next.value < value * WORTH_ADDING) break;
        const { dish, f, m } = next;
        chosen.push(dish);
        for (const k of effectKeys(dish, effects.get(dish.seasonings)!)) used.add(k);
        eaten = together(eaten, dishEffects[m][f]);
        value = next.value;
      }
      if (chosen.length > 1) add('meal', chosen, value);
    }
  }

  // Poké Snack on the ground, Poké Bait on the rod.
  const way = fishing ? 'bait' : 'snack';
  const { plain, easy, best } = getBaitMixes(data, target, place);
  const dish = (seasonings: [string, number][]): Dish => ({ item: fishing ? data.bait : data.snack, seasonings });
  if (plain > spot.chance * WORTH_ADDING) add(way, [dish([])], plain);
  if (easy.mix.length && easy.value > Math.max(plain, spot.chance) * WORTH_ADDING) add(way, [dish(easy.mix)], easy.value, plain);
  if (best.mix.some(([id]) => isRareBait(data, id)) && best.value > Math.max(easy.value, spot.chance) * WORTH_ADDING) add(way, [dish(best.mix)], best.value, plain);

  options.sort((a, b) => b.chance - a.chance || a.cost - b.cost);
  const gain = (o: FoodOption) => (o.chance - spot.chance) / o.cost;
  const value = options.filter((o) => !o.rare).sort((a, b) => gain(b) - gain(a))[0];
  return { options, value, top: options.find((o) => !o.rare), mealCap };
}
