import { useEffect, useState } from 'react';
import type { Region, TrainerEntry, TrainerMode, TrainersDataset } from '../types';
import { MODES, REGIONS } from './journey';

// The teams of each mode are a file of their own, see vite.config.ts. Only what is looked at is loaded.
const files: Record<TrainerMode, () => Promise<{ default: TrainerEntry[] }>> = {
  default: () => import('virtual:trainers/default'),
  'tough-gyms': () => import('virtual:trainers/tough-gyms'),
  'hell-mode': () => import('virtual:trainers/hell-mode'),
  'tough-triples': () => import('virtual:trainers/tough-triples'),
  'hell-mode-triples': () => import('virtual:trainers/hell-mode-triples'),
};

/** Replaced, not changed, when a mode arrives, so that it can be told apart. */
let loaded: TrainersDataset = {};

export async function loadTrainers(mode: TrainerMode): Promise<void> {
  if (loaded[mode]) return;
  const teams = (await files[mode]()).default;
  if (!loaded[mode]) loaded = { ...loaded, [mode]: teams };
}

/** The mode and region an id like "hell-mode-kanto-brock" starts with. Undefined for anything else. */
export function readTrainerId(id: string | undefined): { mode: TrainerMode; region: Region } | undefined {
  for (const mode of MODES) for (const region of REGIONS) if (id?.startsWith(`${mode}-${region}-`)) return { mode, region };
  return undefined;
}

/** The same trainer in another mode. */
export const inMode = (id: string, from: TrainerMode, to: TrainerMode): string => to + id.slice(from.length);

interface Trainers {
  /** Every mode loaded so far. */
  data: TrainersDataset;
  /** Some of the modes asked for are not there yet. */
  waiting: boolean;
  failed: boolean;
}

export function useTrainers(modes: readonly (TrainerMode | undefined)[]): Trainers {
  const missing = [...new Set(modes)].filter((mode) => mode && !loaded[mode]).join(' ');
  const [, redraw] = useState(loaded);
  const [failed, setFailed] = useState('');
  useEffect(() => {
    if (!missing) return;
    let active = true;
    setFailed('');
    Promise.all(missing.split(' ').map((mode) => loadTrainers(mode as TrainerMode))).then(
      () => active && redraw(loaded),
      () => active && setFailed(missing),
    );
    return () => {
      active = false;
    };
  }, [missing]);
  return { data: loaded, waiting: missing !== '', failed: missing !== '' && failed === missing };
}

export const findTrainer = (data: TrainersDataset, id: string | undefined): TrainerEntry | undefined => {
  const from = readTrainerId(id);
  return from && data[from.mode]?.find((trainer) => trainer.id === id);
};
