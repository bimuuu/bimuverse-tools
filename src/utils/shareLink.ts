import type { PageTab, Region, TrainerMode } from '../types';
import { getAddress, readAddress, readAddressLanguage } from './address';
import { writeHunt, type HuntWish } from './hunt';
import { writeSelection, type BuildsSelection } from './team';

/**
 * Short links for the copy buttons, e.g. "builds/?b=445_6_9&v=hk-brock" for "builds/?team=445_6_9&trainer=hell-mode-kanto-brock".
 * The first ones had no page in front of the "?".
 * They are in chats for good: names and codes may be added here, but never changed.
 */
const PAGES: { tab: PageTab; names: Record<string, string> }[] = [
  // The first one marks the page.
  { tab: 'builds', names: { b: 'team', v: 'trainer', l: 'level', f: 'foes' } },
  { tab: 'hunt', names: { h: 'list' } },
];

const MODES: Record<string, TrainerMode> = { d: 'default', t: 'tough-gyms', h: 'hell-mode', tt: 'tough-triples', ht: 'hell-mode-triples' };
const REGIONS: Record<string, Region> = { k: 'kanto', j: 'johto', h: 'hoenn', s: 'sinnoh' };
/** Short codes with the start of the trainer ids they stand for. */
const TRAINERS = Object.entries(MODES).flatMap(([m, mode]) => Object.entries(REGIONS).map(([r, region]) => [`${m}${r}-`, `${mode}-${region}-`]));

/** Puts one start in place of another. An id that has neither stays as it is. */
function swapStart(id: string, from: 0 | 1, to: 0 | 1): string {
  const pair = TRAINERS.find((starts) => id.startsWith(starts[from]));
  return pair ? pair[to] + id.slice(pair[from].length) : id;
}

function shorten(tab: PageTab, full: URLSearchParams): string {
  const params = new URLSearchParams();
  for (const [short, name] of Object.entries(PAGES.find((page) => page.tab === tab)!.names)) {
    const value = full.get(name);
    if (value) params.set(short, name === 'trainer' ? swapStart(value, 1, 0) : value);
  }
  return window.location.origin + getAddress(tab, readAddressLanguage(), params);
}

/** The team and its opponent, without the open Pokémon and the plan, which only mean something to the sender. */
export function getTeamLink(selection: BuildsSelection): string {
  const params = new URLSearchParams();
  writeSelection(params, { ...selection, slot: null, planId: undefined });
  return shorten('builds', params);
}

/** What to hunt, without what the sender caught and the biomes they do not have near. */
export function getHuntLink(list: HuntWish[]): string {
  const params = new URLSearchParams();
  writeHunt(params, { list, got: [], skip: [] });
  return shorten('hunt', params);
}

/** The full address behind a short one, or null for any other. */
export function expandLink(place: { pathname: string; search: string }): string | null {
  const short = new URLSearchParams(place.search);
  if (short.has('tab')) return null;
  const here = readAddress(place).get('tab');
  const page = PAGES.find(({ tab, names }) => (here === tab || here === 'spawns') && short.has(Object.keys(names)[0]));
  if (!page) return null;
  const params = new URLSearchParams({ tab: page.tab });
  for (const [name, full] of Object.entries(page.names)) {
    const value = short.get(name);
    if (value) params.set(full, full === 'trainer' ? swapStart(value, 0, 1) : value);
  }
  return `?${params}`;
}
