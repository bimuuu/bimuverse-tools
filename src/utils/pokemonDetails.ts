import { useCallback, useEffect, useState } from 'react';
import versionData from '../data/pokemon-details-version.json';
import type { BattleData, BuildsData, PokemonDetails } from '../types';

// Files under public/data, written by scripts/extract-pokemon-details.mjs. They are loaded on
// demand, kept in memory for the visit and in Cache Storage between visits.
const CACHE_PREFIX = 'bimuverse-data-';
const CACHE_NAME = CACHE_PREFIX + versionData.version;

const memory = new Map<string, Promise<unknown>>();
let store: Promise<Cache | null> | null = null;

/** Opens this version's cache and drops older ones. Null where storage is unavailable. */
function openStore(): Promise<Cache | null> {
  store ??= (async () => {
    try {
      const names = await caches.keys();
      await Promise.all(
        names.filter((n) => n.startsWith(CACHE_PREFIX) && n !== CACHE_NAME).map((n) => caches.delete(n)),
      );
      return await caches.open(CACHE_NAME);
    } catch {
      return null;
    }
  })();
  return store;
}

async function request(path: string): Promise<unknown> {
  const url = `${import.meta.env.BASE_URL}data/${path}?v=${versionData.version}`;
  const cache = await openStore();
  const hit = await cache?.match(url).catch(() => undefined);
  if (hit) return hit.json();

  const res = await fetch(url);
  // Some servers answer a missing file with the HTML page, so check the type before caching.
  if (!res.ok || !res.headers.get('content-type')?.includes('json')) {
    throw new Error(`Could not load ${path} (HTTP ${res.status})`);
  }
  cache?.put(url, res.clone()).catch(() => undefined); // a full disk only costs the cached copy
  return res.json();
}

function load<T>(path: string): Promise<T> {
  let pending = memory.get(path);
  if (!pending) {
    pending = request(path);
    memory.set(path, pending);
    pending.catch(() => memory.delete(path)); // allow a retry
  }
  return pending as Promise<T>;
}

const detailsPath = (dexId: number) => `pokemon/${dexId}.json`;
const BATTLE_DATA_PATH = 'battle-data.json';

/** Starts loading before the click, e.g. on hover. */
export function prefetchPokemonDetails(dexId: number): void {
  load(detailsPath(dexId)).catch(() => undefined);
  load(BATTLE_DATA_PATH).catch(() => undefined);
}

interface Loaded<T> {
  data: T | null;
  failed: boolean;
  retry: () => void;
}

function useData<T>(path: string): Loaded<T> {
  const [state, setState] = useState<{ path: string; data: T | null; failed: boolean }>({ path, data: null, failed: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ path, data: null, failed: false });
    load<T>(path).then(
      (data) => active && setState({ path, data, failed: false }),
      () => active && setState({ path, data: null, failed: true }),
    );
    return () => {
      active = false;
    };
  }, [path, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const current = state.path === path;
  return { data: current ? state.data : null, failed: current && state.failed, retry };
}

export const usePokemonDetails = (dexId: number) => useData<PokemonDetails>(detailsPath(dexId));
export const useBattleData = () => useData<BattleData>(BATTLE_DATA_PATH);
export const useBuilds = () => useData<BuildsData>('builds.json');
