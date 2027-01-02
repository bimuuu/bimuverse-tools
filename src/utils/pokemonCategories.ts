import categoriesData from '../data/pokemon_categories.json';
import type { PokemonCategory } from '../types';

export const ALL_CATEGORIES: PokemonCategory[] = [
  'starter',
  'pseudo-legendary',
  'fossil',
  'legendary',
  'mythical',
  'ultra-beast',
  'paradox',
  'baby',
];

/** In a filter, Pokémon of no category can be asked for too. */
export type CategoryChoice = PokemonCategory | 'ordinary';
export const CATEGORY_CHOICES: CategoryChoice[] = [...ALL_CATEGORIES, 'ordinary'];

const rawMap = categoriesData as Record<PokemonCategory, string[]>;

const categorySets: Record<PokemonCategory, Set<string>> = {
  starter: new Set(rawMap.starter),
  'pseudo-legendary': new Set(rawMap['pseudo-legendary']),
  fossil: new Set(rawMap.fossil),
  legendary: new Set(rawMap.legendary),
  mythical: new Set(rawMap.mythical),
  'ultra-beast': new Set(rawMap['ultra-beast']),
  paradox: new Set(rawMap.paradox),
  baby: new Set(rawMap.baby),
};

const FORM_SUFFIXES = [
  '-mega-x',
  '-mega-y',
  '-mega',
  '-gmax',
  '-gigantamax',
  '-alola',
  '-galar',
  '-hisui',
  '-paldea',
  '-therian',
  '-incarnate',
  '-origin',
  '-altered',
  '-sky',
  '-land',
  '-unbound',
  '-confined',
  '-rapid-strike',
  '-single-strike',
  '-crowned',
  '-hero',
  '-ice',
  '-shadow',
  '-black',
  '-white',
  '-dusk-mane',
  '-dawn-wings',
  '-ultra',
  '-wellspring',
  '-hearthflame',
  '-cornerstone',
  '-teal',
  '-complete',
  '-50',
  '-10',
  '-blade',
  '-shield',
  '-aria',
  '-pirouette',
  '-resolute',
  '-ordinary',
  '-attack',
  '-defense',
  '-speed',
  '-normal',
  '-terastal',
  '-stellar',
];

function toBaseSlug(name: string): string {
  let slug = String(name || '')
    .trim()
    .toLowerCase()
    .replace(/♀/g, '-f')
    .replace(/♂/g, '-m')
    .replace(/é/g, 'e')
    .replace(/['’.,:()]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  for (const suffix of FORM_SUFFIXES) {
    if (slug.endsWith(suffix)) {
      slug = slug.slice(0, -suffix.length);
      break;
    }
  }
  return slug;
}

// Explicit National Dex IDs for Paradox Pokémon (Past + Future, including Koraidon/Miraidon)
export const PARADOX_DEX_IDS = new Set<number>([
  984, 985, 986, 987, 988, 989, // Scarlet Past
  990, 991, 992, 993, 994, 995, // Violet Future
  1005, 1007, 1009, 1020, 1021, // Roaring Moon, Koraidon, Walking Wake, Gouging Fire, Raging Bolt
  1006, 1008, 1010, 1022, 1023, // Iron Valiant, Miraidon, Iron Leaves, Iron Boulder, Iron Crown
]);

export function getPokemonCategories(
  name: string,
  dexId?: number | null,
): PokemonCategory[] {
  const fullSlug = String(name || '')
    .trim()
    .toLowerCase()
    .replace(/♀/g, '-f')
    .replace(/♂/g, '-m')
    .replace(/é/g, 'e')
    .replace(/['’.,:()]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  const baseSlug = toBaseSlug(name);

  const result: PokemonCategory[] = [];
  for (const cat of ALL_CATEGORIES) {
    if (cat === 'paradox' && dexId != null && PARADOX_DEX_IDS.has(dexId)) {
      result.push(cat);
      continue;
    }
    const set = categorySets[cat];
    if (set.has(fullSlug) || set.has(baseSlug)) {
      result.push(cat);
    }
  }
  return result;
}

/** What the filter finds it by. */
export function getCategoryChoices(name: string, dexId?: number | null): CategoryChoice[] {
  const own = getPokemonCategories(name, dexId);
  return own.length ? own : ['ordinary'];
}
