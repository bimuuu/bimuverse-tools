import type { PageTab } from '../types';

/** What someone new should read first, in this order. The texts are in the translations under the same ids. */
export const GUIDE_FIRST = ['spawns', 'catching', 'type-chart', 'journey', 'basics', 'builds'] as const satisfies PageTab[];
/** For after that. */
export const GUIDE_LATER = ['evolution', 'held', 'training', 'upgrade', 'powers', 'raid'] as const satisfies PageTab[];

export type GuideFirst = (typeof GUIDE_FIRST)[number];
export type GuideLater = (typeof GUIDE_LATER)[number];
