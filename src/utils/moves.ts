import type { MoveCategory, MoveEntry, MoveGoal, MoveLearner, PokemonType } from '../types';

export const MOVE_GOALS: MoveGoal[] = ['first', 'heal', 'up', 'down', 'sleep', 'par', 'brn', 'psn', 'protect', 'hazard', 'swap', 'field'];
export const MOVE_CATEGORIES: MoveCategory[] = ['physical', 'special', 'status'];

/** When a move goes, compared with the others and whatever the speed. */
export const MOVE_ORDERS = ['first', 'normal', 'last'] as const;
export type MoveOrder = (typeof MOVE_ORDERS)[number];
export const MOVE_SORTS = ['power', 'accuracy', 'learners'] as const;
export type MoveSort = (typeof MOVE_SORTS)[number];
export const getMoveOrder = (priority = 0): MoveOrder => (priority > 0 ? 'first' : priority < 0 ? 'last' : 'normal');

/** Same bits as in scripts/lib/moves.mjs. */
const TM = 1;
const EGG = 2;
const TUTOR = 4;
const LEGACY = 8;
const STAR = 16;
const FORM = 32;
const BREED = 64;

/** How a Pokémon can come to know a move. `star` needs an item that nothing in the modpack gives. */
export const LEARN_WAYS = ['tm', 'level', 'breed', 'breeder', 'tutor', 'legacy', 'form', 'star'] as const;
export type LearnBy = (typeof LEARN_WAYS)[number];

/** Up to this level it is quicker to train than to get a TM. */
const LOW_LEVEL = 20;

/** Everything that works for one Pokémon, easiest first. */
export function getLearnWays(move: MoveEntry, [, level, bits]: MoveLearner): LearnBy[] {
  const byLevel = level >= 0;
  // TMCraft lets its items teach what a Pokémon learns by level as well.
  const works: Record<LearnBy, boolean> = {
    tm: Boolean(move.tm) && (byLevel || (bits & TM) > 0),
    level: byLevel,
    breed: (bits & BREED) > 0,
    breeder: Boolean(move.egg) && (byLevel || (bits & EGG) > 0),
    tutor: Boolean(move.tutor) && (byLevel || (bits & TUTOR) > 0),
    legacy: Boolean(move.tm) && (bits & LEGACY) > 0,
    form: (bits & FORM) > 0,
    star: false,
  };
  const ways = LEARN_WAYS.filter((way) => works[way]);
  if (byLevel && level <= LOW_LEVEL) ways.sort((a, b) => Number(b === 'level') - Number(a === 'level'));
  // The last resort is only told when there is nothing else.
  return ways.length || !(bits & (STAR | EGG | TUTOR | LEGACY | TM)) ? ways : ['star'];
}

/** Items keep their English names in both languages. */
export const getGemName = (type: PokemonType): string => `${type[0].toUpperCase()}${type.slice(1)} Gem`;

/** How many Pokémon each way works for. */
export function countWays(rows: { dex: number; ways: LearnBy[] }[]): Map<LearnBy, number> {
  return new Map(
    LEARN_WAYS.flatMap((way) => {
      const count = new Set(rows.filter((r) => r.ways.includes(way)).map((r) => r.dex)).size;
      return count ? [[way, count] as const] : [];
    }),
  );
}

/** The way to name first: the one that works for the most. Villagers offer moves at random, so they are only named when nothing else works. */
export function getMainWay(counts: Map<LearnBy, number>): LearnBy | undefined {
  const known = LEARN_WAYS.filter((way) => counts.has(way));
  const sure = known.filter((way) => way !== 'breeder' && way !== 'tutor' && way !== 'star');
  return (sure.length ? sure : known).reduce<LearnBy | undefined>((best, way) => (!best || counts.get(way)! > counts.get(best)! ? way : best), undefined);
}
