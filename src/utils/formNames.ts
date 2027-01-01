import { ALL_TYPES } from './typeEffectiveness';
import { hasThai, matchThai } from './searchName';

const REGIONS: Record<string, string> = { Alola: 'Alolan', Galar: 'Galarian', Hisui: 'Hisuian', Paldea: 'Paldean' };
/** Whether a form is one of a region, which is found or evolved in the wild. "Galar-Zen" is a state of one. */
export const isRegional = (label: string): boolean => label in REGIONS || label.startsWith('Paldea-');
/** Other forms that are found in the wild or evolve into it. */
const WILD_FORMS: Record<number, string[]> = {
  25: ['Rock-Star', 'Pop-Star', 'PhD', 'Libre', 'Belle'],
  249: ['Shadow'],
  351: ['Sunny', 'Rainy', 'Snowy'],
  413: ['Sandy', 'Trash'],
  550: ['Blue-Striped', 'White-Striped'],
  670: ['Eternal'],
  741: ['Pom-Pom', 'Pa’u', 'Sensu'],
  744: ['Dusk'],
  745: ['Midnight', 'Dusk'],
  849: ['Low-Key'],
  890: ['Eternamax'],
  901: ['Bloodmoon'],
  964: ['Hero'],
};
/** Whether the site tells where a form is found; of the regional ones only Galarian Yamask is missing. Checked by tests/forms.test.ts. */
export const isPlaceKnown = (dexId: number, label: string): boolean => (isRegional(label) ? dexId !== 562 : Boolean(WILD_FORMS[dexId]?.includes(label)));
/** "Alolan" for "Alola". */
export const getRegionName = (label: string): string | undefined => (isRegional(label) ? REGIONS[label.split('-')[0]] : undefined);

/** Labels said before the name: "Mega Charizard X", "Dusk Mane Necrozma". */
const LEADING = /^(Mega|Gigantamax)\b|^(Primal|Ultra|White|Black|Ice|Shadow|Dusk Mane|Dawn Wings|Armored|Origin|Eternamax)$/;
const THAI_WORDS: Record<string, string> = {
  Mega: 'เมก้า', Gigantamax: 'ไจแกนทาแม็กซ์', Primal: 'ไพรมอล', Ultra: 'อัลตร้า', Alola: 'อโลลา', Galar: 'กาลาร์', Hisui: 'ฮิซุย', Paldea: 'พัลเดีย',
};

/** A form with its Pokémon, e.g. "Alolan Raichu", "Galarian Darmanitan (Zen)", "Deoxys (Attack)". */
export function getFormName(name: string, label: string): string {
  const text = label.replace(/-/g, ' ');
  const [first, ...rest] = text.split(' ');
  if (REGIONS[first]) return `${REGIONS[first]} ${name}${rest.length ? ` (${rest.join(' ')})` : ''}`;
  // "Ice" is a type of Arceus and Silvally too.
  const lead = text === 'Ice' && name !== 'Calyrex' ? undefined : text.match(LEADING)?.[0];
  return lead ? `${lead} ${name}${text.slice(lead.length)}` : `${name} (${text})`;
}

const slug = (s: string) => s.toLowerCase().replace(/é/g, 'e').replace(/’/g, '').replace(/[^a-z0-9%]/g, '');
const split = (s: string) => s.toLowerCase().replace(/é/g, 'e').split(/[\s()-]+/).map(slug).filter(Boolean);

/** So many Pokémon have these that the name of one has to be typed with them. */
const COMMON = new Set(['mega', 'gigantamax', ...ALL_TYPES]);

/**
 * How well the text names this form: 0 all of it, 1 its start, 2 in other words, -1 not at all.
 * The Pokémon's name alone names none of its forms.
 */
export function matchForm(pokemon: { name: string; th?: string }, label: string, text: string): number {
  const query = slug(text);
  const full = getFormName(pokemon.name, label);
  const names = [full, `${pokemon.name} ${label}`, `${label} ${pokemon.name}`].map(slug);
  if (query && !hasThai(text) && names.includes(query)) return 0;

  const nameWords = split(pokemon.name);
  const labelWords = [...split(label), ...split(REGIONS[label.split('-')[0]] ?? '')];
  const thaiWords = Object.keys(THAI_WORDS).filter((word) => split(label).includes(word.toLowerCase())).map((word) => THAI_WORDS[word]);
  const isName = (token: string) => (hasThai(token) ? matchThai(pokemon.th ?? '', token) >= 0 : nameWords.some((word) => word.startsWith(token)));
  const isLabel = (token: string) => (hasThai(token) ? thaiWords.some((word) => matchThai(word, token) >= 0) : labelWords.some((word) => word.startsWith(token)));

  const tokens = text.toLowerCase().split(/[\s()-]+/).map((token) => (hasThai(token) ? token : slug(token))).filter(Boolean);
  if (!tokens.length || !tokens.every((token) => isName(token) || isLabel(token)) || !tokens.some((token) => isLabel(token) && !isName(token))) {
    // "duskmane"
    return query.length > 4 && !hasThai(text) && !COMMON.has(query) && slug(label).startsWith(query) ? 2 : -1;
  }
  if (tokens.some(isName)) return names.some((name) => query && name.startsWith(query)) ? 1 : 2;
  // Only the form was typed: enough of it, and not one that half the Pokédex has.
  const whole = tokens.join('');
  return whole.length > 2 && !COMMON.has(whole) && ![...COMMON].some((word) => word.startsWith(whole)) ? 2 : -1;
}
