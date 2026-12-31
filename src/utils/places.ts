import type { ItemFinderData, ItemGroup, Place, PlaceArea, PlaceKind, PlacesData, PlaceWant } from '../types';
import { matchPokemon } from './searchName';

export const PLACE_AREAS: PlaceArea[] = ['plains', 'forest', 'desert', 'snow', 'mountain', 'ocean', 'cave', 'nether', 'end'];
export const PLACE_WANTS: PlaceWant[] = ['evolution', 'ball', 'battle', 'care', 'berry', 'forms', 'legendary', 'tm', 'minecraft'];
const GROUPS_OF: Partial<Record<PlaceWant, ItemGroup[]>> = { care: ['care', 'food'] };

/** `chance` is left out for things that simply lie there. */
export interface PlaceRow {
  id: string;
  chance?: number;
  dig?: boolean;
}

/** Nobody travels for these, however sure they are. */
const PLAIN = /^cobblemon:(poke_ball|premier_ball|(azure|citrine|roseate|slate|verdant)_ball|potion|antidote|awakening|\w+_heal|remedy|exp_candy_(xs|s)|\w+_apricorn|\w+_seeds|galarica_nuts)$/;
const TREASURE = /^minecraft:(diamond|netherite|elytra|enchanted_golden_apple|totem|trident|heart_of|echo_shard|music_disc|\w+_smithing_template|golden_apple)/;
const WEIGHT: Record<ItemGroup, number> = { legendary: 4, forms: 4, evolution: 4, tm: 4, battle: 3, ball: 2.5, care: 2, other: 1.2, food: 1, berry: 1, minecraft: 0.4 };

function worth(data: PlacesData, { id, chance = 1 }: PlaceRow): number {
  const weight = PLAIN.test(id) ? 0.5 : TREASURE.test(id) ? 3.5 : Math.max(...(data.items[id].groups ?? ['minecraft']).map((g) => WEIGHT[g]));
  return weight * Math.sqrt(chance);
}

const cache = new WeakMap<PlaceKind, PlaceRow[]>();
/** Everything in one kind of a place, what stands out first. */
export function getPlaceRows(data: PlacesData, kind: PlaceKind): PlaceRow[] {
  let rows = cache.get(kind);
  if (!rows) {
    const lying = new Set(kind.inside);
    rows = [
      ...(kind.inside ?? []).map((id): PlaceRow => ({ id })),
      ...(kind.found ?? []).filter(([id]) => !lying.has(id)).map(([id, chance, dig]): PlaceRow => ({ id, chance, ...(dig && { dig: true }) })),
    ].sort((a, b) => worth(data, b) - worth(data, a) || data.items[a.id].name.localeCompare(data.items[b.id].name, 'en'));
    cache.set(kind, rows);
  }
  return rows;
}

/** A town's houses differ, so what lies in one of them is not sure to be there. */
const LYING_IN_WORLD = 0.3;
const LEAST = 0.01;

/** Biomes of a kind, those of the chosen area first. */
export function getPlaceBiomes(data: PlacesData, kind: PlaceKind, area: PlaceArea | '') {
  const biomes = (kind.biomes ?? []).map((b) => data.biomes[b]);
  return area ? [...biomes.filter((b) => b.area === area), ...biomes.filter((b) => b.area !== area)] : biomes;
}

export interface PlaceMatch {
  id: string;
  place: Place;
  /** Kind that fits the filters best. */
  index: number;
  rows: PlaceRow[];
}

const TYPE_ORDER: Place['type'][] = ['world', 'special', 'gym'];

export function findPlaces(data: PlacesData, { text, area, want }: { text: string; area: PlaceArea | ''; want: PlaceWant | '' }): PlaceMatch[] {
  const groups = want ? (GROUPS_OF[want] ?? [want]) : [];
  const found: (PlaceMatch & { rank: number; score: number })[] = [];
  for (const [id, place] of Object.entries(data.places)) {
    const rank = text ? matchPokemon({ name: place.en, th: place.th }, text) : 0;
    if (rank < 0) continue;
    const chance = (row: PlaceRow) => row.chance ?? (place.type === 'world' ? LYING_IN_WORLD : 1);
    let best: (typeof found)[number] | undefined;
    place.kinds.forEach((kind, index) => {
      if (area ? !kind.areas.includes(area) : !want && index) return;
      let rows = getPlaceRows(data, kind);
      let score: number;
      if (want) {
        rows = rows.filter((r) => chance(r) >= LEAST && data.items[r.id].groups?.some((g) => groups.includes(g))).sort((a, b) => chance(b) - chance(a));
        const mined = want === 'forms' && kind.blocks;
        if (!rows.length && !mined) return;
        score = mined ? 1 : chance(rows[0]) + Math.min(rows.length, 90) / 1000;
      } else score = -index;
      if (!best || score > best.score) best = { id, place, index, rows, rank, score };
    });
    if (best) found.push(best);
  }
  const type = (m: PlaceMatch) => TYPE_ORDER.indexOf(m.place.type);
  return found.sort((a, b) => a.rank - b.rank || (want && b.score - a.score) || type(a) - type(b));
}

/** An item someone came to a place for. */
export interface LookedFor {
  id: string;
  name?: string;
  /** Kind to open on: the one with the best chance. */
  kind?: number;
  /** For each kind of the place; empty where it is not there. */
  ways: LookedForWay[][];
}
export type LookedForWay = { type: 'chest' | 'dig'; chance: number } | { type: 'lying' } | { type: 'shop'; price: number };

export function getLookedFor(data: PlacesData, items: ItemFinderData | null, placeId: string, id: string): LookedFor {
  const { kinds } = data.places[placeId];
  const item = items?.items[id];
  let ways = kinds.map((kind) => {
    const list: LookedForWay[] = [];
    const row = getPlaceRows(data, kind).find((r) => r.id === id);
    if (row) list.push(row.chance === undefined ? { type: 'lying' } : { type: row.dig ? 'dig' : 'chest', chance: row.chance });
    const sold = kind.shop?.find(([sale]) => sale === id);
    if (sold) list.push({ type: 'shop', price: sold[1] });
    return list;
  });
  if (!ways.some((list) => list.length)) {
    // TMs count as one group on this page: only the item finder knows the chance of each.
    const row = item?.found?.find(([place, chance]) => chance && items!.places[place].id === placeId);
    const type = row && items!.places[row[0]].kind === 'dig' ? 'dig' : 'chest';
    if (row) ways = kinds.map((kind) => (id.startsWith('tm:') && !kind.tms ? [] : [{ type, chance: row[1]! }]));
  }
  const score = (list: LookedForWay[]) => Math.max(0, ...list.map((w) => ('chance' in w ? w.chance : 1)));
  const best = ways.reduce((top, list, i) => (score(list) > score(ways[top]) ? i : top), 0);
  return { id, name: item?.name ?? data.items[id]?.name, kind: score(ways[best]) ? best : undefined, ways };
}
