import type { PokemonType, RideData, RideForm, RideRange, RideStat, RideWay, Riding, SpawnEntry } from '../types';

export const RIDE_WAYS: RideWay[] = ['air', 'land', 'water'];
/** In the order of the ranges in ride.json. */
export const RIDE_STATS: RideStat[] = ['speed', 'accel', 'skill', 'jump'];

/** Every choice of ways, as it stands in the address: "air", "air-water" and so on. */
export const WAY_CHOICES = ['air', 'land', 'water', 'air-land', 'air-water', 'land-water', 'air-land-water'];
export const readWays = (choice: string): RideWay[] => (choice ? (choice.split('-') as RideWay[]) : []);
export const toggleWay = (choice: string, way: RideWay): string => {
  const ways = readWays(choice);
  return RIDE_WAYS.filter((w) => (w === way ? !ways.includes(w) : ways.includes(w))).join('-');
};

export const getRange = (riding: Riding, way: RideWay, stat: RideStat): RideRange => riding.ways[way]![RIDE_STATS.indexOf(stat) + 1] as RideRange;
export const getSpeed = (riding: Riding, way: RideWay): number => getRange(riding, way, 'speed')[0];
export const getWays = (riding: Riding): RideWay[] => RIDE_WAYS.filter((way) => riding.ways[way]);

export interface RideRow {
  entry: SpawnEntry;
  riding: Riding;
  /** Set where only this form can be ridden. */
  form?: RideForm;
  types: PokemonType[];
  sprite: string;
}

const canRide = (form: RideForm): form is RideForm & Riding => Boolean(form.ways);

export function getRideRows(data: RideData, spawns: SpawnEntry[]): RideRow[] {
  return spawns.flatMap((entry): RideRow[] => {
    const found = entry.dexId ? data.pokemon[entry.dexId] : undefined;
    if (!found) return [];
    if (found.ways) return [{ entry, riding: { seats: found.seats!, ways: found.ways }, types: entry.types, sprite: entry.sprite }];
    const form = found.forms!.find(canRide)!;
    return [{ entry, riding: form, form, types: form.types ?? entry.types, sprite: form.sprite ?? entry.sprite }];
  });
}

const RARITIES = ['Common', 'Uncommon', 'Rare', 'Ultra-Rare', 'Legendary', 'Mythical'];
export const getRarityRank = (rarity: string): number => (RARITIES.indexOf(rarity) + RARITIES.length + 1) % (RARITIES.length + 1);
export const isEasy = (entry: SpawnEntry): boolean => getRarityRank(entry.rarity) < 2;

/** Speed that counts for the order: of the slowest chosen way, or the best one if none is chosen. */
export function getSortSpeed(riding: Riding, ways: RideWay[]): number {
  return ways.length ? Math.min(...ways.map((way) => getSpeed(riding, way))) : Math.max(...getWays(riding).map((way) => getSpeed(riding, way)));
}

export interface RideStarter {
  need: RideWay | 'group';
  row: RideRow;
}

/** The fastest one that is easy to find for each need, a different Pokémon every time. */
export function getRideStarters(rows: RideRow[]): RideStarter[] {
  const easy = rows.filter((row) => isEasy(row.entry));
  const taken = new Set<RideRow>();
  return ([...RIDE_WAYS, 'group'] as const).flatMap((need): RideStarter[] => {
    const speed = ({ riding }: RideRow) => (need === 'group' ? getSortSpeed(riding, []) : getSpeed(riding, need));
    const [row] = easy
      .filter((r) => !taken.has(r) && (need === 'group' ? r.riding.seats > 1 : r.riding.ways[need]))
      .sort((a, b) => speed(b) - speed(a) || a.entry.dexId! - b.entry.dexId!);
    if (!row) return [];
    taken.add(row);
    return [{ need, row }];
  });
}

/** How many points an Aprijuice can add to a stat. The game takes the widest range among the ways. */
export const getRoom = (riding: Riding, stat: RideStat): number =>
  Math.max(...getWays(riding).map((way) => {
    const [start, most] = getRange(riding, way, stat);
    return most - start;
  }));
