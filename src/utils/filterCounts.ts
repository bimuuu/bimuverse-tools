export const GENERATIONS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;
export type Generation = (typeof GENERATIONS)[number];

/** How many entries each choice of each filter would leave. */
export type FilterCounts<K extends string> = Record<K, Record<string, number>>;

/** The entries that fit, and how many each choice would leave together with the other filters. An empty choice lets everything through. */
export function applyFilters<T, K extends string>(entries: T[], chosen: Record<K, string>, valuesOf: (entry: T) => Record<K, string[]>): { list: T[]; counts: FilterCounts<K> } {
  const names = Object.keys(chosen) as K[];
  const counts = Object.fromEntries(names.map((name) => [name, {}])) as FilterCounts<K>;
  const list = entries.filter((entry) => {
    const own = valuesOf(entry);
    const missed = names.filter((name) => chosen[name] && !own[name].includes(chosen[name]));
    for (const name of names) {
      if (missed.some((other) => other !== name)) continue;
      const left: Record<string, number> = counts[name];
      for (const value of own[name]) left[value] = (left[value] ?? 0) + 1;
    }
    return !missed.length;
  });
  return { list, counts };
}

/** Whether a choice would leave nothing; the chosen one can always be cleared. */
export const isDeadEnd = (chosen: string, counts: Record<string, number>, value: string) => chosen !== value && !counts[value];
