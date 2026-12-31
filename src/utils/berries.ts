import type { BerriesData, Berry, BerryUse } from '../types';
import { applyFilters } from './filterCounts';

export const BERRY_USES: BerryUse[] = ['heal', 'status', 'pp', 'resist', 'battle', 'ev', 'cook'];

/** Ways to get the first one. */
export const BERRY_WAYS = ['wild', 'shop', 'cross'] as const;
export type BerryWay = (typeof BERRY_WAYS)[number];
const waysOf = (berry: Berry): BerryWay[] => (isBase(berry) ? BERRY_WAYS.filter((way) => way !== 'cross' && berry[way]) : ['cross']);

export const berryPicture = (berry: Berry): string => `data:image/png;base64,${berry.img}`;
export const biomesOfBerry = (data: BerriesData, berry: Berry) => data.biomeSets[berry.biomes].map((i) => data.biomes[i]);

export function findBerry({ berries }: BerriesData, id: string | null): Berry | undefined {
  const short = id?.toLowerCase().replace(/^\w+:/, '').replace(/[^a-z]/g, '').replace(/berry$/, '');
  return short ? berries.find((b) => b.id === `cobblemon:${short}_berry`) : undefined;
}

/** By name first, then by what the berry does. */
export function searchBerries({ berries }: BerriesData, search: string): Berry[] {
  const query = search.trim().toLowerCase();
  const rank = (b: Berry): number => {
    const names = [b.name.toLowerCase(), b.th ?? ''];
    if (names.some((n) => n.startsWith(query))) return 0;
    if (names.some((n) => n.includes(query))) return 1;
    return [b.desc.toLowerCase(), b.descTh ?? ''].some((d) => d.includes(query)) ? 2 : 3;
  };
  if (query) return berries.filter((b) => rank(b) < 3).sort((a, b) => rank(a) - rank(b));
  return [...berries].sort((a, b) => BERRY_USES.indexOf(a.use) - BERRY_USES.indexOf(b.use));
}

export const filterBerries = (data: BerriesData, chosen: { use: BerryUse | ''; way: BerryWay | '' }, search: string) =>
  applyFilters(searchBerries(data, search), chosen, (berry) => ({ use: [berry.use], way: waysOf(berry) }));

/** Two berries to plant side by side, and the one they may give. */
export interface Cross {
  a: Berry;
  b: Berry;
  result: Berry;
}
/** Can be had without crossing. */
export const isBase = (berry: Berry): boolean => Boolean(berry.wild || berry.shop);

/** Every pair that gives a berry, those that are easiest to get first. */
export function crossesFor({ berries }: BerriesData, routes: Map<string, Cross[]>, id: string): Cross[] {
  const known = new Map(berries.map((b) => [b.id, b]));
  const effort = ({ a, b }: Cross) => routes.get(a.id)!.length + routes.get(b.id)!.length;
  return berries
    .flatMap((a) => (a.mixes ?? []).filter(([b, result]) => result === id && a.id < b).map(([b]) => ({ a, b: known.get(b)!, result: known.get(id)! })))
    .sort((x, y) => effort(x) - effort(y));
}

/** The fewest crossings that lead to each berry, in the order to do them. Empty for berries that can be picked or bought. */
export function planRoutes({ berries }: BerriesData): Map<string, Cross[]> {
  const known = new Map(berries.map((b) => [b.id, b]));
  const best = new Map<string, Cross[]>(berries.filter(isBase).map((b) => [b.id, []]));
  for (let changed = true; changed; ) {
    changed = false;
    for (const a of berries)
      for (const [partner, to] of a.mixes ?? []) {
        const [left, right] = [best.get(a.id), best.get(partner)];
        if (!left || !right || [...left, ...right].some((c) => c.result.id === to)) continue;
        const route = [...left, ...right.filter((c) => !left.some((l) => l.result === c.result)), { a, b: known.get(partner)!, result: known.get(to)! }];
        if (route.length < (best.get(to)?.length ?? Infinity)) {
          best.set(to, route);
          changed = true;
        }
      }
  }
  return best;
}

/** Average harvests and minutes until a pair of plants gives the new berry. */
export function crossEffort({ mix }: BerriesData, { a, b }: Cross, surprise: boolean): { harvests: number; minutes: number } {
  const each = surprise ? mix.surprise : mix.chance;
  const harvests = 1 / (1 - (1 - each) ** 2);
  return { harvests, minutes: Math.max(a.first[0], b.first[0]) + (harvests - 1) * Math.max(a.again[0], b.again[0]) };
}

/** Berries per harvest: anywhere, in the biomes it prefers, and at most with Rich Mulch. */
export function berryYield({ yield: [min, max], most }: Berry): { plain: string; preferred: string; rich: number } {
  const range = (a: number, b: number) => (a === b ? String(a) : `${a}–${b}`);
  return { plain: range(min, max), preferred: range(min, Math.min(max + 1, most)), rich: Math.min(max + 3, most) };
}
