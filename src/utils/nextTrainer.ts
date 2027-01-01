import type { JourneyData } from '../types';
import { getLevelCap, type JourneySelection } from './journey';
import { useJourney } from './pokemonDetails';
import { findNextTrainer, getResume, type NextTrainer } from './resume';
import { useSteps } from './start';

/** The trainer who is next on the player's journey, if there is any progress. */
export function useNextTrainer(journey: JourneySelection): { next?: NextTrainer; loading: boolean; data: JourneyData | null } {
  const { data, failed } = useJourney();
  const resume = getResume(journey, useSteps());
  const next = (data && findNextTrainer(data, journey.mode, resume)) ?? undefined;
  return { next, loading: resume?.kind === 'trainer' && !data && !failed, data };
}

/** The highest level the player can use now. Undefined without progress, and while `loading`. */
export function useLevelCap(journey: JourneySelection): { cap?: number; loading: boolean } {
  const { data, failed } = useJourney();
  return { cap: (data && getLevelCap(data, journey)) ?? undefined, loading: !data && !failed && Object.values(journey.beaten).some(Boolean) };
}
