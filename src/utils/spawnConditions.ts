import chances from '../data/place-chances.json';
import formChances from '../data/form-chances.json';
import data from '../data/spawn-conditions.json';
import type { SpawnEntry } from '../types';
import { getRegionName } from './formNames';

/** Conditions of time and weather, which need no more words. */
export const PLAIN_CONDITIONS = ['day', 'night', 'dawn', 'dusk', 'morning', 'clear', 'rain', 'storm', 'under', 'floor', 'dig', 'revive', 'uncommon'] as const;
export type PlainCondition = (typeof PLAIN_CONDITIONS)[number];
/** Conditions that name places, blocks or items. */
export const NAMED_CONDITIONS = ['in', 'at', 'also', 'more', 'morenight', 'near', 'need', 'fish', 'fishonly', 'fishno', 'fishrare', 'nature'] as const;
export type NamedCondition = (typeof NAMED_CONDITIONS)[number];
export const CONDITION_NOTES = ['firestone', 'skylight', 'cobweb', 'letters', 'bronzor', 'alolarattata', 'yanmega', 'origin', 'vivillon', 'flabebe', 'sixcolors', 'furfrou', 'zygarde', 'rockday', 'rocknight', 'rockdusk', 'meltan', 'tartapple', 'sweetapple', 'sinistea', 'runerigus', 'alphaherd', 'palafin', 'kingambit', 'gholdengo', 'stakes', 'poltchageist', 'sinistcha', 'porygon', 'porygonz'] as const;
export type ConditionNote = (typeof CONDITION_NOTES)[number];
export type MoonPhase = 'full' | 'new' | 'waninggibbous' | 'lastquarter' | 'waningcrescent' | 'waxingcrescent' | 'firstquarter' | 'waxinggibbous';

export type SpawnCondition =
  | [PlainCondition]
  | [NamedCondition, ...string[]]
  | ['y', number | null, number | null]
  | ['moon', ...MoonPhase[]]
  | ['morewhen', PlainCondition]
  | ['n', ConditionNote];

/** `name` is what the conditions are for: biomes (" @open" after them: not under cover), "open", "outside" structures, or a form. A form ending in "*" evolves into it. */
export interface ConditionGroup {
  name?: string;
  items: SpawnCondition[];
}

const { conditions, forms } = data as unknown as Record<'conditions' | 'forms', Record<string, ConditionGroup[]>>;

type Chances = Record<string, number[]>;
const formsByDex = formChances as Record<string, Record<string, { here?: number; at?: Chances }>>;

/** How often one spawn is this form at its best ordinary spot in the biomes the card names. */
export const getFormChance = (dexId: number | null, form: string): number | undefined => formsByDex[String(dexId)]?.[form]?.here;

/** How often one spawn is this Pokémon (or this form of it) at the best spot of a place, and at the best ordinary spot when that is lower. */
export function getPlaceChance(dexId: number | null, place: string, form?: string): { here: number; usual?: number } | undefined {
  const places = form ? formsByDex[String(dexId)]?.[form]?.at : (chances as Record<string, Chances>)[String(dexId)];
  const [here, usual] = places?.[place] ?? [];
  return here === undefined ? undefined : { here, usual: usual !== undefined && here > usual * 1.05 ? usual : undefined };
}

/** src/data/spawn-conditions.json tells what the texts in spawns.json mean, by the text. Undefined for one it does not know. */
export const getConditions = (entry: SpawnEntry): ConditionGroup[] | undefined => conditions[[entry.condition, ...(entry.conditions ?? [])].join('|')];
export const getFormConditions = (entry: SpawnEntry): ConditionGroup[] | undefined => (entry.forms ? forms[entry.forms] : []);

const plain = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
/** Where one form is found, by its label ("Alola", "Blue-Striped", "Belle"); undefined when nothing is known. */
export function getFormPlace(entry: SpawnEntry, label: string): ConditionGroup | undefined {
  const names = [plain(getRegionName(label) ?? label), `cosplay${plain(label)}`, plain(label).replace(/striped$/, '')];
  return getFormConditions(entry)?.find(({ name }) => name && names.includes(plain(name)));
}
