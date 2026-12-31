import type { BaseStats, PokemonDetailForm, PokemonType } from '../types';
import { STATS } from './breeding';
import type { Build } from './buildAdvisor';
import { NATURES, type Nature } from './damage';
import { DYNAMAX_LEVELS, SHARDS_NEEDED } from './upgradeRules';

export type UpgradeStat = Exclude<keyof BaseStats, 'bst'>;
export type UpgradeGoal = 'nature' | 'iv' | 'ability' | 'tera' | 'dynamax' | 'gmax';
export const UPGRADE_GOALS: UpgradeGoal[] = ['nature', 'iv', 'ability', 'tera', 'dynamax', 'gmax'];
export const ABILITY_WISHES = ['other', 'hidden', 'back'] as const;
export type AbilityWish = (typeof ABILITY_WISHES)[number];

/** HP is never part of a nature. */
export const NATURE_STATS = STATS.filter((s) => s !== 'hp') as UpgradeStat[];
const CAPS: Record<string, string> = { hp: 'hp', atk: 'attack', def: 'defence', spa: 'special_attack', spd: 'special_defence', spe: 'speed' };

export interface UpgradeChoice {
  goal: UpgradeGoal | '';
  /** Stats of the nature; "none" for one that changes nothing. */
  up: string;
  down: string;
  stat: string;
  zero: boolean;
  wish: AbilityWish | '';
  type: PokemonType | 'stellar' | '';
  urshifu: boolean;
}

export const NO_CHOICE: UpgradeChoice = { goal: '', up: '', down: '', stat: '', zero: false, wish: '', type: '', urshifu: false };

/** Ogerpon and Terapagos keep their Tera type. */
export const NO_TERA_CHANGE = [1017, 1024];

/** The set of the Builds page that led to the Upgrade page. It may be tailored to an opponent. */
export interface UpgradeSource {
  dexId: number;
  form?: string;
  set: number;
  build: Build;
}

/** The choices as filters of the Upgrade page. */
export function toUpgradeFilters(choice: Partial<UpgradeChoice>, source?: Pick<UpgradeSource, 'dexId' | 'form' | 'set'>): Record<string, string> {
  const c = { ...NO_CHOICE, ...choice };
  const pokemon = source && { pokemon: String(source.dexId), form: source.form ?? '', set: String(source.set) };
  return { ...pokemon, goal: c.goal, up: c.up, down: c.down, stat: c.stat, iv: c.zero ? '0' : '', ability: c.wish, type: c.type, who: c.urshifu ? 'urshifu' : '' };
}

/** How a Pokémon without this ability gets it: "" where that depends on the one it has, null where it always has it. */
export function getAbilityWish({ abilities, hidden }: PokemonDetailForm, wanted: string): AbilityWish | '' | null {
  const normal = abilities.filter((a) => !hidden.includes(a));
  if (new Set([...normal, ...hidden]).size < 2) return null;
  if (hidden.includes(wanted)) return 'hidden';
  if (normal.length < 2) return 'back';
  return hidden.length ? '' : 'other';
}

export interface UpgradeAnswer {
  /** Item to use, and how many. */
  item: string;
  count: number;
  /** Items a battle asks for on top. */
  battle: string[];
  nature?: string;
}

/** Mint that gives the stats of a nature; one does for all natures that change nothing. */
export const getMint = ({ name, up }: Nature) => `cobblemon:${up ? name.toLowerCase() : 'serious'}_mint`;

/** What to use; undefined while a choice is still open. */
export function getUpgrade(c: UpgradeChoice): UpgradeAnswer | undefined {
  const use = (item: string, count = 1, battle: string[] = []) => ({ item, count, battle });
  switch (c.goal) {
    case 'nature': {
      if (c.up === 'none') return { ...use(getMint(NATURES.serious)), nature: 'Serious' };
      const nature = Object.values(NATURES).find((n) => n.up && n.up === c.up && n.down === c.down);
      return nature && { ...use(getMint(nature)), nature: nature.name };
    }
    case 'iv':
      return use(`obc:bottle_cap_${CAPS[c.stat] ?? 'gold'}${c.zero ? '_withered' : ''}`);
    case 'ability':
      return c.wish ? use(c.wish === 'other' ? 'cobblemon:ability_capsule' : 'cobblemon:ability_patch') : undefined;
    case 'tera':
      return c.type ? use(`mega_showdown:${c.type}_tera_shard`, SHARDS_NEEDED, ['mega_showdown:tera_orb']) : undefined;
    case 'dynamax':
      return use('mega_showdown:dynamax_candy', DYNAMAX_LEVELS, ['mega_showdown:dynamax_band', 'mega_showdown:power_spot']);
    case 'gmax':
      return use(c.urshifu ? 'mega_showdown:sweet_max_soup' : 'mega_showdown:max_soup', 1, ['mega_showdown:dynamax_band', 'mega_showdown:power_spot']);
    default:
      return undefined;
  }
}
