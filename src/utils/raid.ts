import type { PokemonType, RaidBoss, RaidData, RaidSelection } from '../types';
import notInRaids from '../data/not-in-raids.json';
import { ALL_TYPES, getDefensiveWeaknesses, getMatchupMultiplier } from './typeEffectiveness';

/** An item that stands for each group of loot. */
export const LOOT_ICONS: Record<string, string> = {
  apricorns: 'cobblemon:red_apricorn', balls: 'cobblemon:poke_ball', tumblestones: 'cobblemon:tumblestone', medicine: 'cobblemon:potion', battleItems: 'cobblemon:x_attack',
  mintLeaves: 'cobblemon:red_mint_leaf', mintSeeds: 'cobblemon:red_mint_seeds', feathers: 'cobblemon:health_feather', vitamins: 'cobblemon:protein', berries: 'cobblemon:oran_berry',
  candiesUp: 'cobblemon:mighty_candy', candiesDown: 'cobblemon:weak_candy', gem: 'cobblemon:normal_gem', materials: 'minecraft:raw_iron',
};

const absent = new Set<number>(notInRaids);
/** Can this Pokémon be met in a Raid Den? */
export const isRaidBoss = (dexId: number): boolean => !absent.has(dexId);

export const RAID_STARS = [1, 2, 3, 4, 5, 6, 7];

/** Most stars whose bosses are not above the level. */
export const getTierFor = (data: RaidData, level: number): number => Math.max(1, data.tiers.filter((tier) => tier.level <= level).length);

export const KIND_STYLES: Record<'mega' | 'gmax', string> = {
  mega: 'border-violet-500/50 bg-violet-500/15 text-violet-200',
  gmax: 'border-rose-500/50 bg-rose-500/15 text-rose-200',
};

const against = (attack: PokemonType, types: PokemonType[]) => types.reduce((m, type) => m * getMatchupMultiplier(attack, type), 1);

/** Attack types that hit these types hard, and those that do little. */
export const getAttackAdvice = (types: PokemonType[]) => ({
  strong: getDefensiveWeaknesses(types),
  weak: ALL_TYPES.filter((attack) => against(attack, types) < 1),
});

/** Types that take less from some of these attacks and never more, best first. */
export function getSafeTypes(attacks: PokemonType[]): PokemonType[] {
  const list = [...new Set(attacks)];
  return ALL_TYPES.map((type) => ({ type, taken: list.map((a) => getMatchupMultiplier(a, type)) }))
    .filter(({ taken }) => taken.some((m) => m < 1) && taken.every((m) => m <= 1))
    .map(({ type, taken }) => ({ type, sum: taken.reduce((a, b) => a + b, 0) }))
    .sort((a, b) => a.sum - b.sum)
    .slice(0, 5)
    .map(({ type }) => type);
}

export const canBeTera = (boss: RaidBoss, type: PokemonType): boolean => Boolean(boss.tera) && !boss.teraNot?.includes(type);

/** Can this boss be behind a crystal of that kind? */
export const fits = (boss: RaidBoss, { tier, type }: RaidSelection): boolean =>
  (!tier || boss.tier === tier) && (!type || boss.type === type || canBeTera(boss, type));

/** On average one in this many resets of a den gives the boss. */
export const getOneIn = (data: RaidData, boss: RaidBoss): number => Number((10000 / (boss.chance * data.tiers[boss.tier - 1].share)).toPrecision(2));

export const formatPercent = (n: number): string => (n >= 10 ? String(Math.round(n)) : n >= 0.1 ? String(Number(n.toFixed(1))) : String(Number(n.toPrecision(1))));

export const formatRange = (min: number, max: number): string => (min === max ? `×${min}` : `×${min}–${max}`);

export function readRaid(params: URLSearchParams): RaidSelection {
  if (params.get('tab') !== 'raid') return {};
  const tier = Number(params.get('stars'));
  const type = params.get('type') as PokemonType;
  return {
    tier: RAID_STARS.includes(tier) ? tier : undefined,
    type: ALL_TYPES.includes(type) ? type : undefined,
    dexId: Number(params.get('pokemon')) || undefined,
  };
}

export function writeRaid(params: URLSearchParams, { tier, type, dexId }: RaidSelection): void {
  if (tier) params.set('stars', String(tier));
  if (type) params.set('type', type);
  if (dexId) params.set('pokemon', String(dexId));
}
