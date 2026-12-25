import typeChartJson from '../data/type-chart.json';
import type { DefensiveMatchupTiers, OffensiveMatchupTiers, PokemonType, TeamWeaknessSummaryItem, TrainerPokemon, WeaknessEntry } from '../types';

export const ALL_TYPES: PokemonType[] = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
  'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
];

const TYPE_CHART = typeChartJson as Record<PokemonType, Partial<Record<PokemonType, number>>>;

export const TYPE_COLORS: Record<PokemonType, { bg: string; text: string; border: string }> = {
  normal:   { bg: 'bg-stone-500/20',   text: 'text-stone-200',   border: 'border-stone-500/40' },
  fire:     { bg: 'bg-orange-500/20',  text: 'text-orange-300',  border: 'border-orange-500/40' },
  water:    { bg: 'bg-sky-500/20',     text: 'text-sky-300',     border: 'border-sky-500/40' },
  electric: { bg: 'bg-yellow-500/20',  text: 'text-yellow-300',  border: 'border-yellow-500/40' },
  grass:    { bg: 'bg-emerald-500/20', text: 'text-emerald-300', border: 'border-emerald-500/40' },
  ice:      { bg: 'bg-cyan-400/20',    text: 'text-cyan-200',    border: 'border-cyan-400/40' },
  fighting: { bg: 'bg-red-600/20',     text: 'text-red-300',     border: 'border-red-500/40' },
  poison:   { bg: 'bg-purple-500/20',  text: 'text-purple-300',  border: 'border-purple-500/40' },
  ground:   { bg: 'bg-amber-600/20',   text: 'text-amber-300',   border: 'border-amber-500/40' },
  flying:   { bg: 'bg-indigo-400/20',  text: 'text-indigo-200',  border: 'border-indigo-400/40' },
  psychic:  { bg: 'bg-pink-500/20',    text: 'text-pink-300',    border: 'border-pink-500/40' },
  bug:      { bg: 'bg-lime-500/20',    text: 'text-lime-300',    border: 'border-lime-500/40' },
  rock:     { bg: 'bg-yellow-700/25',  text: 'text-amber-200',   border: 'border-yellow-600/40' },
  ghost:    { bg: 'bg-violet-600/25',  text: 'text-violet-300',  border: 'border-violet-500/40' },
  dragon:   { bg: 'bg-indigo-600/25',  text: 'text-indigo-300',  border: 'border-indigo-500/40' },
  dark:     { bg: 'bg-zinc-600/30',    text: 'text-zinc-200',    border: 'border-zinc-500/40' },
  steel:    { bg: 'bg-slate-400/20',   text: 'text-slate-200',   border: 'border-slate-400/40' },
  fairy:    { bg: 'bg-rose-400/20',    text: 'text-rose-200',    border: 'border-rose-400/40' },
};

export function getDefensiveWeaknesses(defTypes: PokemonType[]): WeaknessEntry[] {
  if (!defTypes.length) return [];
  const results: WeaknessEntry[] = [];

  for (const atkType of ALL_TYPES) {
    let mult = 1;
    for (const defType of defTypes) {
      const m = TYPE_CHART[defType]?.[atkType];
      if (m !== undefined) mult *= m;
    }
    if (mult >= 4) results.push({ type: atkType, multiplier: 4 });
    else if (mult >= 2) results.push({ type: atkType, multiplier: 2 });
  }

  return results.sort((a, b) => b.multiplier - a.multiplier);
}

export function getTeamWeaknessSummary(team: TrainerPokemon[]): TeamWeaknessSummaryItem[] {
  const counts = new Map<PokemonType, { weakCount: number; quadCount: number; totalWeight: number }>();

  for (const mon of team) {
    const weaks = getDefensiveWeaknesses(mon.types);
    for (const w of weaks) {
      const prev = counts.get(w.type) || { weakCount: 0, quadCount: 0, totalWeight: 0 };
      prev.weakCount += 1;
      if (w.multiplier === 4) {
        prev.quadCount += 1;
        prev.totalWeight += 2;
      } else {
        prev.totalWeight += 1;
      }
      counts.set(w.type, prev);
    }
  }

  return [...counts.entries()]
    .map(([type, v]) => ({ type, ...v }))
    .filter((x) => x.weakCount >= 2 || x.quadCount >= 1)
    .sort((a, b) => b.totalWeight - a.totalWeight || b.weakCount - a.weakCount)
    .slice(0, 6);
}

export function getMatchupMultiplier(atkType: PokemonType, defType: PokemonType): number {
  const m = TYPE_CHART[defType]?.[atkType];
  return m === undefined ? 1 : m;
}

export function getDefensiveMatchupTiers(defTypes: PokemonType[]): DefensiveMatchupTiers {
  const tiers: DefensiveMatchupTiers = {
    quadWeak: [],
    weak: [],
    neutral: [],
    resist: [],
    quadResist: [],
    immune: [],
  };

  if (!defTypes.length) return tiers;

  for (const atkType of ALL_TYPES) {
    let mult = 1;
    for (const defType of defTypes) {
      mult *= getMatchupMultiplier(atkType, defType);
    }
    if (mult === 0) tiers.immune.push(atkType);
    else if (mult >= 4) tiers.quadWeak.push(atkType);
    else if (mult >= 2) tiers.weak.push(atkType);
    else if (mult <= 0.25) tiers.quadResist.push(atkType);
    else if (mult <= 0.5) tiers.resist.push(atkType);
    else tiers.neutral.push(atkType);
  }

  return tiers;
}

export function getOffensiveMatchupTiers(atkType: PokemonType | null): OffensiveMatchupTiers {
  const tiers: OffensiveMatchupTiers = {
    superEffective: [],
    neutral: [],
    notVeryEffective: [],
    noEffect: [],
  };

  if (!atkType) return tiers;

  for (const defType of ALL_TYPES) {
    const mult = getMatchupMultiplier(atkType, defType);
    if (mult === 0) tiers.noEffect.push(defType);
    else if (mult >= 2) tiers.superEffective.push(defType);
    else if (mult <= 0.5) tiers.notVeryEffective.push(defType);
    else tiers.neutral.push(defType);
  }

  return tiers;
}
