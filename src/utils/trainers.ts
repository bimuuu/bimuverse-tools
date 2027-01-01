import type { PokemonType, Region, TrainerEntry, TrainerMode, TrainerPokemon, TrainersDataset } from '../types';

/** What each trainer specialises in, in battle order. Two champions use a mixed team. */
const SPECIALTIES: Record<Region, (PokemonType | null)[]> = {
  kanto: ['rock', 'water', 'electric', 'grass', 'poison', 'psychic', 'fire', 'ground', 'ice', 'fighting', 'ghost', 'dragon', null],
  johto: ['flying', 'bug', 'normal', 'ghost', 'fighting', 'steel', 'ice', 'dragon', 'psychic', 'poison', 'fighting', 'dark', 'dragon'],
  hoenn: ['rock', 'fighting', 'electric', 'fire', 'normal', 'flying', 'psychic', 'water', 'dark', 'ghost', 'ice', 'dragon', 'steel'],
  sinnoh: ['rock', 'grass', 'fighting', 'water', 'ghost', 'steel', 'ice', 'electric', 'bug', 'ground', 'fire', 'psychic', null],
};

const BADGES: Record<Region, string[]> = {
  kanto: ['boulder', 'cascade', 'thunder', 'rainbow', 'soul', 'marsh', 'volcano', 'earth'],
  johto: ['zephyr', 'hive', 'plain', 'fog', 'storm', 'mineral', 'glacier', 'rising'],
  hoenn: ['stone', 'knuckle', 'dynamo', 'heat', 'balance', 'feather', 'mind', 'rain'],
  sinnoh: ['coal', 'forest', 'cobble', 'fen', 'relic', 'mine', 'icicle', 'beacon'],
};
const CHAMPION_ORDER = 13;

export type TrainerSpot = Pick<TrainerEntry, 'region' | 'order'>;

export const getSpecialty = ({ region, order }: TrainerSpot): PokemonType | null => SPECIALTIES[region][order - 1] ?? null;

/** Item id of the badge or trophy won. The Elite Four give none. */
export function getPrize({ region, order }: TrainerSpot): string | undefined {
  const badge = BADGES[region][order - 1];
  if (badge) return `cobbleversebadges:${region}_${badge}_badge`;
  return order === CHAMPION_ORDER ? `cobbleversebadges:${region}_league_trophy` : undefined;
}

/** Trainers of the Default mode who send out two Pokémon at once. */
const DOUBLE_BATTLES = new Set(['default-kanto-giovanni', 'default-hoenn-tell', 'default-hoenn-rocco']);

/** How many Pokémon each side has out at a time. */
export function getBattleSize({ id, mode }: Pick<TrainerEntry, 'id' | 'mode'>): 1 | 2 | 3 {
  if (mode.endsWith('triples')) return 3;
  return mode === 'hell-mode' || DOUBLE_BATTLES.has(id) ? 2 : 1;
}

export const getTopLevel = ({ team }: TrainerEntry): number => Math.max(0, ...team.map((m) => m.level));

/** The strongest Pokémon; the last one when several share the highest level. */
export const getAce = (trainer: TrainerEntry): TrainerPokemon | undefined => trainer.team.filter((m) => m.level === getTopLevel(trainer)).pop();

export const getTrainers = (data: TrainersDataset, mode: TrainerMode, region: Region): TrainerEntry[] =>
  (data[mode] ?? []).filter((x) => x.region === region).sort((a, b) => a.order - b.order);
