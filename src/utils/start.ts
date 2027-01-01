import type { StartData, StartFight, Starter } from '../types';

export type StartStep = 'pick' | 'carry' | 'balls' | 'catch' | 'village' | 'train';
export const START_STEPS: StartStep[] = ['pick', 'carry', 'balls', 'catch', 'village', 'train'];

/** Parts of the page that other pages lead to. */
export type StartPart = 'pick' | 'steps' | 'early';

export type Ease = 'easy' | 'medium' | 'hard';

export const countBeaten = (gyms: StartFight[]) => gyms.reduce((sum, [, beaten]) => sum + beaten, 0);
export const getEase = (share: number): Ease => (share >= 0.6 ? 'easy' : share >= 0.42 ? 'medium' : 'hard');
/** Wins less than half of the gym. */
export const isHard = (fight: StartFight, team: number) => fight[1] < team / 2;

export interface StarterEntry {
  starter: Starter;
  group: string;
}

/** The starters of a group, or those that get furthest. */
export function getStarters(data: StartData, group: string, count = 6): StarterEntry[] {
  const all = data.groups.flatMap((g) => g.starters.map((starter) => ({ starter, group: g.id })));
  if (data.groups.some((g) => g.id === group)) return all.filter((s) => s.group === group);
  return all
    .sort((a, b) => countBeaten(b.starter.gyms) - countBeaten(a.starter.gyms))
    .filter((s, i, list) => list.findIndex((other) => other.starter.dex === s.starter.dex) === i)
    .slice(0, count);
}

const KEY = 'bimuverse-start';

export const parseSteps = (saved: unknown): StartStep[] => (Array.isArray(saved) ? START_STEPS.filter((step) => saved.includes(step)) : []);

export function readSteps(): StartStep[] {
  try {
    return parseSteps(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
  } catch {
    return []; // unreadable: start over
  }
}

export function saveSteps(steps: StartStep[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(steps));
  } catch {
    // storage is unavailable: ticks last for this visit
  }
}
