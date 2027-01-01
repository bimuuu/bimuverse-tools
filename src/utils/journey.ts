import type { JourneyData, Region, TrainerMode } from '../types';

export const REGIONS: Region[] = ['kanto', 'johto', 'hoenn', 'sinnoh'];
export const MODES: TrainerMode[] = ['default', 'tough-gyms', 'hell-mode', 'tough-triples', 'hell-mode-triples'];

export interface JourneySelection {
  region: Region;
  mode: TrainerMode;
  /** Trainers beaten in each region. They come in a fixed order, so a count is enough. */
  beaten: Partial<Record<Region, number>>;
  /** The visitor's own choices, while a link shows something else. */
  own?: Partial<Pick<JourneySelection, 'region' | 'mode'>>;
}

/** Item id, or bare name, behind a reward such as "Boulder Badge (Brock)". */
export function getRewardItem(name: string, region: Region): string {
  if (/ Badges$/.test(name)) return `cobbleversebadges:${region}_badge_box`;
  const plain = name.replace(/ \(.*\)$/, '').toLowerCase().replace(/ /g, '_');
  if (plain.endsWith('_badge')) return `cobbleversebadges:${region}_${plain}`;
  if (plain.endsWith('_trophy')) return `cobbleversebadges:${plain}`;
  return plain;
}

/** Regions open one after another, so those before the given one are done. */
export function withProgress(journey: JourneySelection, region: Region, count: number, total: number): JourneySelection {
  const at = REGIONS.indexOf(region);
  const before = Object.fromEntries(REGIONS.slice(0, at).map((r) => [r, total]));
  return { ...journey, region: (count >= total && REGIONS[at + 1]) || region, beaten: { ...journey.beaten, ...before, [region]: count } };
}

/** Highest level of use so far: the cap of the furthest trainer that is next, or 100 once a region is done. Null without progress. */
export function getLevelCap({ regions }: JourneyData, { mode, beaten }: JourneySelection): number | null {
  const caps = regions.flatMap(({ id, caps }) => (beaten[id] ? [caps[mode][beaten[id]] ?? 100] : []));
  return caps.length ? Math.max(...caps) : null;
}

const KEY = 'bimuverse-journey';

/** Only what makes sense of something saved. */
export function parseJourney(x: unknown): JourneySelection {
  const { region, mode, beaten: counts } = (x ?? {}) as Partial<JourneySelection>;
  const beaten: JourneySelection['beaten'] = {};
  for (const r of REGIONS) {
    const n = Number(counts?.[r]);
    if (Number.isInteger(n) && n > 0) beaten[r] = Math.min(n, 13);
  }
  return { region: REGIONS.includes(region!) ? region! : 'kanto', mode: MODES.includes(mode!) ? mode! : 'default', beaten };
}

function loadJourney(): JourneySelection {
  try {
    return parseJourney(JSON.parse(localStorage.getItem(KEY) ?? '{}'));
  } catch {
    return parseJourney({}); // unreadable: start over
  }
}

/** The link decides what is shown; progress is always the visitor's own. */
export function readJourney(params: URLSearchParams): JourneySelection {
  const saved = loadJourney();
  const shared = params.get('tab') === 'journey' && params.has('region');
  if (!shared) return saved;
  const linked = parseJourney({ region: params.get('region'), mode: params.get('mode'), beaten: saved.beaten });
  const { region, mode } = saved;
  return region === linked.region && mode === linked.mode ? linked : { ...linked, own: { region, mode } };
}

/** What the visitor picks is theirs from then on, also on a page from a link. */
export function pickJourney(current: JourneySelection, next: JourneySelection): JourneySelection {
  const { own } = current;
  if (!own) return next;
  return { ...next, own: { region: next.region === current.region ? own.region : undefined, mode: next.mode === current.mode ? own.mode : undefined } };
}

/** Away from the page a link opened, everything follows the visitor's own choices. */
export const leaveLink = ({ own, region, mode, beaten }: JourneySelection): JourneySelection => ({ region: own?.region ?? region, mode: own?.mode ?? mode, beaten });

/** Takes over progress and mode from another tab. The region stays: it is what this tab looks at. */
export function syncJourney(current: JourneySelection): JourneySelection {
  const saved = loadJourney();
  const mine = leaveLink(current);
  const same = saved.mode === mine.mode && REGIONS.every((r) => (saved.beaten[r] ?? 0) === (mine.beaten[r] ?? 0));
  if (same) return current; // saving again would go back and forth between the tabs
  const { own } = current;
  return own?.mode ? { ...current, beaten: saved.beaten, own: { ...own, mode: saved.mode } } : { ...current, beaten: saved.beaten, mode: saved.mode };
}

export function saveJourney(selection: JourneySelection): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(leaveLink(selection)));
  } catch {
    // storage is unavailable: progress lasts for this visit
  }
}
