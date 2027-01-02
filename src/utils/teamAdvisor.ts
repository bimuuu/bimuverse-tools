import type { BattleData, BuildsData, CandidateEntry, CandidatesData, Learnset, PokemonType } from '../types';
import type { Foe } from './battleForms';
import { getBuilds, getMatchups, tailorBuild, toSetId, type Build, type BuildInput, type Matchup } from './buildAdvisor';
import { getDefenceMultiplier } from './damage';
import { getPokemonCategories } from './pokemonCategories';
import { getSpecialForms } from './specialForms';
import { ALL_TYPES, getMatchupMultiplier } from './typeEffectiveness';

export interface BuildOption {
  /** Position in getBuilds, which does not depend on the opponent. */
  index: number;
  base: Build;
  /** `base` with moves changed for the opponent, if there is one. */
  build: Build;
  matchups: Matchup[];
  wins: number;
}

const total = (matchups: Matchup[]) => matchups.reduce((sum, m) => sum + m.score, 0);

/** Sets for one Pokémon, the one that does best against the opponent first. */
export function getOptions(input: BuildInput, foes?: Foe[]): BuildOption[] {
  const options = getBuilds(input).map((base, index) => {
    const build = foes ? tailorBuild(base, foes, input) : base;
    const matchups = foes ? getMatchups(build, foes, input) : [];
    return { index, base, build, matchups, wins: matchups.filter((m) => m.verdict === 'good').length };
  });
  return foes ? options.sort((a, b) => total(b.matchups) - total(a.matchups)) : options;
}

export interface Fielded {
  types: PokemonType[];
  build: Build;
}

const abilityOf = (mon: Fielded) => mon.build.ability?.id ?? '';
/** Types a Pokémon's attacks hit super effectively. */
const getCoverage = (mon: Fielded, builds: BuildsData) => {
  const attacks = mon.build.moves.filter((m) => !m.kind && !builds.traits[m.id]?.fixed);
  return ALL_TYPES.filter((def) => attacks.some((m) => getMatchupMultiplier(m.type, def) > 1));
};

export interface TeamTypes {
  /** Attack types that threaten the team: more members are weak to them than resist them. */
  weaknesses: { type: PokemonType; weak: number; resist: number }[];
  /** Types no attack of the team is super effective against. */
  uncovered: PokemonType[];
}

export function getTeamTypes(team: Fielded[], builds: BuildsData): TeamTypes {
  const weaknesses = ALL_TYPES.map((type) => {
    const hits = team.map((mon) => getDefenceMultiplier(type, mon.types, abilityOf(mon)));
    return { type, weak: hits.filter((x) => x > 1).length, resist: hits.filter((x) => x < 1).length };
  })
    .filter((w) => w.weak >= 2 && w.weak > w.resist)
    .sort((a, b) => b.weak - b.resist - (a.weak - a.resist) || b.weak - a.weak);
  const covered = new Set(team.flatMap((mon) => getCoverage(mon, builds)));
  return { weaknesses, uncovered: ALL_TYPES.filter((type) => !covered.has(type)) };
}

/** Best member for each foe, by position in the team. `others` also do well. */
export function assignFoes(teamMatchups: Matchup[][]): { member: number; matchup: Matchup; others: number[] }[] {
  const foes = Math.max(0, ...teamMatchups.map((m) => m.length));
  return Array.from({ length: foes }, (_, foe) => {
    const ranked = teamMatchups
      .flatMap((matchups, member) => (matchups[foe] ? [{ member, matchup: matchups[foe] }] : []))
      .sort((a, b) => b.matchup.score - a.matchup.score);
    return { ...ranked[0], others: ranked.slice(1).filter((r) => r.matchup.verdict === 'good').map((r) => r.member) };
  });
}

export interface Swap {
  /** Foes the team is favoured against after the swap, or without a trainer the types it is weak to. */
  count: number;
  score: number;
}

/** What the team would be like with the newcomer in each member's place. A higher score is better. */
export function getSwaps(team: (Fielded & { matchups: Matchup[] } | null)[], newcomer: Fielded & { matchups: Matchup[] }, builds: BuildsData): Swap[] {
  return team.map((_, out) => {
    const next = team.flatMap((mon, i) => (i === out ? [newcomer] : mon ? [mon] : []));
    if (newcomer.matchups.length) {
      const best = assignFoes(next.map((m) => m.matchups)).map((a) => a.matchup);
      const count = best.filter((m) => m.verdict === 'good').length;
      return { count, score: count * 1000 + total(best) };
    }
    const { weaknesses, uncovered } = getTeamTypes(next, builds);
    return { count: weaknesses.length, score: -weaknesses.reduce((sum, w) => sum + w.weak - w.resist, 0) - uncovered.length * 0.4 };
  });
}

const RANK = { avoid: 0, even: 1, good: 2 } as const;

/** Positions of the members worth replacing, the worst first: at a disadvantage against half the foes or more, and no foe is handled worse without them. */
export function getWeakLinks(team: { matchups: Pick<Matchup, 'verdict'>[] }[]): number[] {
  const count = (i: number, verdict: Matchup['verdict']) => team[i].matchups.filter((m) => m.verdict === verdict).length;
  let kept = team.map((_, i) => i).filter((i) => team[i].matchups.length);
  const weak: number[] = [];
  for (;;) {
    const [worst] = kept
      .filter((i) => count(i, 'avoid') * 2 >= team[i].matchups.length && count(i, 'avoid') > count(i, 'good'))
      .filter((i) => team[i].matchups.every(({ verdict }, foe) => verdict === 'avoid' || kept.some((j) => j !== i && RANK[team[j].matchups[foe].verdict] >= RANK[verdict])))
      .sort((a, b) => count(a, 'good') - count(b, 'good') || count(b, 'avoid') - count(a, 'avoid'));
    if (worst === undefined) return weak;
    weak.push(worst);
    // Two that cover for each other are not both taken out.
    kept = kept.filter((i) => i !== worst);
  }
}

// ---- Suggestions ----

export const RARITY_LIMITS = ['Common', 'Uncommon', 'Rare', 'Ultra-Rare', 'special'] as const;
/** Easiest first. "special" also lets in Legendary, Mythical, Ultra Beast and Paradox Pokémon. */
export type RarityLimit = (typeof RARITY_LIMITS)[number];

export interface Candidate extends Fielded {
  entry: CandidateEntry;
  matchups: Matchup[];
  special: boolean;
  /** Not fully evolved. */
  evolves: boolean;
}

export interface CandidateContext {
  names: Map<number, string>;
  foes?: Foe[];
  level: number;
  levelMovesOnly: boolean;
  balloonPops?: boolean;
  battle: BattleData;
  builds: BuildsData;
}

const SPECIAL = ['legendary', 'mythical', 'ultra-beast', 'paradox'];
/** Sets tried per Pokémon; the game's most common ones come first. */
const SETS_TRIED = 2;
/** Work done before the page gets a turn. */
const SLICE_MS = 16;

const toLearnset = (entry: CandidateEntry, moves: string[]): Learnset => {
  const { level, ...others } = entry.learnset;
  return {
    level: level.map(([at, move]) => [at, moves[move]]),
    ...Object.fromEntries(Object.entries(others).map(([source, ids]) => [source, ids.map((id) => moves[id])])),
  };
};

export function evaluateCandidate(entry: CandidateEntry, data: CandidatesData, ctx: CandidateContext): Candidate | null {
  const name = ctx.names.get(entry.dex);
  if (!name || entry.minLevel > ctx.level) return null;
  const input: BuildInput = {
    id: toSetId(name, entry.form.label),
    form: { ...entry.form, learnset: 0 },
    details: { learnsets: [toLearnset(entry, data.moves)] },
    special: getSpecialForms(entry.dex),
    level: ctx.level,
    levelMovesOnly: ctx.levelMovesOnly,
    balloonPops: ctx.balloonPops,
    battle: ctx.battle,
    builds: ctx.builds,
  };
  const { foes } = ctx;
  const tried = getBuilds(input)
    .slice(0, foes ? SETS_TRIED : 1)
    .map((base) => {
      const build = foes ? tailorBuild(base, foes, input) : base;
      return { build, matchups: foes ? getMatchups(build, foes, input) : [] };
    })
    .sort((a, b) => total(b.matchups) - total(a.matchups));
  if (!tried.length) return null;
  const special = getPokemonCategories(name, entry.dex).some((c) => SPECIAL.includes(c));
  return { entry, types: entry.form.types, special, evolves: Boolean(ctx.builds.evolvesTo[input.id]), ...tried[0] };
}

/** Works through every Pokémon without freezing the page. Resolves to null when aborted. */
export async function evaluateCandidates(data: CandidatesData, ctx: CandidateContext, signal: AbortSignal): Promise<Candidate[] | null> {
  const result: Candidate[] = [];
  let sliceEnd = performance.now() + SLICE_MS;
  for (const entry of data.list) {
    if (performance.now() > sliceEnd) {
      await new Promise((resolve) => setTimeout(resolve));
      sliceEnd = performance.now() + SLICE_MS;
    }
    if (signal.aborted) return null;
    const candidate = evaluateCandidate(entry, data, ctx);
    if (candidate) result.push(candidate);
  }
  return result;
}

export interface Suggestion extends Candidate {
  /** Foes it beats that the team has no good answer to. */
  beats: Matchup[];
  /** Attack types it takes well that threaten the team. */
  resists: PokemonType[];
  /** Types the team could not hit super effectively before. */
  covers: PokemonType[];
}

const MAX_SUGGESTIONS = 6;
/** How often others can be asked for. */
const MAX_ROUNDS = 5;
/** Abilities that hold back otherwise high stats. */
export const HANDICAPS = new Set(['truant', 'slowstart', 'defeatist']);

/** The Pokémon that best fill the team's gaps, the best ones in the first round. One per evolution line, and in a round no more than two sharing a type. */
export function rankCandidates(
  candidates: Candidate[],
  team: (Fielded & { dexId: number; matchups: Matchup[] })[],
  limit: RarityLimit,
  builds: BuildsData,
  /** Leaves the team, so it is not suggested again. */
  leaving?: number,
): Suggestion[][] {
  const types = getTeamTypes(team, builds);
  const current = assignFoes(team.map((m) => m.matchups)).map((a) => a.matchup.verdict);
  const weakTo = new Set(
    ALL_TYPES.filter((type) => team.some((mon) => getDefenceMultiplier(type, mon.types, abilityOf(mon)) > 1)),
  );
  const roots = new Map(candidates.map((c) => [c.entry.dex, c.entry.root]));
  const usedRoots = new Set([...team.map((m) => m.dexId), ...(leaving ? [leaving] : [])].map((dexId) => roots.get(dexId) ?? dexId));
  const maxRarity = RARITY_LIMITS.indexOf(limit);

  const scored = candidates.flatMap((c) => {
    if (usedRoots.has(c.entry.root)) return [];
    const rarity = RARITY_LIMITS.indexOf(c.entry.rarity as RarityLimit); // -1 for Legendary and Mythical
    if (limit !== 'special' && (c.special || rarity < 0 || rarity > maxRarity)) return [];
    const taken = (type: PokemonType) => getDefenceMultiplier(type, c.types, abilityOf(c));
    const resists = types.weaknesses.filter((w) => taken(w.type) < 1).map((w) => w.type);
    const coverage = getCoverage(c, builds);
    const covers = types.uncovered.filter((type) => coverage.includes(type));
    const beats = c.matchups.filter((m, i) => m.verdict === 'good' && current[i] !== 'good');

    let score = 0;
    for (const w of types.weaknesses) score += (taken(w.type) < 1 ? 1 : taken(w.type) > 1 ? -1 : 0) * (w.weak - w.resist);
    score += covers.length * 0.4;
    score -= [...weakTo].filter((type) => taken(type) > 1).length * 0.3;
    if (c.matchups.length) {
      // Against a trainer the matchups decide; types only settle ties.
      score *= 0.1;
      c.matchups.forEach((m, i) => {
        const before = current[i] ?? 'avoid';
        const good = before === 'avoid' ? 3 : before === 'even' ? 1.5 : 0.3;
        score += m.verdict === 'good' ? good : m.verdict === 'even' && before === 'avoid' ? 1 : 0;
        score += m.score / 100;
      });
    } else {
      const stats = Object.values(c.entry.form.baseStats ?? {}).reduce((sum, x) => sum + x, 0);
      score += Math.min(1, (stats - 450) / 100) * 1.5 - (HANDICAPS.has(abilityOf(c)) ? 3 : 0);
    }
    // The final form is the better pick unless an earlier one does clearly better, e.g. with an Eviolite.
    if (c.evolves) score -= 0.5;
    return [{ ...c, beats, resists, covers, score }];
  });
  scored.sort((a, b) => b.score - a.score);

  const rounds: Suggestion[][] = [];
  while (rounds.length < MAX_ROUNDS) {
    const round: Suggestion[] = [];
    const typeCounts = new Map<PokemonType, number>();
    for (const { score: _score, ...suggestion } of scored) {
      if (usedRoots.has(suggestion.entry.root) || suggestion.types.some((type) => (typeCounts.get(type) ?? 0) >= 2)) continue;
      usedRoots.add(suggestion.entry.root);
      for (const type of suggestion.types) typeCounts.set(type, (typeCounts.get(type) ?? 0) + 1);
      round.push(suggestion);
      if (round.length === MAX_SUGGESTIONS) break;
    }
    if (!round.length) break;
    rounds.push(round);
  }
  return rounds;
}
