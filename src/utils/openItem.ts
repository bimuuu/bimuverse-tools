import { createContext } from 'react';
import type { PageTab, SearchEntry } from '../types';

/** Opens anything the site search knows on the page it belongs to, from anywhere. */
export const OpenEntryContext = createContext<(entry: SearchEntry, tab: PageTab) => void>(() => undefined);

/** Opens an item on the Item finder page, from anywhere. */
export const OpenItemContext = createContext<(id: string) => void>(() => undefined);

/** Opens a biome on the Biomes page, from anywhere. `forDex` is the Pokémon the player looks for there. */
export const OpenBiomeContext = createContext<(id: string, forDex?: number | null) => void>(() => undefined);
/** Opens the biomes of a group, such as "All Forest biomes", on the Biomes page. */
export const OpenBiomeGroupContext = createContext<(query: string, forDex?: number | null) => void>(() => undefined);
/** Opens a place on the Places page, from anywhere. `forItem` is what the player looks for there. */
export const OpenPlaceContext = createContext<(id: string, forItem?: string) => void>(() => undefined);

/** Opens a berry on the Berries page, from anywhere. */
export const OpenBerryContext = createContext<(id: string) => void>(() => undefined);

/** Opens a move on the Moves page, from anywhere. */
export const OpenMoveContext = createContext<(id: string) => void>(() => undefined);

/** Opens an ability on the Abilities page, from anywhere. */
export const OpenAbilityContext = createContext<(id: string) => void>(() => undefined);

/** Opens an item on the Held items page, from anywhere. */
export const OpenHeldContext = createContext<(id: string) => void>(() => undefined);

/** Opens a Pokémon on the Catching page, from anywhere. */
export const OpenCatchingContext = createContext<(dexId: number, form?: string) => void>(() => undefined);
