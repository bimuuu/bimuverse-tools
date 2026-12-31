import type { FishingBait, FishingData, FishingSelection, FishingView, SpawnFoodData } from '../types';
import { CAVES, candidatesAt, getBaitMixes, getRodBuckets, getSpots, placesFor, type Place, type Rod, type SpawnTarget, type Spot } from './spawnFood';

export const LEVELS = [0, 1, 2, 3];
export const getRod = (s: FishingSelection): Rod => ({ lure: s.lure ?? 0, luck: s.luck ?? 0 });

// ---- Time --------------------------------------------------------------------------------------

const TICKS = 20;
const middle = ([a, b]: [number, number]) => (a + b) / 2;

/** Seconds from casting to a bite, on average. Lure makes the wait run faster; `faster` is the part a bait takes off. */
export const getBiteSeconds = (data: FishingData, lure: number, faster = 0): number =>
  ((middle(data.wait) * (1 - Math.min(1, faster))) / (1 + lure) + middle(data.approach)) / TICKS;
/** Seconds of waiting for one Pokémon, on average. */
export const getCatchSeconds = (data: FishingData, chance: number, lure: number, faster = 0): number => getBiteSeconds(data, lure, faster) / (data.pokemon * chance);

const getFaster = (data: FishingData, mix: [string, number][]): number =>
  mix.reduce((sum, [id, n]) => sum + n * (data.baits.find((b) => b.id === id)?.effects.find(([kind]) => kind === 'bite')?.[2] ?? 0), 0);

// ---- Places ------------------------------------------------------------------------------------

export const WATERS = ['river', 'ocean', 'coast', 'swamp', 'jungle', 'forest', 'plains', 'dry', 'cold', 'mushroom', 'cave', 'structure'] as const;
export type Water = (typeof WATERS)[number];

/** The first match counts. */
const BIOMES: [Water, RegExp][] = [
  ['river', /river/],
  ['ocean', /ocean/],
  ['coast', /beach|shore/],
  ['swamp', /swamp/],
  ['jungle', /jungle/],
  ['mushroom', /mushroom/],
  ['cold', /snowy|frozen|ice|taiga|grove$|peaks|windswept_(hills|gravelly_hills|forest)/],
  ['dry', /savanna|desert|badlands/],
  ['plains', /plains|meadow/],
  ['forest', /./],
];
/** Cherry groves are woods, not mountains. */
const getWater = (id: string): Water => (id.endsWith('cherry_grove') ? 'forest' : BIOMES.find(([, pattern]) => pattern.test(id))![0]);

export interface FishPlace {
  /** Id of its first biome, or of its structure. */
  key: string;
  water: Water;
  /** Biomes where the same Pokémon bite; indexes in `biomes`. */
  biomes: number[];
  place: Place;
  /** Pokémon that bite, with any rod. */
  kinds: number;
  /** The night is different. */
  night: boolean;
}

export interface Fish {
  form: number;
  dex: number;
  label?: string;
  chance: number;
}

const atTime = (place: Place, night: boolean): Place => ({ ...place, time: night ? 'night' : 'day', tick: night ? 18000 : 9000 });

/** What bites there, best first. The rest up to 1 is a rarity with nothing to offer: the line stays empty. */
export function getFish(data: SpawnFoodData, spot: Place, rod: Rod, night = false): Fish[] {
  const list = candidatesAt(data, atTime({ ...spot, lure: rod.lure }, night), new Set(), false);
  const buckets = getRodBuckets(data, rod.luck);
  const total = Object.values(buckets).reduce((a, b) => a + b, 0);
  const weights: Record<string, number> = {};
  for (const c of list) weights[c.bucket] = (weights[c.bucket] ?? 0) + c.weight;
  const found = new Map<string, Fish>();
  for (const { detail, bucket, weight } of list) {
    if (!weight) continue;
    const share = (buckets[bucket] / total) * (weight / weights[bucket]);
    // Of a herd only the first one bites.
    const members = typeof detail[7] === 'number' ? [[detail[7], 1]] : detail[7].map((m) => [m[0], m[3]]);
    for (const [form, part] of members) {
      const { dex, label } = data.forms[form];
      const key = `${dex}|${label ?? ''}`;
      const known = found.get(key);
      if (known) known.chance += share * part;
      else found.set(key, { form, dex, label, chance: share * part });
    }
  }
  return [...found.values()].filter((f) => f.chance > 0).sort((a, b) => b.chance - a.chance);
}

/** Part of the bites that differs between two waters. */
function compare(a: Fish[], b: Fish[]): number {
  const left = new Map(b.map((f) => [f.form, f.chance]));
  let sum = 0;
  for (const { form, chance } of a) {
    sum += Math.abs(chance - (left.get(form) ?? 0));
    left.delete(form);
  }
  return [...left.values()].reduce((x, y) => x + y, sum) / 2;
}
/** Closer than this is the same water to a player. */
const SAME = 0.03;
const known = new WeakMap<SpawnFoodData, FishPlace[]>();

/** Every water worth telling apart. */
export function getFishPlaces(data: SpawnFoodData): FishPlace[] {
  const done = known.get(data);
  if (done) return done;
  const natural = data.refs.findIndex((r) => r.id === '#cobblemon:natural');
  const open: Omit<Place, 'biome'> = { position: 'fishing', time: 'day', tick: 9000, weather: 'clear', sky: 15, see: true, y: 62, x: 100, moon: 2, slime: false, lure: 0, fluid: 'water', base: natural };
  const under = { ...open, sky: 0, see: false, y: 30 };
  const list: FishPlace[] = [];
  const bites = new Map<FishPlace, Fish[][]>();
  const add = (key: string, water: Water, place: Place) => {
    const rods = LEVELS.map((lure) => getFish(data, place, { lure, luck: 0 }));
    if (!rods[0].length) return;
    const nights = LEVELS.map((lure) => getFish(data, place, { lure, luck: 0 }, true));
    const all = [...rods, ...nights];
    const same = list.find((p) => p.water === water && p.place.structure === place.structure && bites.get(p)!.every((fish, i) => compare(fish, all[i]) < SAME));
    if (same) return void same.biomes.push(place.biome);
    const spot = { key, water, biomes: [place.biome], place, kinds: new Set(all.flat().map((f) => f.dex)).size, night: rods.some((r, i) => compare(r, nights[i]) >= SAME) };
    list.push(spot);
    bites.set(spot, all);
  };
  const biomes = data.biomes.map(({ id, dim }, biome) => ({ id, dim, biome })).sort((x, y) => x.id.length - y.id.length);
  // Short names first: "River" stands for a group rather than "Frozen River".
  biomes.forEach(({ id, dim, biome }) => {
    if (dim !== 'overworld') return;
    if (!CAVES.has(id)) add(id, getWater(id), { biome, ...open });
    add(`${id}.cave`, 'cave', { biome, ...under });
  });
  // Structures with Pokémon of their own, in the biome where most of them bite. Villages hardly change anything.
  const structures = new Map<number, Place[]>();
  for (const detail of data.details) {
    const asked = data.conditions[detail[4]].structure;
    if (detail[2] !== 'fishing' || !asked) continue;
    for (const place of placesFor(data, detail))
      if (place.structure !== undefined && !/village/.test(data.refs[place.structure].id)) structures.set(place.structure, [...(structures.get(place.structure) ?? []), place]);
  }
  for (const [structure, places] of structures) {
    const count = (p: Place) => candidatesAt(data, p, new Set(), false).filter((c) => data.conditions[c.detail[4]].structure).length;
    const best = places.map((p) => ({ ...p, lure: 0, weather: 'clear' as const })).reduce((a, b) => (count(b) > count(a) ? b : a));
    add(data.refs[structure].id, 'structure', best);
  }
  // The group of most biomes comes first.
  list.sort((a, b) => b.biomes.length - a.biomes.length);
  known.set(data, list);
  return list;
}

export const DEFAULT_WATER: Water = 'river';

// ---- One Pokémon -------------------------------------------------------------------------------

export interface FishSpot extends Spot {
  /** Biomes with the same chance; indexes in `biomes`. */
  biomes: number[];
}

/** Where a rod catches it best; biomes that make no difference are one spot. */
export function getFishSpots(data: SpawnFoodData, target: SpawnTarget, rod: Rod): FishSpot[] {
  const groups = new Map<string, FishSpot>();
  const all = getSpots(data, target, true, rod);
  // Hardly any water of a cave biome is under the open sky.
  const usual = all.filter(({ place }) => !place.sky || !CAVES.has(data.biomes[place.biome].id));
  for (const spot of usual.length ? usual : all) {
    const { biome: _, ...rest } = spot.place;
    const id = JSON.stringify([rest, spot.anyTime, spot.moon, Math.round(spot.chance * 2000)]);
    const same = groups.get(id);
    if (same) same.biomes.push(spot.place.biome);
    else groups.set(id, { ...spot, biomes: [spot.place.biome] });
  }
  return [...groups.values()];
}

/** The same spot with other enchantments. */
export function getChanceWith(data: SpawnFoodData, target: SpawnTarget, place: Place, rod: Rod): number {
  const buckets = getRodBuckets(data, rod.luck);
  const total = Object.values(buckets).reduce((a, b) => a + b, 0);
  const all: Record<string, number> = {};
  const hits: Record<string, number> = {};
  for (const c of candidatesAt(data, { ...place, lure: rod.lure }, target.forms, false)) {
    all[c.bucket] = (all[c.bucket] ?? 0) + c.weight;
    hits[c.bucket] = (hits[c.bucket] ?? 0) + c.weight * c.hit;
  }
  return Object.keys(hits).reduce((sum, b) => sum + (all[b] ? (buckets[b] / total) * (hits[b] / all[b]) : 0), 0);
}

export interface BaitPick {
  kind: 'easy' | 'best' | 'rare';
  /** One of a single item goes straight on the rod; anything else into a Poké Bait. */
  mix: [id: string, count: number][];
  chance: number;
  seconds: number;
}
/** A harder bait has to be this much better. */
const WORTH_IT = 1.05;

export function getBaitPicks(data: SpawnFoodData, fishing: FishingData, target: SpawnTarget, place: Place, luck: number): BaitPick[] {
  const { plain, single, easy, best } = getBaitMixes(data, target, place, luck);
  const picks: BaitPick[] = [];
  let last = plain;
  for (const [kind, { mix, value }] of [['easy', single], ['best', easy], ['rare', best]] as const) {
    if (!mix.length || value <= last * WORTH_IT) continue;
    picks.push({ kind, mix, chance: value, seconds: getCatchSeconds(fishing, value, place.lure, getFaster(fishing, mix)) });
    last = value;
  }
  return picks;
}

// ---- Baits -------------------------------------------------------------------------------------

export const BAIT_GROUPS = ['rarity', 'bite', 'shiny', 'type', 'egg', 'ev', 'iv', 'nature', 'other'] as const;
export type BaitGroup = (typeof BAIT_GROUPS)[number];
type Effect = FishingBait['effects'][number];
const groupOf = ([kind]: Effect): BaitGroup => ((BAIT_GROUPS as readonly string[]).includes(kind) ? (kind as BaitGroup) : 'other');

/** Baits of a group with what they do there, strongest first. */
export function getBaits(data: FishingData, group: BaitGroup): { bait: FishingBait; effects: Effect[]; others: Effect[] }[] {
  return data.baits
    .map((bait) => ({ bait, effects: bait.effects.filter((e) => groupOf(e) === group), others: bait.effects.filter((e) => groupOf(e) !== group) }))
    .filter(({ effects }) => effects.length)
    .sort((a, b) => (a.effects[0][3] ?? '').localeCompare(b.effects[0][3] ?? '') || b.effects[0][1] - a.effects[0][1] || b.effects[0][2] - a.effects[0][2]);
}

// ---- Address -----------------------------------------------------------------------------------

const VIEWS: FishingView[] = ['pokemon', 'bait'];
const levelIn = (text: string | null) => (LEVELS.includes(Number(text)) ? Number(text) || undefined : undefined);

export function readFishing(params: URLSearchParams): FishingSelection {
  if (params.get('tab') !== 'fishing') return {};
  const text = (name: string) => params.get(name) || undefined;
  return {
    view: VIEWS.find((v) => v === params.get('view')) ?? (params.has('pokemon') ? 'pokemon' : undefined),
    water: text('water'),
    place: text('place'),
    night: params.has('night') || undefined,
    dexId: Number(params.get('pokemon')) || undefined,
    form: text('form'),
    spot: text('spot'),
    lure: levelIn(params.get('lure')),
    luck: levelIn(params.get('luck')),
    bait: text('bait'),
  };
}

export function writeFishing(params: URLSearchParams, s: FishingSelection): void {
  const set = (name: string, value: string | number | undefined) => value && params.set(name, String(value));
  set('view', s.view);
  if (s.view === 'bait') return void set('bait', s.bait);
  set('lure', s.lure);
  set('luck', s.luck);
  if (s.view === 'pokemon') {
    set('pokemon', s.dexId);
    set('form', s.form);
    set('spot', s.spot);
  } else {
    set('water', s.water);
    set('place', s.place);
    if (s.night) params.set('night', '1');
  }
}
