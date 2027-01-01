import { createSavedList } from './savedList';

const LEVEL_ONLY = 'level-only';
const choice = createSavedList('bimuverse-moves', (x): x is typeof LEVEL_ONLY => x === LEVEL_ONLY, 1);

/** The player has no TMs or egg moves yet, so sets only use moves learned by leveling up. The same on every page that suggests a fight. */
export const useLevelMovesOnly = (): boolean => choice.use().length > 0;
export const readLevelMovesOnly = (): boolean => choice.get().length > 0;
export const saveLevelMovesOnly = (only: boolean): void => choice.set(only ? [LEVEL_ONLY] : []);
