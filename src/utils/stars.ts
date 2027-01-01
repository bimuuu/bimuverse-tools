import { createSavedList } from './savedList';

/** A Pokémon by its dex number, or an item by its full id. */
export type Star = number | string;

export const STARS_SIZE = 200;

const isStar = (x: unknown): x is Star => (typeof x === 'string' ? x.length > 0 : Number.isInteger(x) && (x as number) > 0 && (x as number) <= 1025);
const stars = createSavedList('bimuverse-stars', isStar, STARS_SIZE);

/** Only in the gacha mod: the Item finder, which the list of stars takes names from, does not have it. */
export const hasStar = (item: string) => item !== 'cobbledgacha:koban_coin';

/** Newest first. */
export const useStars = stars.use;
export const readStars = stars.get;
export const parseStars = stars.parse;
export const saveStars = stars.set;

/** False: there is no room for it. */
export function toggleStar(star: Star): boolean {
  const list = stars.get();
  if (list.includes(star)) stars.set(list.filter((x) => x !== star));
  else if (list.length >= STARS_SIZE) return false;
  else stars.set([star, ...list]);
  return true;
}
