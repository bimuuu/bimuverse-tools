import type { EvolutionStep } from '../types';
import { createSavedList } from './savedList';

/** Every Pokémon of the modpack, numbered from 1. */
export const DEX_SIZE = 1025;
/** Of each generation, in order. Names of the games, the same in every language. */
export const GEN_REGIONS = ['Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Unova', 'Kalos', 'Alola', 'Galar', 'Paldea'] as const;

const isDexId = (x: unknown): x is number => Number.isInteger(x) && (x as number) > 0 && (x as number) <= DEX_SIZE;
const caught = createSavedList('bimuverse-caught', isDexId, DEX_SIZE);
const shiny = createSavedList('bimuverse-caught-shiny', isDexId, DEX_SIZE);

/** Numbers of the Pokémon the player ticked, lowest first. */
export const useCaught = caught.use;
export const readCaught = caught.get;
export const saveCaught = caught.set;
/** The same for those the player has as a shiny. */
export const useShinies = shiny.use;
export const readShinies = shiny.get;
export const saveShinies = shiny.set;

const sorted = (ids: Iterable<number>) => [...new Set(ids)].sort((a, b) => a - b);

const change = (saved: typeof caught) => (ids: readonly number[], on: boolean): number[] => {
  const list = saved.get();
  const changed = ids.filter((id) => list.includes(id) !== on);
  if (changed.length) saved.set(on ? sorted([...list, ...changed]) : list.filter((id) => !changed.includes(id)));
  return changed;
};
/** Ticks Pokémon, or takes the ticks off. Gives those that changed, to undo it. */
export const setCaught = change(caught);
/** Only the shiny ticks: who ticks one also calls `setCaught`, as a shiny is caught too. */
export const setShinies = change(shiny);

export const joinCaught = (a: readonly number[], b: readonly number[]) => sorted([...a, ...b]);

/** One letter for every four Pokémon, so that a full list stays short in a link. */
export function encodeCaught(ids: readonly number[]): string {
  const bits: number[] = [];
  for (const id of ids) {
    const at = (id - 1) >> 2;
    bits[at] = (bits[at] ?? 0) | (1 << ((id - 1) & 3));
  }
  return Array.from(bits, (n) => (n ?? 0).toString(16)).join('');
}

export const decodeCaught = (text: unknown): number[] =>
  typeof text !== 'string' ? [] : [...text].flatMap((letter, at) => [0, 1, 2, 3].filter((bit) => (parseInt(letter, 16) || 0) & (1 << bit)).map((bit) => at * 4 + bit + 1)).filter(isDexId);

// ---- Evolution ---------------------------------------------------------------------------------

/** What can be had by evolving one that is caught. The normal form goes before regional ones. */
export function getEvolvable(steps: readonly EvolutionStep[], has: ReadonlySet<number>): Map<number, EvolutionStep> {
  const ready = new Map<number, EvolutionStep>();
  for (const step of steps) {
    const [from, form] = step.from;
    const [to] = step.to;
    if (from === to || has.has(to) || !has.has(from)) continue;
    if (!ready.has(to) || (ready.get(to)!.from[1] && !form)) ready.set(to, step);
  }
  return ready;
}

/** Follows the steps one way. */
function follow(steps: readonly EvolutionStep[], dexId: number, side: 'from' | 'to'): number[] {
  const other = side === 'from' ? 'to' : 'from';
  const found = [dexId];
  for (const id of found) for (const step of steps) if (step[other][0] === id && !found.includes(step[side][0])) found.push(step[side][0]);
  return found.slice(1);
}
/** All it can come from. */
export const getEarlier = (steps: readonly EvolutionStep[], dexId: number) => follow(steps, dexId, 'from');
/** All it comes from and can become. */
export const getLine = (steps: readonly EvolutionStep[], dexId: number) => sorted([...getEarlier(steps, dexId), ...follow(steps, dexId, 'to')]);

/** Those worth a trip: not when evolving gives it, and only the first missing one of a line. */
export const needsHunt = (steps: readonly EvolutionStep[], ready: ReadonlyMap<number, unknown>, has: ReadonlySet<number>, dexId: number) =>
  !has.has(dexId) && !ready.has(dexId) && getEarlier(steps, dexId).every((id) => has.has(id));
