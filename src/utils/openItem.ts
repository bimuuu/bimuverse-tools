import { createContext } from 'react';

/** Opens an item on the Item finder page, from anywhere. */
export const OpenItemContext = createContext<(id: string) => void>(() => undefined);

/** Opens a place on the Places page, from anywhere. */
export const OpenPlaceContext = createContext<(id: string) => void>(() => undefined);

/** Opens a berry on the Berries page, from anywhere. */
export const OpenBerryContext = createContext<(id: string) => void>(() => undefined);

/** Opens a move on the Moves page, from anywhere. */
export const OpenMoveContext = createContext<(id: string) => void>(() => undefined);

/** Opens an ability on the Abilities page, from anywhere. */
export const OpenAbilityContext = createContext<(id: string) => void>(() => undefined);

/** Opens a Pokémon on the Catching page, from anywhere. */
export const OpenCatchingContext = createContext<(dexId: number, form?: string) => void>(() => undefined);
