import { createContext, useCallback, useContext, useMemo } from 'react';
import type { PageTab, PokemonType } from '../types';
import { ALL_TYPES } from './typeEffectiveness';

/** Search text and filters per page. They live in the app, so they survive a change of page and are part of the link. */
export type PageFilters = Partial<Record<PageTab, Record<string, string>>>;

const FILTERS: Partial<Record<PageTab, string[]>> = {
  spawns: ['q', 'rarity', 'gen', 'condition', 'type', 'category'],
  dex: ['q', 'set', 'show', 'gen', 'type', 'sort', 'tap'],
  forms: ['q', 'kind', 'gen', 'type'],
  powers: ['power'],
  basics: ['topic'],
  tools: ['view'],
  cards: ['view'],
  legendary: ['q', 'way', 'region'],
  shiny: ['way', 'again'],
  raid: ['q'],
  drops: ['q', 'group', 'way'],
  items: ['q', 'group', 'way'],
  // "for" is the Pokémon or item whose link led there.
  biomes: ['q', 'area', 'for'],
  places: ['q', 'area', 'want', 'for'],
  berries: ['q', 'use', 'way'],
  moves: ['q', 'goal', 'type', 'category', 'priority', 'sort'],
  abilities: ['q', 'goal'],
  held: ['q', 'goal'],
  start: ['group'],
  help: ['view', 'q', 'group', 'open'],
  ride: ['q', 'way', 'easy', 'group', 'sort'],
  fossils: ['view', 'have'],
  alphas: ['view', 'q', 'category', 'area', 'type', 'lv'],
  upgrade: ['pokemon', 'form', 'set', 'goal', 'up', 'down', 'stat', 'iv', 'ability', 'type', 'who'],
  plans: ['show'],
  counters: ['pokemon', 'form', 'alpha', 'level', 'trainer', 'slot', 'limit', 'show'],
  'type-chart': ['types', 'mode', 'from'],
};

export function readFilters(tab: PageTab, params: URLSearchParams): Record<string, string> {
  return Object.fromEntries((FILTERS[tab] ?? []).flatMap((name) => (params.get(name) ? [[name, params.get(name)!]] : [])));
}

export function writeFilters(tab: PageTab, params: URLSearchParams, filters: PageFilters): void {
  for (const name of FILTERS[tab] ?? []) {
    const value = filters[tab]?.[name];
    if (value) params.set(name, value);
  }
}

export const FiltersContext = createContext<{ filters: PageFilters; setFilter: (tab: PageTab, name: string, value: string) => void }>({
  filters: {},
  setFilter: () => undefined,
});

/** One filter of a page. A value from a link that is not in `allowed` counts as not set. */
export function useFilter<T extends string = string>(tab: PageTab, name: string, allowed?: readonly T[]): [T | '', (value: T | '') => void] {
  const { filters, setFilter } = useContext(FiltersContext);
  const value = (filters[tab]?.[name] ?? '') as T | '';
  const set = useCallback((next: T | '') => setFilter(tab, name, next), [setFilter, tab, name]);
  return [!value || !allowed || allowed.includes(value) ? value : '', set];
}

/** "fire" or "fire.flying", as in the address. */
export const parseTypePair = (text: string): PokemonType[] => [...new Set(text.split('.'))].filter((type): type is PokemonType => ALL_TYPES.includes(type as PokemonType)).slice(0, 2);

/** The filter "type" of a page where a Pokémon can be found by both of its types. */
export function useTypePair(tab: PageTab): [PokemonType[], (value: PokemonType[]) => void] {
  const [text, setText] = useFilter(tab, 'type');
  const types = useMemo(() => parseTypePair(text), [text]);
  const set = useCallback((value: PokemonType[]) => setText(value.join('.')), [setText]);
  return [types, set];
}
