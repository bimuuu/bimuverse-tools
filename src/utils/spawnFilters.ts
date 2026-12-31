import type { PokemonCategory, PokemonType, SpawnEntry } from '../types';
import { getPokemonCategories } from './pokemonCategories';

/** What can be chosen: the last two rarities have one Pokémon each, which its category finds. */
export const SPAWN_RARITIES = ['Common', 'Uncommon', 'Rare', 'Ultra-Rare'] as const;
export type SpawnRarity = (typeof SPAWN_RARITIES)[number];
export const GENERATIONS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;
export type Generation = (typeof GENERATIONS)[number];

/** Empty where nothing is chosen. */
export interface SpawnFilterValues {
  type: PokemonType | '';
  category: PokemonCategory | '';
  rarity: SpawnRarity | '';
  gen: Generation | '';
}
type Counts = Record<keyof SpawnFilterValues, Record<string, number>>;

/** The Pokémon that fit, and how many each choice would leave together with the other filters. */
export function filterSpawns(spawns: SpawnEntry[], chosen: SpawnFilterValues): { list: SpawnEntry[]; counts: Counts } {
  const counts: Counts = { type: {}, category: {}, rarity: {}, gen: {} };
  const names = Object.keys(counts) as (keyof SpawnFilterValues)[];
  const list = spawns.filter((entry) => {
    const own: Record<keyof SpawnFilterValues, string[]> = {
      type: entry.types,
      category: getPokemonCategories(entry.name, entry.dexId),
      rarity: [entry.rarity],
      gen: [String(entry.gen)],
    };
    const missed = names.filter((name) => chosen[name] && !own[name].includes(chosen[name]));
    for (const name of names) if (missed.every((other) => other === name)) for (const value of own[name]) counts[name][value] = (counts[name][value] ?? 0) + 1;
    return !missed.length;
  });
  return { list, counts };
}
