import type { BaseStats, SpawnFoodData, TrainingData, TrainingSelection } from '../types';
import { STATS } from './breeding';
import { getWild, type WildPlace } from './spawnFood';

type Stat = keyof BaseStats;

export const DEFAULT_STAT: Stat = 'spe';
export const DEFAULT_FROM = 20;
export const DEFAULT_TO = 50;
export const EV_KINDS = ['mochi', 'vitamin', 'feather'] as const;

export const getStat = ({ stat, plan }: TrainingSelection): Stat => stat ?? (plan ? STATS.reduce((a, b) => ((plan[b] ?? 0) > (plan[a] ?? 0) ? b : a)) : DEFAULT_STAT);
/** EVs still to gain. A stat that the plan leaves out counts as any other. */
export const getAmount = (s: TrainingSelection, max: number): number => s.amount ?? s.plan?.[getStat(s)] ?? max;
/** EVs a species gives in one stat. */
export const getYield = (data: TrainingData, dex: number, stat: Stat): number => data.pokemon[dex]?.[STATS.indexOf(stat) + 1] ?? 0;

/** Pokémon to beat when each gives `each` of the wanted EV; null when that never gets there. */
export const getDefeats = (amount: number, each: number, bonus: number): number | null => (each + bonus ? Math.ceil(amount / (each + bonus)) : null);

// ---- Places ------------------------------------------------------------------------------------

export interface TrainingFoe {
  dex: number;
  label?: string;
  /** Share of what appears there. */
  chance: number;
  ev: number;
}
export interface TrainingSpot {
  key: string;
  /** Biomes with the very same Pokémon; indexes in `biomes`. */
  biomes: number[];
  place: WildPlace;
  /** Good by day and by night. */
  anyTime: boolean;
  foes: TrainingFoe[];
  /** Share that gives the wanted EV. */
  share: number;
  /** Average of the wanted EV per Pokémon. */
  average: number;
}

/** A shorter list is easier to read than every biome where one in ten helps. */
const MIN_SHARE = 0.15;

/** Where ordinary spawns give the wanted EV most, best first. */
export function getTrainingSpots(data: TrainingData, spawns: SpawnFoodData, stat: Stat): TrainingSpot[] {
  const found = new Map<string, TrainingSpot>();
  spawns.biomes.forEach((_, biome) => {
    const best = new Map<string, TrainingSpot>();
    for (const position of ['grounded', 'surface'] as const)
      for (const time of ['day', 'night'] as const) {
        const place: WildPlace = { biome, position, time };
        const foes = getWild(spawns, place)
          .map(({ form, chance }): TrainingFoe => {
            const { dex, label } = spawns.forms[form];
            return { dex, label, chance, ev: getYield(data, dex, stat) };
          })
          .sort((a, b) => b.chance - a.chance);
        const share = foes.reduce((sum, f) => sum + (f.ev ? f.chance : 0), 0);
        const average = foes.reduce((sum, f) => sum + f.ev * f.chance, 0);
        if (share < MIN_SHARE) continue;
        const other = best.get(position);
        const spot: TrainingSpot = { key: '', biomes: [biome], place, foes, share, average, anyTime: false };
        if (!other) best.set(position, spot);
        else {
          const better = average > other.average ? spot : other;
          best.set(position, { ...better, anyTime: Math.min(average, other.average) > better.average * 0.9 });
        }
      }
    for (const spot of best.values()) {
      const same = JSON.stringify([spot.place.position, spot.place.time, spawns.biomes[biome].dim, spot.foes.filter((f) => f.ev && f.chance > 0.01).map((f) => [f.dex, f.label, Math.round(f.chance * 100)])]);
      const known = found.get(same);
      if (known) known.biomes.push(biome);
      else found.set(same, { ...spot, key: `${spawns.biomes[biome].id}.${spot.place.position}` });
    }
  });
  return [...found.values()].sort((a, b) => b.average - a.average);
}

// ---- Levels ------------------------------------------------------------------------------------

const cube = (n: number) => n ** 3;
const whole = Math.floor;
/** Experience a level takes in total, by growth; whole numbers as in the mod. */
const TOTALS: Record<string, (n: number) => number> = {
  erratic: (n) =>
    n < 50 ? whole((cube(n) * (100 - n)) / 50)
    : n < 68 ? whole((cube(n) * (150 - n)) / 100)
    : n < 98 ? whole(whole((cube(n) * (1911 - 10 * n)) / 3) / 500)
    : whole((cube(n) * (160 - n)) / 100),
  fast: (n) => whole((4 * cube(n)) / 5),
  medium_fast: cube,
  medium_slow: (n) => Math.max(0, whole((cube(n) * 6) / 5) - 15 * n ** 2 + 100 * n - 140),
  slow: (n) => whole((5 * cube(n)) / 4),
  fluctuating: (n) =>
    n < 15 ? whole((cube(n) * (whole((n + 1) / 3) + 24)) / 50)
    : n < 36 ? whole((cube(n) * (n + 14)) / 50)
    : whole((cube(n) * (whole(n / 2) + 32)) / 50),
};
/** What most species follow. */
const USUAL_GROWTH = 'medium_fast';

export const getGrowth = (data: TrainingData, dex: number | undefined): string => (dex && data.pokemon[dex] ? data.groups[data.pokemon[dex][0]] : USUAL_GROWTH);
export const getTotalExp = (growth: string, level: number): number => (level <= 1 ? 0 : TOTALS[growth](level));

export interface LevelPlan {
  exp: number;
  /** Fewest candies that reach it, biggest first. XL is left out: a shop asks far more for its experience. */
  candies: [id: string, count: number][];
  price: number;
  /** Everyday Pokémon of the same level to beat instead. */
  wins: number;
}

export function planLevels(data: TrainingData, growth: string, from: number, to: number): LevelPlan {
  const exp = getTotalExp(growth, to) - getTotalExp(growth, from);
  const sizes = data.candies.filter((id) => /_(xs|s|m|l)$/.test(id)).reverse();
  const candies: [string, number][] = [];
  let left = exp;
  sizes.forEach((id, i) => {
    const { amount } = data.items[id];
    const count = i === sizes.length - 1 ? Math.ceil(left / amount!) : Math.floor(left / amount!);
    left -= count * amount!;
    if (count > 0) candies.push([id, count]);
  });
  let wins = 0;
  let own = getTotalExp(growth, from);
  for (let level = from; level < to; ) {
    own += Math.round(((data.exp.usual * level) / 5 + 1) * data.exp.multiplier);
    wins++;
    while (level < to && own >= getTotalExp(growth, level + 1)) level++;
  }
  return { exp, candies, price: candies.reduce((sum, [id, n]) => sum + n * data.items[id].price!, 0), wins };
}

// ---- Address -----------------------------------------------------------------------------------

const numberIn = (text: string | null, min: number, max: number): number | undefined => {
  const n = Number(text);
  return text && Number.isInteger(n) && n >= min && n <= max ? n : undefined;
};

export function readTraining(params: URLSearchParams): TrainingSelection {
  if (params.get('tab') !== 'training') return {};
  const stat = STATS.find((s) => s === params.get('stat'));
  const values = params.get('evs')?.split('.').map((n) => numberIn(n, 0, 252) ?? 0);
  const plan = values?.length === STATS.length && values.some(Boolean) ? Object.fromEntries(STATS.flatMap((s, i) => (values[i] ? [[s, values[i]]] : []))) : undefined;
  return {
    view: params.get('view') === 'level' ? 'level' : undefined,
    stat,
    amount: numberIn(params.get('ev'), 1, 252),
    plan,
    noItem: params.has('noitem') || undefined,
    dexId: numberIn(params.get('pokemon'), 1, 9999),
    from: numberIn(params.get('from'), 1, 99),
    to: numberIn(params.get('to'), 2, 100),
  };
}

export function writeTraining(params: URLSearchParams, s: TrainingSelection): void {
  if (s.view === 'level') params.set('view', 'level');
  if (s.dexId) params.set('pokemon', String(s.dexId));
  if (s.view === 'level') {
    if (s.from) params.set('from', String(s.from));
    if (s.to) params.set('to', String(s.to));
    return;
  }
  if (s.stat) params.set('stat', s.stat);
  if (s.amount) params.set('ev', String(s.amount));
  if (s.plan) params.set('evs', STATS.map((k) => s.plan![k] ?? 0).join('.'));
  if (s.noItem) params.set('noitem', '1');
}
