import type { EvolutionDataset, EvolutionNode, LegendaryEntry, ShinyData } from '../types';
import { getEvolutionChain } from './evolution';

export type ShinyMethodId = 'sure' | 'altar' | 'meal' | 'snack' | 'bait' | 'fossil' | 'porygon' | 'breed';

/** Labels are item ids with a count, or names of rows in the translations. */
export interface ShinyRow {
  item?: [id: string, count: number];
  text?: ('plain' | 'foreign' | 'sameTrainer' | 'oneShiny' | 'twoShiny')[];
  chance: number;
  /** The one the card is about. */
  main?: boolean;
}

export interface ShinyMethod {
  id: ShinyMethodId;
  chance: number;
  /** Pokémon this way gives: the one wanted, or an earlier stage of it. */
  dexId: number;
  rows?: ShinyRow[];
}

/** Items this strong are loot only (enchanted golden apple). */
const RARE_SEASONING = 9;
const PORYGON = 137;

/** From the first stage to the Pokémon itself. */
function getLine(root: EvolutionNode | null, dexId: number): number[] {
  if (!root?.dexId) return [dexId];
  const walk = (node: EvolutionNode): number[] | null => {
    if (node.dexId === dexId) return [dexId];
    for (const next of node.evolvesTo) {
      const rest = walk(next);
      if (rest) return node.dexId ? [node.dexId, ...rest] : rest;
    }
    return null;
  };
  return walk(root) ?? [dexId];
}

const getMembers = (node: EvolutionNode): number[] => [...(node.dexId ? [node.dexId] : []), ...node.evolvesTo.flatMap(getMembers)];

/** Every way to a shiny that beats the normal chance, best first. Chances are per try. */
export function getShinyMethods(data: ShinyData, evolutions: EvolutionDataset, legendary: Map<number, LegendaryEntry>, name: string, dexId: number): ShinyMethod[] {
  const root = getEvolutionChain(evolutions, name, dexId);
  const line = getLine(root, dexId);
  // The Pokémon itself where possible, or else the stage closest to it.
  const nearest = (has: (dex: number) => boolean) => [...line].reverse().find(has);
  const { rate, meal, snack, egg } = data;
  /** The normal roll and one more. */
  const withRoll = (chance: number) => 1 - (1 - 1 / rate) * (1 - chance);
  const methods: ShinyMethod[] = [];

  const certain = nearest((d) => Boolean(legendary.get(d)?.shinyItem || legendary.get(d)?.sure));
  if (certain) methods.push({ id: 'sure', chance: 1, dexId: certain });
  const altar = nearest((d) => Boolean(legendary.get(d)?.shiny));
  if (altar) methods.push({ id: 'altar', chance: legendary.get(altar)!.shiny! / 100, dexId: altar });

  const wild = nearest((d) => data.wild.includes(d));
  if (wild) {
    const best = (meal.base + meal.each * meal.slots) / rate;
    methods.push({
      id: 'meal',
      chance: best,
      dexId: wild,
      rows: [
        { item: [meal.nugget, meal.slots], chance: best, main: true },
        { text: ['plain'], chance: meal.base / rate },
      ],
    });
  }
  const seasoned: ShinyRow[] = snack.seasonings.map(([id, value]) => ({
    item: [id, snack.slots],
    chance: withRoll((value * snack.slots + 1) / (rate + 1)),
    main: snack.seasonings.find(([, v]) => v < RARE_SEASONING)![0] === id,
  }));
  const seasonedChance = seasoned.find((r) => r.main)!.chance;
  if (wild) methods.push({ id: 'snack', chance: seasonedChance, dexId: wild, rows: seasoned });
  const fished = nearest((d) => data.fishing.includes(d));
  if (fished) methods.push({ id: 'bait', chance: seasonedChance, dexId: fished, rows: seasoned });

  const fossil = nearest((d) => Boolean(data.fossils[d]));
  if (fossil) methods.push({ id: 'fossil', chance: withRoll(1 / data.fossil), dexId: fossil });
  if (line.includes(PORYGON)) methods.push({ id: 'porygon', chance: 1 / data.monitor, dexId: PORYGON });

  if (root ? getMembers(root).some((d) => data.breeds.includes(d)) : data.breeds.includes(dexId)) {
    const chance = (foreign: boolean, shinies: number) => 1 / Math.floor(rate / egg.always / egg.shiny ** shinies / (foreign ? egg.foreign : 1));
    methods.push({
      id: 'breed',
      chance: chance(true, 0),
      dexId: line[0],
      rows: [
        { text: ['foreign', 'twoShiny'], chance: chance(true, 2) },
        { text: ['foreign', 'oneShiny'], chance: chance(true, 1) },
        { text: ['foreign'], chance: chance(true, 0), main: true },
        { text: ['sameTrainer'], chance: chance(false, 0) },
      ],
    });
  }
  return methods.sort((a, b) => b.chance - a.chance);
}

/** What to cook for it, for the ways with food. */
export const getDish = ({ meal, snack }: ShinyData, id: ShinyMethodId): string | undefined => ({ meal: meal.item, snack: snack.item, bait: snack.bait } as Partial<Record<ShinyMethodId, string>>)[id];

/** The 65 of "1 in 65". */
export const oneIn = (chance: number) => Math.round(1 / chance).toLocaleString('en');

/** Tries needed for that much of a chance to get at least one. */
export const triesFor = (chance: number, wanted: number) => Math.ceil(Math.log(1 - wanted) / Math.log(1 - chance));
