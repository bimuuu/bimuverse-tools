import { useMemo } from 'react';
import type { SpawnEntry } from '../types';

/** Every Pokémon by its number. */
export const useByDex = (spawns: SpawnEntry[]): Map<number, SpawnEntry> => useMemo(() => new Map(spawns.map((s) => [s.dexId!, s])), [spawns]);
