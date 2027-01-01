import type { EvolutionData, EvolutionStep, SpawnFoodData } from '../types';
import { getSpots, getTargets, type SpawnTarget, type SpawnTime, type Spot } from './spawnFood';

/** One Pokémon the player wants. */
export interface HuntWish {
  dexId: number;
  /** Variant label, e.g. "Alola". */
  form?: string;
}
export interface HuntSelection {
  list: HuntWish[];
  /** Keys of those already caught. */
  got: string[];
  /** Ids of biomes that are not near the player. */
  skip: string[];
  /** The list came from someone's link, so it does not replace the saved one. */
  shared?: boolean;
}

export const HUNT_SIZE = 12;
/** A place counts for a Pokémon when it is at least this good compared with its best one. */
export const GOOD_ENOUGH = 0.5;
/** How much better a place has to be to make up for a structure, rain and the like, or for a rod. */
const SPECIAL_EFFORT = 5;
/** Nothing in the game shows where slime chunks are. */
const SLIME_EFFORT = 60;
const ROD_EFFORT = 2;
/** How much easier an earlier stage has to be to be worth evolving. */
const WORTH_EVOLVING = 1.5;
const REGIONAL = /alola|galar|hisui|paldea/i;
/** Small or far away: another biome that is about as good comes first. */
const HARD_TO_FIND = new Set(
  ['mushroom_fields', 'ice_spikes', 'frozen_river', 'eroded_badlands', 'sunflower_plains', 'bamboo_jungle', 'deep_dark', 'sulfur_caves', 'pale_garden', 'cherry_grove', 'windswept_gravelly_hills', 'windswept_savanna', 'old_growth_birch_forest'].map(
    (id) => `minecraft:${id}`,
  ),
);

export const wishKey = ({ dexId, form }: HuntWish) => (form ? `${dexId}.${form}` : String(dexId));

export interface HuntSpot extends Spot {
  fishing: boolean;
  /** The chance less the effort it takes, to compare places. */
  worth: number;
}
/** What to catch for a wish: the Pokémon itself or an earlier stage. */
export interface Prey {
  wish: HuntWish;
  dexId: number;
  form?: string;
  /** As the Food page knows it. */
  target: SpawnTarget;
  /** From the one to catch to the one wanted. */
  steps: EvolutionStep[];
  /** One per biome, by its index. */
  spots: Map<number, HuntSpot>;
}
export interface Stop {
  biome: number;
  prey: { prey: Prey; spot: HuntSpot }[];
  /** Biomes that do the same job, so either will do. */
  instead: number[];
}
export interface HuntPlan {
  stops: Stop[];
  /** Not in the wild. */
  elsewhere: HuntWish[];
  /** Only in biomes that were left out. */
  left: Prey[];
}

interface Wild {
  target: SpawnTarget;
  /** The best spot of each biome. */
  spots: Map<number, HuntSpot>;
}
const found = new WeakMap<SpawnFoodData, Map<string, Wild | null>>();

/** Null when it does not appear in the wild in that form. */
function getWild(data: SpawnFoodData, dexId: number, form?: string): Wild | null {
  let cache = found.get(data);
  if (!cache) found.set(data, (cache = new Map()));
  const key = wishKey({ dexId, form });
  const known = cache.get(key);
  if (known !== undefined) return known;
  const index = data.forms.findIndex((f) => f.dex === dexId && f.label === form);
  const target = getTargets(data, dexId).find((x) => x.forms.has(index));
  const spots = new Map<number, HuntSpot>();
  if (target)
    for (const fishing of [false, true])
      for (const spot of getSpots(data, target, fishing)) {
        const worth = spot.chance / (spot.place.slime ? SLIME_EFFORT : spot.special ? SPECIAL_EFFORT : 1) / (fishing ? ROD_EFFORT : 1);
        if (worth > (spots.get(spot.place.biome)?.worth ?? 0)) spots.set(spot.place.biome, { ...spot, fishing, worth });
      }
  const wild = target && spots.size ? { target, spots } : null;
  cache.set(key, wild);
  return wild;
}

const pause = () => new Promise((resolve) => setTimeout(resolve));

/** The easiest way to a wish: the Pokémon itself unless an earlier stage is clearly easier to find. Lets the page breathe between stages. */
export async function getPrey(data: SpawnFoodData, evolution: EvolutionData, wish: HuntWish): Promise<Prey | null> {
  const known = (form?: string) =>
    data.forms.some((f) => f.dex === wish.dexId && f.label === form) || evolution.steps.some((s) => s.to[0] === wish.dexId && s.to[1] === form);
  // Forms that are chosen after the catch, such as Mega or Rotom's.
  const form = wish.form && !known(wish.form) && !REGIONAL.test(wish.form) ? undefined : wish.form;
  // The Pokémon itself, then its earlier stages.
  const stages: { dexId: number; form?: string; steps: EvolutionStep[] }[] = [{ dexId: wish.dexId, form, steps: [] }];
  for (const stage of stages)
    for (const step of evolution.steps)
      if (step.to[0] === stage.dexId && step.to[1] === stage.form && !stages.some((x) => x.dexId === step.from[0] && x.form === step.from[1]))
        stages.push({ dexId: step.from[0], form: step.from[1], steps: [step, ...stage.steps] });

  let best: Prey | null = null;
  let score = 0;
  for (const stage of stages) {
    await pause();
    const wild = getWild(data, stage.dexId, stage.form);
    const worth = wild ? Math.max(...[...wild.spots.values()].map((s) => s.worth)) : 0;
    if (!wild || worth <= score * WORTH_EVOLVING) continue;
    best = { wish, ...stage, ...wild };
    score = worth;
  }
  return best;
}

/** Regional forms of a Pokémon to choose from, the normal one first as undefined. */
export function getRegionalForms(data: SpawnFoodData, evolution: EvolutionData, dexId: number): (string | undefined)[] {
  const labels = [...getTargets(data, dexId).map((x) => x.label), ...evolution.steps.filter((s) => s.to[0] === dexId).map((s) => s.to[1])];
  return [undefined, ...new Set(labels.filter((label) => label && REGIONAL.test(label) && !/bias/i.test(label)))];
}

/** Fewest biomes that have every Pokémon at a good chance; of equal ones, those with the best chances. */
export function getPlan(data: SpawnFoodData, prey: (Prey | null)[], wishes: HuntWish[], skip: string[]): HuntPlan {
  const left: Prey[] = [];
  const open: { prey: Prey; good: Map<number, HuntSpot>; top: number }[] = [];
  for (const p of prey) {
    if (!p) continue;
    const near = [...p.spots].filter(([biome]) => !skip.includes(data.biomes[biome].id));
    const top = Math.max(0, ...near.map(([, s]) => s.worth));
    if (!top) left.push(p);
    else open.push({ prey: p, good: new Map(near.filter(([, s]) => s.worth >= top * GOOD_ENOUGH)), top });
  }

  // How far below its best each Pokémon is in a biome; undefined where it is not worth a visit.
  const loss = (i: number, biome: number) => {
    const spot = open[i].good.get(biome);
    return spot && Math.log(open[i].top / spot.worth);
  };
  const masks = new Map<number, number>();
  open.forEach(({ good }, i) => good.forEach((_, biome) => masks.set(biome, (masks.get(biome) ?? 0) | (1 << i))));
  const biomes = [...masks.keys()];
  const all = (1 << open.length) - 1;
  // Best way to have each set of Pokémon: the first one missing decides which biomes to try next.
  type Way = { stops: number[]; cost: number };
  const memo = new Map<number, Way>([[all, { stops: [], cost: 0 }]]);
  const solve = (have: number): Way => {
    const known = memo.get(have);
    if (known) return known;
    let first = 0;
    while (have & (1 << first)) first++;
    let best: Way = { stops: [], cost: Infinity };
    for (const biome of biomes) {
      const mask = masks.get(biome)!;
      if (!(mask & (1 << first))) continue;
      const { id, dim } = data.biomes[biome];
      let cost = 100 + (HARD_TO_FIND.has(id) || dim !== 'overworld' ? 0.4 : 0); // a stop always weighs more than a better chance
      for (let i = 0; i < open.length; i++) if (mask & (1 << i) && !(have & (1 << i))) cost += loss(i, biome)!;
      const rest = solve(have | mask);
      if (cost + rest.cost < best.cost - 1e-9) best = { stops: [biome, ...rest.stops], cost: cost + rest.cost };
    }
    memo.set(have, best);
    return best;
  };

  const chosen = solve(0).stops;
  const stops: Stop[] = chosen.map((biome) => ({ biome, prey: [], instead: [] }));
  for (const { prey: p, good } of open) {
    const options = stops.filter((s) => good.has(s.biome)).sort((a, b) => good.get(b.biome)!.worth - good.get(a.biome)!.worth);
    options[0].prey.push({ prey: p, spot: good.get(options[0].biome)! });
  }
  for (const stop of stops) {
    const needed = stop.prey.map(({ prey: p }) => open.find((o) => o.prey === p)!);
    stop.instead = biomes
      .filter((b) => !chosen.includes(b) && needed.every((o) => o.good.has(b)))
      .sort((a, b) => needed.reduce((sum, o) => sum + Math.log(o.good.get(b)!.worth / o.good.get(a)!.worth), 0));
    stop.prey.sort((a, b) => b.spot.chance - a.spot.chance);
  }
  return {
    stops: stops.filter((s) => s.prey.length).sort((a, b) => b.prey.length - a.prey.length),
    elsewhere: wishes.filter((_, i) => !prey[i]),
    left,
  };
}

const TIME_ORDER: (SpawnTime | 'any')[] = ['any', 'day', 'dusk', 'night', 'dawn'];
/** The Pokémon of a stop by the time to look for them, in the order of a day. */
export const byTime = ({ prey }: Stop): [SpawnTime | 'any', Stop['prey']][] =>
  TIME_ORDER.map((time): [SpawnTime | 'any', Stop['prey']] => [time, prey.filter(({ spot }) => (spot.anyTime ? 'any' : spot.place.time) === time)]).filter(([, list]) => list.length);

// ---- Address and storage -----------------------------------------------------------------------

const STORAGE_KEY = 'bimuverse-hunt';
const NAMESPACE = 'minecraft:';
const EMPTY: HuntSelection = { list: [], got: [], skip: [] };

/** A list of only what still matters, no longer than fits. */
const tidy = ({ list, got, skip, shared }: HuntSelection): HuntSelection => {
  const keys = new Set<string>();
  const kept = list.filter((w) => w.dexId > 0 && w.dexId <= 1025 && !keys.has(wishKey(w)) && keys.add(wishKey(w))).slice(0, HUNT_SIZE);
  return { list: kept, got: got.filter((key) => kept.some((w) => wishKey(w) === key)), skip, shared };
};

export function writeHunt(params: URLSearchParams, { list, got, skip }: HuntSelection): void {
  if (list.length) params.set('list', list.map(wishKey).join('_'));
  if (got.length) params.set('got', got.join('_'));
  if (skip.length) params.set('skip', skip.map((id) => id.replace(NAMESPACE, '')).join('.'));
}

export function parseHunt(params: URLSearchParams): HuntSelection {
  const parts = (name: string, by: string) => (params.get(name) ?? '').split(by).filter(Boolean);
  return tidy({
    list: parts('list', '_').map((part) => {
      const [dexId, form] = part.split('.');
      return { dexId: Math.round(Number(dexId)) || 0, form: form || undefined };
    }),
    got: parts('got', '_'),
    skip: parts('skip', '.').map((id) => NAMESPACE + id),
  });
}

export function loadHunt(): HuntSelection {
  try {
    return parseHunt(new URLSearchParams(localStorage.getItem(STORAGE_KEY) ?? ''));
  } catch {
    return EMPTY;
  }
}

export function saveHunt(selection: HuntSelection): void {
  try {
    const params = new URLSearchParams();
    writeHunt(params, selection);
    localStorage.setItem(STORAGE_KEY, params.toString());
  } catch {
    // Storage is blocked or full: the link still holds the list.
  }
}

/** Takes over the list from another tab. */
export function syncHunt(current: HuntSelection): HuntSelection {
  const saved = loadHunt();
  const text = (hunt: HuntSelection) => {
    const params = new URLSearchParams();
    writeHunt(params, hunt);
    return params.toString();
  };
  return current.shared || text(saved) === text(current) ? current : saved;
}

/** Both lists in one, the first before the second. */
export const joinHunts = (a: HuntSelection, b: HuntSelection): HuntSelection =>
  tidy({ list: [...a.list, ...b.list], got: [...new Set([...a.got, ...b.got])], skip: a.list.length ? a.skip : b.skip });

/** The list of a link, or the saved one. */
export function readHunt(params: URLSearchParams): HuntSelection {
  const saved = loadHunt();
  if (params.get('tab') !== 'hunt') return saved;
  const linked = parseHunt(params);
  if (!linked.list.length) return saved;
  const keys = ({ list }: HuntSelection) => list.map(wishKey).sort().join();
  if (keys(linked) === keys(saved)) return saved; // the ticks of an old link are out of date
  return { ...linked, shared: saved.list.length > 0 };
}

/** The player's own plan: one from a link is only looked at. */
export const ownHunt = (selection: HuntSelection): HuntSelection => (selection.shared ? loadHunt() : selection);

/** Puts a Pokémon at the end of the list, or takes it out. */
export function toggleWish(selection: HuntSelection, wish: HuntWish): HuntSelection {
  const key = wishKey(wish);
  const list = selection.list.filter((w) => wishKey(w) !== key);
  return tidy({ ...selection, list: list.length < selection.list.length ? list : [...list, wish] });
}

/** Puts Pokémon in front of the list. When it gets too long, the caught ones go first. */
export function addWishes(selection: HuntSelection, wishes: HuntWish[]): HuntSelection {
  const { list, got } = selection;
  const rest = [...list].sort((a, b) => Number(got.includes(wishKey(a))) - Number(got.includes(wishKey(b))));
  return tidy({ ...selection, list: [...wishes, ...(list.length + wishes.length > HUNT_SIZE ? rest : list)] });
}
