import { createSavedList } from './savedList';
import { RARITY_LIMITS, type RarityLimit } from './teamAdvisor';

const USUAL: RarityLimit = 'Ultra-Rare';
const choice = createSavedList('bimuverse-rarity', (x): x is RarityLimit => RARITY_LIMITS.includes(x as RarityLimit), 1);

/** How rare a suggested Pokémon may be. The same on every page that suggests some. */
export const useRarityLimit = (): RarityLimit => choice.use()[0] ?? USUAL;
export const readRarityLimit = (): RarityLimit => choice.get()[0] ?? USUAL;
export const saveRarityLimit = (limit: RarityLimit): void => choice.set(limit === USUAL ? [] : [limit]);
