import data from '../data/spawn-conditions.json';
import type { SpawnEntry } from '../types';

/** Conditions of time and weather, which need no more words. */
export const PLAIN_CONDITIONS = ['day', 'night', 'dawn', 'dusk', 'morning', 'clear', 'rain', 'storm', 'under', 'floor', 'dig', 'revive', 'uncommon'] as const;
export type PlainCondition = (typeof PLAIN_CONDITIONS)[number];
/** Conditions that name places, blocks or items. */
export const NAMED_CONDITIONS = ['in', 'at', 'also', 'more', 'morenight', 'near', 'need', 'fish', 'fishonly', 'fishno', 'fishrare', 'nature'] as const;
export type NamedCondition = (typeof NAMED_CONDITIONS)[number];
export const CONDITION_NOTES = ['firestone', 'skylight', 'cobweb', 'letters', 'bronzor', 'yanmega', 'origin', 'vivillon', 'flabebe', 'sixcolors', 'furfrou', 'zygarde', 'rockday', 'rocknight', 'rockdusk', 'meltan', 'tartapple', 'sweetapple', 'sinistea', 'runerigus', 'palafin', 'kingambit', 'gholdengo', 'stakes', 'poltchageist', 'sinistcha', 'porygon', 'porygonz'] as const;
export type ConditionNote = (typeof CONDITION_NOTES)[number];
export type MoonPhase = 'full' | 'new' | 'waninggibbous' | 'lastquarter' | 'waningcrescent' | 'waxingcrescent' | 'firstquarter' | 'waxinggibbous';

export type SpawnCondition =
  | [PlainCondition]
  | [NamedCondition, ...string[]]
  | ['y', number | null, number | null]
  | ['moon', ...MoonPhase[]]
  | ['morewhen', PlainCondition]
  | ['n', ConditionNote];

/** `name` is a biome the conditions are for, or a form. A form ending in "*" evolves into it. */
export interface ConditionGroup {
  name?: string;
  items: SpawnCondition[];
}

const { conditions, forms } = data as unknown as Record<'conditions' | 'forms', Record<string, ConditionGroup[]>>;

/** src/data/spawn-conditions.json tells what the texts in spawns.json mean, by the text. Undefined for one it does not know. */
export const getConditions = (entry: SpawnEntry): ConditionGroup[] | undefined => conditions[[entry.condition, ...(entry.conditions ?? [])].join('|')];
export const getFormConditions = (entry: SpawnEntry): ConditionGroup[] | undefined => (entry.forms ? forms[entry.forms] : []);
