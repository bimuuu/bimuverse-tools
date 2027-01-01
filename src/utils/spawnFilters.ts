import type { PokemonCategory, PokemonType, SpawnEntry } from '../types';
import { applyFilters, type FilterCounts, type Generation } from './filterCounts';
import { getPokemonCategories } from './pokemonCategories';

/** What can be chosen: the last two rarities have one Pokémon each, which its category finds. */
export const SPAWN_RARITIES = ['Common', 'Uncommon', 'Rare', 'Ultra-Rare'] as const;
export type SpawnRarity = (typeof SPAWN_RARITIES)[number];

/** Empty where nothing is chosen. */
export interface SpawnFilterValues {
  /** Up to two; a Pokémon must have them all. */
  type: readonly PokemonType[];
  category: PokemonCategory | '';
  rarity: SpawnRarity | '';
  gen: Generation | '';
}
export type SpawnFilterCounts = FilterCounts<keyof SpawnFilterValues>;

export const filterSpawns = (spawns: SpawnEntry[], { type, category, rarity, gen }: SpawnFilterValues) =>
  applyFilters(spawns, { type, category, rarity, gen }, (entry) => ({
    type: entry.types,
    category: getPokemonCategories(entry.name, entry.dexId),
    rarity: [entry.rarity],
    gen: [String(entry.gen)],
  }));
