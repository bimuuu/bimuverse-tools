import type { JourneyData, Region, TrainerMode } from '../types';
import { REGIONS, type JourneySelection } from './journey';
import { START_STEPS, type StartStep } from './start';

/** Gym leaders, Elite Four and champion of a region. */
export const REGION_TRAINERS = 13;

/** What comes next, from the progress saved on the First day and Journey pages. */
export type Resume = { kind: 'step'; step: StartStep; done: number } | { kind: 'trainer'; region: Region; done: number };

export function getResume({ region, beaten }: JourneySelection, steps: StartStep[]): Resume | null {
  if (!Object.values(beaten).some(Boolean)) {
    if (!steps.length) return null;
    const step = START_STEPS.find((s) => !steps.includes(s));
    return step ? { kind: 'step', step, done: steps.length } : { kind: 'trainer', region: 'kanto', done: 0 };
  }
  const next = REGIONS.slice(REGIONS.indexOf(region)).find((r) => (beaten[r] ?? 0) < REGION_TRAINERS);
  return next ? { kind: 'trainer', region: next, done: beaten[next] ?? 0 } : null;
}

export const getResumeKey = (resume: Resume) => (resume.kind === 'step' ? `start/${resume.step}` : `${resume.region}/${resume.done}`);

/** The id trainers.json gives, so that the teams need not be loaded for it. */
export const getTrainerId = (mode: TrainerMode, region: Region, name: string) =>
  `${mode}-${region}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

export interface NextTrainer {
  id: string;
  name: string;
  region: Region;
  /** Place in the region, from 1. */
  order: number;
  mode: TrainerMode;
  /** Highest level in the team. */
  level: number;
}

/** The trainer a resume leads to, or null if it leads elsewhere. */
export function findNextTrainer({ regions }: Pick<JourneyData, 'regions'>, mode: TrainerMode, resume: Resume | null): NextTrainer | null {
  if (resume?.kind !== 'trainer') return null;
  const { region, done } = resume;
  const { stops, levels } = regions.find(({ id }) => id === region)!;
  const { name } = stops[done];
  return { id: getTrainerId(mode, region, name), name, region, order: done + 1, mode, level: levels[mode][done] };
}

/** The progress once the trainer a resume leads to is beaten. */
export const beatNext = (journey: JourneySelection, { region, done }: Extract<Resume, { kind: 'trainer' }>): JourneySelection => ({
  ...journey,
  region,
  beaten: { ...journey.beaten, [region]: done + 1 },
});

const KEY = 'bimuverse-resume-hidden';

/** Hidden until there is something new to go on with. */
export function readHiddenResume(): string {
  try {
    return localStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
}

export function hideResume(key: string): void {
  try {
    localStorage.setItem(KEY, key);
  } catch {
    // storage is unavailable: hidden for this visit
  }
}
