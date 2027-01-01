import type { PokemonType, SpecialForm } from '../types';
import { getFusedOrigins } from './fusions';
import { getSpecialForms } from './specialForms';

/** Powers that need an item of the trainer and a button in battle. What Tera does to types and damage is on the Upgrade page. */
export const POWERS = ['mega', 'dynamax', 'zmove', 'tera'] as const;
export type PowerId = (typeof POWERS)[number];

export interface PowerItem {
  id: string;
  name: string;
}
export interface PowerPlace {
  id: string;
  en: string;
  th?: string;
}
interface PowerStep {
  items: PowerItem[];
  places: PowerPlace[];
}

/** Id of an item of Mega Showdown from its name, e.g. "Charizardite X". */
const toItem = (name: string): PowerItem => ({ id: `mega_showdown:${name.toLowerCase().replace(/[ -]/g, '_')}`, name });
const step = (items: string[] = [], places: PowerPlace[] = []): PowerStep => ({ items: items.map(toItem), places });

/** What to get before the battle. The texts stand in the same order in the translations. */
export const POWER_STEPS: Record<PowerId, PowerStep[]> = {
  mega: [
    step(['Keystone', 'Mega Bracelet'], [{ id: 'megaroid', en: 'Megaroid' }]),
    step(['Mega Stone'], [{ id: 'mega-site', en: 'Mega Site' }]),
    step(),
  ],
  dynamax: [
    step(['Wishing Star', 'Dynamax Band'], [{ id: 'wishing-weald', en: 'Wishing Weald' }]),
    step(['Max Mushroom', 'Power Spot']),
    step(['Max Soup', 'Sweet Max Soup']),
  ],
  zmove: [
    step(['Light Sparkling Stone', 'Z-Ring'], [{ id: 'archaeological-site', en: 'Archaeological Site', th: 'แหล่งขุดค้น' }]),
    step(['Blank-Z'], [{ id: 'dawn-tower', en: 'Dawn Tower' }, { id: 'dusk-tower', en: 'Dusk Tower' }, { id: 'observatory', en: 'Observatory', th: 'หอดูดาว' }]),
    step(),
  ],
  tera: [step(['Tera Orb']), step(), step()],
};
// This one is not called by its id.
POWER_STEPS.zmove[0].items[0].id = 'mega_showdown:sparkling_stone_light';

const TYPE_CRYSTALS: Record<PokemonType, string> = {
  normal: 'Normalium-Z', fire: 'Firium-Z', water: 'Waterium-Z', electric: 'Electrium-Z', grass: 'Grassium-Z', ice: 'Icium-Z',
  fighting: 'Fightinium-Z', poison: 'Poisonium-Z', ground: 'Groundium-Z', flying: 'Flyinium-Z', psychic: 'Psychium-Z', bug: 'Buginium-Z',
  rock: 'Rockium-Z', ghost: 'Ghostium-Z', dragon: 'Dragonium-Z', dark: 'Darkinium-Z', steel: 'Steelium-Z', fairy: 'Fairium-Z',
};
export const getTypeCrystal = (type: PokemonType): PowerItem => toItem(TYPE_CRYSTALS[type]);

export const getTeraShard = (type: PokemonType): PowerItem => toItem(`${type[0].toUpperCase()}${type.slice(1)} Tera Shard`);

const NO_DYNAMAX = [888, 889, 890];
const REGIONAL = /^(alola|galar|hisui|paldea)/i;
const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

/** The power a form is reached with; Primal needs no steps of its own, Ultra comes with a Z-Crystal. */
export const getFormPower = (form: Pick<SpecialForm, 'kind' | 'item'>): PowerId => (form.kind === 'gmax' ? 'dynamax' : form.item?.endsWith('-Z') ? 'zmove' : 'mega');

/** What gives a Pokémon its Gigantamax form. */
export const getSoup = (species: string): string => (species === 'Urshifu' ? 'Sweet Max Soup' : 'Max Soup');

/** One thing a Pokémon can do with a power. */
export interface PowerUse {
  /** What it turns into, or the move it gets. */
  result: string;
  /** What it holds or eats. */
  item?: PowerItem;
  /** Move it has to know. */
  move?: string;
  /** Type its attack must have. */
  type?: PokemonType;
}

/** The forms it can turn from, e.g. "Complete" or "Dusk Mane / Dawn Wings". */
const getOrigins = (dexId: number, label: string): string => {
  const fused = getFusedOrigins(dexId, label).map((f) => f.label);
  return (fused.length ? fused : [label]).map((x) => x.replace(/-/g, ' ')).join(' / ');
};

/** What a Pokémon of its own can do with a power; a Dynamax without a form of its own and Z-Moves by type come on top. */
export function getPowerUses(power: PowerId, dexId: number, form?: string): PowerUse[] {
  const special = getSpecialForms(dexId);
  if (!special || power === 'tera') return [];
  const regional = REGIONAL.test(form ?? '');
  if (power === 'zmove')
    return special.zMoves
      .filter((z) => (z.onlyForms ? form && z.onlyForms.some((label) => plain(label) === plain(special.name + form)) : !regional))
      .map((z) => ({ result: z.name, item: toItem(z.item), move: z.from }));
  if (regional) return [];
  if (power === 'mega')
    return special.forms
      .filter((f) => f.kind !== 'gmax' && (f.item || f.move))
      .map((f) => ({ result: f.base ? `${f.label} (${getOrigins(dexId, f.base.label)})` : f.label, item: f.item ? toItem(f.item) : undefined, move: f.move }));
  const gmax = special.forms.filter((f) => f.kind === 'gmax');
  const variant = (f: SpecialForm) => f.label.match(/\((.+)\)/)?.[1];
  const own = gmax.filter((f) => variant(f) && form && plain(variant(f)!) === plain(form));
  return (own.length ? own : gmax.filter((f) => !variant(f))).map((f) => ({
    result: f.gmaxMove?.name ?? f.label,
    item: toItem(getSoup(special.name)),
    type: f.gmaxMove?.type,
  }));
}

export const canDynamax = (dexId: number): boolean => !NO_DYNAMAX.includes(dexId);
