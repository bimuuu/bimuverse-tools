import type { BaseStats, MoveInfo, MoveTraits, PokemonType } from '../types';
import { getMatchupMultiplier } from './typeEffectiveness';

// Damage of one move, following the formula of the battle engine bundled with the modpack.
// Left out on purpose: weather, terrain, stat changes, critical hits and Terastallization.

export interface Fighter {
  level: number;
  types: PokemonType[];
  /** Actual stats at this level; see getActualStats. */
  stats: BaseStats;
  /** Compact ids, e.g. "levitate", "choiceband". */
  ability: string;
  item: string;
  canEvolve?: boolean;
}

export interface Damage {
  /** Share of the target's HP, in percent. */
  min: number;
  max: number;
  effectiveness: number;
}

export type Nature = { name: string; up?: keyof BaseStats; down?: keyof BaseStats };
export const NATURES: Record<string, Nature> = Object.fromEntries(
  (
    [
      ['Hardy'], ['Docile'], ['Serious'], ['Bashful'], ['Quirky'],
      ['Lonely', 'atk', 'def'], ['Brave', 'atk', 'spe'], ['Adamant', 'atk', 'spa'], ['Naughty', 'atk', 'spd'],
      ['Bold', 'def', 'atk'], ['Relaxed', 'def', 'spe'], ['Impish', 'def', 'spa'], ['Lax', 'def', 'spd'],
      ['Timid', 'spe', 'atk'], ['Hasty', 'spe', 'def'], ['Jolly', 'spe', 'spa'], ['Naive', 'spe', 'spd'],
      ['Modest', 'spa', 'atk'], ['Mild', 'spa', 'def'], ['Quiet', 'spa', 'spe'], ['Rash', 'spa', 'spd'],
      ['Calm', 'spd', 'atk'], ['Gentle', 'spd', 'def'], ['Sassy', 'spd', 'spe'], ['Careful', 'spd', 'spa'],
    ] as [string, (keyof BaseStats)?, (keyof BaseStats)?][]
  ).map(([name, up, down]) => [name.toLowerCase(), { name, up, down }]),
);

const STAT_KEYS: (keyof BaseStats)[] = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];

/** Stats with perfect IVs. `evs` may be one number for every stat. */
export function getActualStats(base: BaseStats, level: number, evs: Partial<BaseStats> | number, nature?: Nature): BaseStats {
  const result = {} as BaseStats;
  for (const key of STAT_KEYS) {
    const ev = Math.floor((typeof evs === 'number' ? evs : evs[key] ?? 0) / 4);
    const core = Math.floor(((2 * base[key] + 31 + ev) * level) / 100);
    if (key === 'hp') result.hp = base.hp === 1 ? 1 : core + level + 10;
    else {
      const stat = core + 5;
      result[key] = nature?.up === key ? Math.floor((stat * 11) / 10) : nature?.down === key ? Math.floor((stat * 9) / 10) : stat;
    }
  }
  return result;
}

const TYPE_ITEMS: Record<string, PokemonType> = {
  silkscarf: 'normal', charcoal: 'fire', mysticwater: 'water', magnet: 'electric', miracleseed: 'grass', nevermeltice: 'ice',
  blackbelt: 'fighting', poisonbarb: 'poison', softsand: 'ground', sharpbeak: 'flying', twistedspoon: 'psychic',
  silverpowder: 'bug', hardstone: 'rock', spelltag: 'ghost', dragonfang: 'dragon', blackglasses: 'dark', metalcoat: 'steel',
  fairyfeather: 'fairy',
};
/** The craftable item that boosts a type, e.g. fire -> "charcoal". */
export const typeBoostItem = (type: PokemonType) => Object.keys(TYPE_ITEMS).find((id) => TYPE_ITEMS[id] === type)!;

/** Moves of a type that do nothing to this ability. */
const ABSORBS: Record<string, PokemonType> = {
  levitate: 'ground', eartheater: 'ground', flashfire: 'fire', wellbakedbody: 'fire', waterabsorb: 'water', stormdrain: 'water',
  dryskin: 'water', voltabsorb: 'electric', lightningrod: 'electric', motordrive: 'electric', sapsipper: 'grass',
};
const IGNORES_ABILITY = new Set(['moldbreaker', 'teravolt', 'turboblaze']);
const CONVERTS_NORMAL: Record<string, PokemonType> = {
  pixilate: 'fairy', aerilate: 'flying', refrigerate: 'ice', galvanize: 'electric', dragonize: 'dragon',
};
/** Power multiplier for moves with a flag. */
const FLAG_BOOSTS: Record<string, [string, number]> = {
  toughclaws: ['contact', 1.3], ironfist: ['punch', 1.2], strongjaw: ['bite', 1.5], megalauncher: ['pulse', 1.5],
  sharpness: ['slicing', 1.5], punkrock: ['sound', 1.3],
};
/** Attack multiplier for moves of a type. */
const TYPE_ABILITIES: Record<string, [PokemonType, number]> = {
  transistor: ['electric', 1.3], dragonsmaw: ['dragon', 1.5], rockypayload: ['rock', 1.5], steelworker: ['steel', 1.5],
  waterbubble: ['water', 2],
};

/** Usable power of moves whose power depends on something we can work out, or a fair estimate. */
function getPower(id: string, move: MoveInfo, user: Fighter, target: Fighter): number {
  switch (id) {
    case 'return':
    case 'frustration':
      return 102;
    case 'gyroball':
      return Math.min(150, Math.floor((25 * target.stats.spe) / user.stats.spe) + 1);
    case 'electroball': {
      const ratio = Math.floor(user.stats.spe / target.stats.spe);
      return [40, 60, 80, 120, 150][Math.min(4, ratio)];
    }
    case 'acrobatics':
      return user.item ? 55 : 110;
    case 'tripleaxel':
      return 40; // 20 + 40 + 60 over its three hits
    case 'triplekick':
      return 20;
    case 'lowkick':
    case 'grassknot':
    case 'heavyslam':
    case 'heatcrash':
      return 60;
    default:
      return move.power ?? 0;
  }
}

/** Type a move ends up with, after the user's ability. */
export function getAttackType(move: MoveInfo, ability: string): PokemonType {
  if (ability === 'normalize') return 'normal';
  return move.type === 'normal' && CONVERTS_NORMAL[ability] ? CONVERTS_NORMAL[ability] : move.type;
}

export function getEffectiveness(id: string, type: PokemonType, user: Fighter, target: Fighter): number {
  let total = 1;
  for (const defType of target.types) {
    let m = getMatchupMultiplier(type, defType);
    if (id === 'freezedry' && defType === 'water') m = 2;
    if (id === 'flyingpress') m *= getMatchupMultiplier('flying', defType);
    if (defType === 'ghost' && m === 0 && ['scrappy', 'mindseye'].includes(user.ability)) m = 1;
    if (id === 'thousandarrows' && defType === 'flying') m = 1;
    total *= m;
  }
  return total;
}

/** How hard a type hits a Pokémon with these types and ability. */
export function getDefenceMultiplier(type: PokemonType, types: PokemonType[], ability: string): number {
  if (ABSORBS[ability] === type) return 0;
  let total = types.reduce((product, def) => product * getMatchupMultiplier(type, def), 1);
  if (ability === 'thickfat' && (type === 'fire' || type === 'ice')) total *= 0.5;
  if (['heatproof', 'waterbubble'].includes(ability) && type === 'fire') total *= 0.5;
  if (ability === 'purifyingsalt' && type === 'ghost') total *= 0.5;
  if (ability === 'dryskin' && type === 'fire') total *= 1.25;
  if (ability === 'wonderguard' && total <= 1) return 0;
  return total;
}

/** Damage per use, or null for moves this cannot estimate (status moves, special conditions). */
export function getDamage(id: string, move: MoveInfo, traits: MoveTraits | undefined, user: Fighter, target: Fighter): Damage | null {
  if (move.category === 'status' || traits?.ohko) return null;
  const type = getAttackType(move, user.ability);
  const flags = traits?.flags ?? [];
  const has = (flag: string) => flags.includes(flag);
  const foeAbility = IGNORES_ABILITY.has(user.ability) || traits?.ignoreAbility ? '' : target.ability;

  let effectiveness = getEffectiveness(id, type, user, target);
  const grounded = id === 'thousandarrows';
  if (ABSORBS[foeAbility] === type && !(foeAbility === 'levitate' && grounded)) effectiveness = 0;
  if (target.item === 'airballoon' && type === 'ground' && !grounded) effectiveness = 0;
  if ((foeAbility === 'soundproof' && has('sound')) || (foeAbility === 'bulletproof' && has('bullet'))) effectiveness = 0;
  if (foeAbility === 'wonderguard' && effectiveness <= 1) effectiveness = 0;
  if (effectiveness === 0) return { min: 0, max: 0, effectiveness };

  const share = (hp: number) => (hp / target.stats.hp) * 100;
  if (traits?.fixed) {
    const dealt = share(traits.fixed === 'level' ? user.level : traits.fixed);
    return { min: dealt, max: dealt, effectiveness: 1 };
  }
  if (['superfang', 'naturesmadness', 'ruination'].includes(id)) return { min: 50, max: 50, effectiveness: 1 };

  let power = getPower(id, move, user, target);
  if (!power) return null;
  const converted = type !== move.type;
  const sheerForce = user.ability === 'sheerforce' && traits?.secondary;
  if (converted) power *= 1.2;
  if ((user.ability === 'darkaura' && type === 'dark') || (user.ability === 'fairyaura' && type === 'fairy')) power *= 1.33;
  if (foeAbility === 'dryskin' && type === 'fire') power *= 1.25;
  if (sheerForce) power *= 1.3;
  if (user.ability === 'technician' && power <= 60) power *= 1.5;
  if (user.ability === 'reckless' && traits?.recoil) power *= 1.2;
  const flagBoost = FLAG_BOOSTS[user.ability];
  if (flagBoost && has(flagBoost[0])) power *= flagBoost[1];
  if (TYPE_ITEMS[user.item] === type) power *= 1.2;
  if (user.item === 'muscleband' && move.category === 'physical') power *= 1.1;
  if (user.item === 'wiseglasses' && move.category === 'special') power *= 1.1;
  if (user.item === 'punchingglove' && has('punch')) power *= 1.1;
  if (id === 'knockoff' && target.item && (target.item === 'eviolite' || !/ite[xyz]?$|iumz$/.test(target.item))) power *= 1.5;

  const physical = move.category === 'physical';
  let attack = traits?.usesFoeAtk ? target.stats.atk : user.stats[traits?.atkStat ?? (physical ? 'atk' : 'spa')];
  if (physical && ['hugepower', 'purepower'].includes(user.ability)) attack *= 2;
  if (physical && ['gorillatactics', 'hustle'].includes(user.ability)) attack *= 1.5;
  if (physical && user.item === 'choiceband') attack *= 1.5;
  if (!physical && user.item === 'choicespecs') attack *= 1.5;
  if (user.item === 'lightball') attack *= 2;
  const typeAbility = TYPE_ABILITIES[user.ability];
  if (typeAbility?.[0] === type) attack *= typeAbility[1];
  if (foeAbility === 'thickfat' && (type === 'fire' || type === 'ice')) attack *= 0.5;
  if (['heatproof', 'waterbubble'].includes(foeAbility) && type === 'fire') attack *= 0.5;
  if (foeAbility === 'tabletsofruin' && physical) attack *= 0.75;
  if (foeAbility === 'vesselofruin' && !physical) attack *= 0.75;
  if (foeAbility === 'purifyingsalt' && type === 'ghost') attack *= 0.5;

  const defStat = traits?.defStat ?? (physical ? 'def' : 'spd');
  let defense = target.stats[defStat];
  if (user.ability === 'swordofruin' && defStat === 'def') defense *= 0.75;
  if (user.ability === 'beadsofruin' && defStat === 'spd') defense *= 0.75;
  if (defStat === 'def' && foeAbility === 'furcoat') defense *= 2;
  if (defStat === 'spd' && target.item === 'assaultvest') defense *= 1.5;
  if (target.item === 'eviolite' && target.canEvolve) defense *= 1.5;

  const base =
    Math.floor(
      Math.floor((Math.floor((2 * user.level) / 5 + 2) * Math.max(1, Math.floor(power)) * Math.floor(attack)) / Math.floor(defense)) / 50,
    ) + 2;

  let modifier = effectiveness;
  if (user.types.includes(type) || ['protean', 'libero'].includes(user.ability)) modifier *= user.ability === 'adaptability' ? 2 : 1.5;
  if (traits?.crit && !['battlearmor', 'shellarmor'].includes(foeAbility)) modifier *= 1.5;
  if (user.item === 'lifeorb') modifier *= 1.3;
  if (user.item === 'expertbelt' && effectiveness > 1) modifier *= 1.2;
  if (user.ability === 'tintedlens' && effectiveness < 1) modifier *= 2;
  if (user.ability === 'neuroforce' && effectiveness > 1) modifier *= 1.25;
  if (['filter', 'solidrock', 'prismarmor'].includes(foeAbility) && effectiveness > 1) modifier *= 0.75;
  if (foeAbility === 'icescales' && !physical) modifier *= 0.5;
  if (foeAbility === 'punkrock' && has('sound')) modifier *= 0.5;
  if (foeAbility === 'fluffy') modifier *= (has('contact') ? 0.5 : 1) * (type === 'fire' ? 2 : 1);

  // Skill Link and Loaded Dice raise the usual number of hits; three is the average otherwise.
  const hits = Array.isArray(traits?.hits)
    ? user.ability === 'skilllink' ? traits.hits[1] : user.item === 'loadeddice' ? 4 : 3
    : traits?.hits ?? 1;
  // Multiscale only softens the first hit of a full-HP target, so it is ignored over a whole fight.
  const roll = (r: number) => share(Math.max(1, Math.floor(Math.floor((base * r) / 100) * modifier)) * hits);
  return { min: roll(85), max: roll(100), effectiveness };
}
