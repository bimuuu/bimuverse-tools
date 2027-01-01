export const GENERATIONS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;
export type Generation = (typeof GENERATIONS)[number];

/** How many entries each choice of each filter would leave. */
export type FilterCounts<K extends string> = Record<K, Record<string, number>>;

/** One choice, or several that must all fit. */
export type Chosen = string | readonly string[];

const toList = (chosen: Chosen) => (typeof chosen === 'string' ? (chosen ? [chosen] : []) : chosen);
/** What stays when another choice is pressed: one choice is replaced, of a pair the last one stays. */
const getKept = (chosen: Chosen) => (typeof chosen === 'string' ? [] : chosen.slice(-1));

/** The entries that fit, and how many each choice would leave together with the other filters. An empty choice lets everything through. */
export function applyFilters<T, K extends string>(entries: T[], chosen: Record<K, Chosen>, valuesOf: (entry: T) => Record<K, string[]>): { list: T[]; counts: FilterCounts<K> } {
  const names = Object.keys(chosen) as K[];
  const counts = Object.fromEntries(names.map((name) => [name, {}])) as FilterCounts<K>;
  const list = entries.filter((entry) => {
    const own = valuesOf(entry);
    const missed = names.filter((name) => !toList(chosen[name]).every((value) => own[name].includes(value)));
    for (const name of names) {
      if (missed.some((other) => other !== name) || !getKept(chosen[name]).every((value) => own[name].includes(value))) continue;
      const left: Record<string, number> = counts[name];
      for (const value of own[name]) left[value] = (left[value] ?? 0) + 1;
    }
    return !missed.length;
  });
  return { list, counts };
}

/** Whether a choice would leave nothing; what is chosen can always be cleared. */
export const isDeadEnd = (chosen: Chosen, counts: Record<string, number>, value: string) => !toList(chosen).includes(value) && !counts[value];
