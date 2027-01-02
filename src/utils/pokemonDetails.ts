import { useCallback, useEffect, useState } from 'react';
import versionData from '../data/pokemon-details-version.json';
import type { AbilitiesData, PlacesData, BattleData, BreedingData, BuildsData, CandidatesData, CatchingData, DropsData, EvolutionData, HeldData, StartData,
  BerriesData,
  BiomesData, FishingData, ItemFinderData, JourneyData, LegendaryData, MoneyData, MoveLearner, MovesData, PokemonDetails, RaidData, RideData, FossilsData, AlphasData, SearchData, ShinyData, SpawnFoodData, TrainingData } from '../types';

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

/** A null path loads nothing yet. */
function useData<T>(path: string | null): Loaded<T> {
  const [state, setState] = useState<{ path: string | null; data: T | null; failed: boolean }>({ path, data: null, failed: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ path, data: null, failed: false });
    if (!path) return;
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
export const useBattleData = (wanted = true) => useData<BattleData>(wanted ? BATTLE_DATA_PATH : null);
export const useBuilds = (wanted = true) => useData<BuildsData>(wanted ? 'builds.json' : null);
export const useDrops = (wanted = true) => useData<DropsData>(wanted ? 'drops.json' : null);
export const useSpawnFood = () => useData<SpawnFoodData>('spawn-food.json');
export const useLegendary = () => useData<LegendaryData>('legendary.json');
export const useJourney = () => useData<JourneyData>('journey.json');
export const useRaid = () => useData<RaidData>('raid.json');
export const useBreeding = () => useData<BreedingData>('breeding.json');
export const useEvolution = () => useData<EvolutionData>('evolution.json');
export const useItems = (wanted = true) => useData<ItemFinderData>(wanted ? 'items.json' : null);
export const useBiomes = () => useData<BiomesData>('biomes.json');
export const usePlaces = () => useData<PlacesData>('places.json');
export const useMoves = () => useData<MovesData>('moves.json');
export const useMoveLearners = (id: string) => useData<MoveLearner[]>(`moves/${id}.json`);
export const useAbilities = () => useData<AbilitiesData>('abilities.json');
export const useStart = () => useData<StartData>('start.json');
export const useHeld = () => useData<HeldData>('held.json');
export const useRide = () => useData<RideData>('ride.json');
export const useAlphas = () => useData<AlphasData>('alphas.json');
export const useFossils = () => useData<FossilsData>('fossils.json');
export const useCatching = () => useData<CatchingData>('catching.json');
export const useFishing = () => useData<FishingData>('fishing.json');
export const useBerries = () => useData<BerriesData>('berries.json');
export const useMoney = () => useData<MoneyData>('money.json');
export const useTraining = () => useData<TrainingData>('training.json');
export const useSearchData = (wanted = true) => useData<SearchData>(wanted ? 'search.json' : null);
export const useShiny = () => useData<ShinyData>('shiny.json');
export const useCandidates = (wanted: boolean) => useData<CandidatesData>(wanted ? 'candidates.json' : null);

/** Details of several Pokémon; each one is available as soon as it has loaded. */
export function useTeamDetails(dexIds: number[]) {
  const key = [...new Set(dexIds)].sort((a, b) => a - b).join();
  const [found, setFound] = useState<ReadonlyMap<number, PokemonDetails>>(new Map());
  const [failed, setFailed] = useState<ReadonlySet<number>>(new Set());
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setFailed(new Set());
    for (const id of key ? key.split(',').map(Number) : []) {
      load<PokemonDetails>(detailsPath(id)).then(
        (data) => active && setFound((map) => (map.get(id) === data ? map : new Map(map).set(id, data))),
        () => active && setFailed((set) => new Set(set).add(id)),
      );
    }
    return () => {
      active = false;
    };
  }, [key, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { found, failed, retry };
}
