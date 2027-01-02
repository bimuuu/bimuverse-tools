import type { AlphaReward, AlphaRow, AlphasData, PokemonType, SpawnEntry } from '../types';
import { getFormName, matchForm } from './formNames';
import type { CategoryChoice } from './pokemonCategories';
import { matchPokemon } from './searchName';

// Fixed in the code of Cobblemon 1.8.4: AlphaLevelMatchingSensor for the level, "alphaboost" of its battle engine for the boosts.
/** How many levels a wild Alpha is above the highest in the party: [party up to, levels above]. */
export const ALPHA_LEVELS: readonly [upTo: number, above: number][] = [[20, 4], [30, 8], [45, 12], [65, 16], [100, 20]];
export const MAX_LEVEL = 100;
/** Blocks at which it takes its level from the player. */
export const LEVEL_RANGE = 32;
/** What each boost adds to a stat. */
export const BOOST_SHARE = 0.5;
/** Highest level of each tier of rewards, as in callbacks/battle_fainted/pokemon_alpha_drops.molang. */
const TIERS = [30, 50, 65, MAX_LEVEL];
/** Chance that each of its types gives something; one type counts twice. */
export const TYPE_REWARD = 0.5;

export const getLevelsAbove = (party: number): number => ALPHA_LEVELS.find(([upTo]) => party <= upTo)![1];
/** `least` is the level at which it can have evolved, which it is never below. */
export const getAlphaLevel = (party: number, least = 1): number => Math.min(MAX_LEVEL, Math.max(least, party + getLevelsAbove(party)));
/** Boosts it starts a battle with, spread at random over the five stats other than HP. */
export const getBoosts = (level: number): number => Math.floor(level / 10) + 1;
export const getTier = (level: number): number => TIERS.findIndex((upTo) => level <= upTo);
/** Chance of getting at least one of something its types give. */
export const getTypeChance = (chance: number, types: number): number => (types > 1 ? chance * TYPE_REWARD : 1 - (1 - chance * TYPE_REWARD) ** 2);
export const getTypeRewards = (data: AlphasData, type: PokemonType, tier: number): AlphaReward[] => data.gems[type][tier < 2 ? 0 : 1];

export interface AlphaEntry {
  /** In the address: "26" or "26-Alola". */
  key: string;
  row: AlphaRow;
  entry: SpawnEntry;
  name: string;
  sprite: string;
}

export function getAlphas(data: AlphasData, spawns: SpawnEntry[]): AlphaEntry[] {
  const byDex = new Map(spawns.map((entry) => [entry.dexId, entry]));
  return data.rows.flatMap((row) => {
    const entry = byDex.get(row.dex);
    if (!entry) return [];
    const { label } = row;
    return [{ key: label ? `${row.dex}-${label}` : String(row.dex), row, entry, name: label ? getFormName(entry.name, label) : entry.name, sprite: row.sprite ?? entry.sprite }];
  });
}

/** The only categories that lead herds. */
export const ALPHA_CATEGORIES = ['starter', 'pseudo-legendary', 'ordinary'] as const satisfies readonly CategoryChoice[];

/** -1: not what the text asks for. */
export function matchAlpha({ row, entry }: AlphaEntry, text: string): number {
  const rank = matchPokemon(entry, text);
  return rank >= 0 || !row.label ? rank : matchForm(entry, row.label, text);
}

/** In this many kinds of areas it is said to be nearly everywhere. */
export const ANYWHERE = 6;

/** "*forest-grove,dark_forest" in parts; `group` is empty for the whole Overworld. */
export function readBiome(text: string): { group?: string; except: string[]; biome?: string } {
  if (!text.startsWith('*')) return { biome: text, except: [] };
  const [group, except] = text.slice(1).split('-');
  return { group, except: except ? except.split(',') : [] };
}
