import keys from '../data/alpha-keys.json';
import { isRegional } from './formNames';

const known = new Set(keys);

/** The Alpha of a Pokémon as its window on the Alphas page is named ("26", "26-Alola"), or undefined if none leads a herd. */
export function getAlphaKey(dexId: number, form?: string): string | undefined {
  if (form && known.has(`${dexId}-${form}`)) return `${dexId}-${form}`;
  // Forms that only look different share the one of the normal form; those of a region do not.
  return (!form || !isRegional(form)) && known.has(String(dexId)) ? String(dexId) : undefined;
}

/** The same for all its forms together: some have only the Alpha of one, such as Hisuian Typhlosion. */
export const findAlphaKey = (dexId: number): string | undefined => getAlphaKey(dexId) ?? keys.find((key) => key.startsWith(`${dexId}-`));
