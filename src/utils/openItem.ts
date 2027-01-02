import { createContext } from 'react';
import type { PageTab, RaidSelection, SearchEntry } from '../types';
import type { BasicsTopic } from './basics';
import type { HuntWish } from './hunt';
import type { PowerId } from './powers';

/** Opens anything the site search knows on the page it belongs to, from anywhere. */
export const OpenEntryContext = createContext<(entry: SearchEntry, tab: PageTab) => void>(() => undefined);

/** `slot` is the position in the trainer's team; left out: its star. `form` is an index into its battle forms or NORMAL_FORM; left out: the first. */
export type CounterFoe = { dexId: number; form?: string; /** A wild Alpha, which is above the player's level. */ alpha?: boolean } | { trainerId: string; slot?: number; form?: number };
/** Who to send against a Pokémon, or against one of a trainer's team. */
export const OpenCountersContext = createContext<(foe: CounterFoe) => void>(() => undefined);

/** Opens an item on the Item finder page, from anywhere. */
export const OpenItemContext = createContext<(id: string) => void>(() => undefined);

/** Opens the shopping basket on the Money page, from anywhere. */
export const OpenBasketContext = createContext<() => void>(() => undefined);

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

/** Opens the steps for using a power such as Mega, from anywhere. */
export const OpenPowerContext = createContext<(power: PowerId) => void>(() => undefined);

/** Opens what statuses, weather, terrain or hazards do, from anywhere. */
export const OpenBasicsContext = createContext<(topic: BasicsTopic) => void>(() => undefined);

/** The player's hunt plan, to fill from anywhere. */
export const HuntContext = createContext<{
  count: number;
  full: boolean;
  has: (wish: HuntWish) => boolean;
  /** Puts a Pokémon in the plan or takes it out. */
  toggle: (wish: HuntWish) => void;
  /** Opens the plan, with these added. */
  open: (wishes?: HuntWish[]) => void;
}>({ count: 0, full: false, has: () => false, toggle: () => undefined, open: () => undefined });

/** Opens the Alphas page: on one of them (see alphaKeys.ts), or on its level and rewards. */
export const OpenAlphasContext = createContext<(target?: { key?: string; view?: 'fight' }) => void>(() => undefined);

/** Opens the Raid page on a boss or on crystals of some stars, from anywhere. */
export const OpenRaidContext = createContext<(selection: RaidSelection) => void>(() => undefined);

/** Opens the details of a Pokémon on one of its special or fused forms, from anywhere. */
export const OpenFormContext = createContext<(species: { dexId: number; name: string }, label: string) => void>(() => undefined);

/** Opens a Pokémon on the Catching page, from anywhere. */
export const OpenCatchingContext = createContext<(dexId: number, form?: string) => void>(() => undefined);
