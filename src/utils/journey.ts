import type { Region, TrainerMode } from '../types';

export const REGIONS: Region[] = ['kanto', 'johto', 'hoenn', 'sinnoh'];
export const MODES: TrainerMode[] = ['default', 'tough-gyms', 'hell-mode', 'tough-triples', 'hell-mode-triples'];

export interface JourneySelection {
  region: Region;
  mode: TrainerMode;
  /** Trainers beaten in each region. They come in a fixed order, so a count is enough. */
  beaten: Partial<Record<Region, number>>;
}

const KEY = 'bimuverse-journey';

/** The link decides what is shown; progress is always the visitor's own. */
export function readJourney(params: URLSearchParams): JourneySelection {
  let saved: Partial<JourneySelection> = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {};
  } catch {
    // unreadable: start over
  }
  const shared = params.get('tab') === 'journey' && params.has('region');
  const region = (shared ? params.get('region') : saved.region) as Region;
  const mode = (shared ? params.get('mode') : saved.mode) as TrainerMode;
  const beaten: JourneySelection['beaten'] = {};
  for (const r of REGIONS) {
    const n = Number(saved.beaten?.[r]);
    if (Number.isInteger(n) && n > 0) beaten[r] = Math.min(n, 13);
  }
  return { region: REGIONS.includes(region) ? region : 'kanto', mode: MODES.includes(mode) ? mode : 'default', beaten };
}

export function saveJourney(selection: JourneySelection): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(selection));
  } catch {
    // storage is unavailable: progress lasts for this visit
  }
}
