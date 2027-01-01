import type { Foe } from './battleForms';

// From the targets in the battle engine bundled with the modpack.

/** Attacks that hit everyone next to the user, its partner too. */
const HITS_ALL = new Set([
  'boomburst', 'brutalswing', 'bulldoze', 'discharge', 'earthquake', 'explosion', 'lavaplume', 'magnitude', 'mindblown', 'mistyexplosion',
  'paraboliccharge', 'petalblizzard', 'searingshot', 'selfdestruct', 'sludgewave', 'sparklingaria', 'surf', 'synchronoise',
]);
/** Attacks that hit every foe next to the user. */
const HITS_FOES = new Set([
  'acid', 'aircutter', 'astralbarrage', 'bleakwindstorm', 'blizzard', 'breakingswipe', 'bubble', 'burningjealousy', 'clangingscales',
  'coreenforcer', 'dazzlinggleam', 'diamondstorm', 'disarmingvoice', 'dragonenergy', 'electroweb', 'eruption', 'fierywrath', 'glaciallance',
  'glaciate', 'heatwave', 'hypervoice', 'icywind', 'incinerate', 'landswrath', 'makeitrain', 'matchagotcha', 'mortalspin', 'muddywater',
  'originpulse', 'overdrive', 'powdersnow', 'precipiceblades', 'razorleaf', 'razorwind', 'relicsong', 'rockslide', 'sandsearstorm',
  'shelltrap', 'snarl', 'springtidestorm', 'strugglebug', 'swift', 'thousandarrows', 'thousandwaves', 'twister', 'waterspout',
  'wildboltstorm',
]);

/** Damage of an attack that hits more than one at once. */
export const SPREAD_SHARE = 0.75;

export const isSpread = (move: string): boolean => HITS_ALL.has(move) || HITS_FOES.has(move);

/** Whether using the move against this foe also hurts the Pokémon fighting at the user's side. */
export const hitsPartner = (move: string, foe: Foe): boolean => Boolean(foe.crowded) && HITS_ALL.has(move);
