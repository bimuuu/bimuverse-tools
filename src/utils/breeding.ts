import type { BaseStats, BattleData, BreedingData, BreedingSelection, CandidateEntry, CandidatesData, MoveSource } from '../types';
import type { Build } from './buildAdvisor';
import { NATURES } from './damage';

// Follows the code of the Cobbreeding mod; see scripts/lib/breeding.mjs for the rules.

export const STATS: (keyof BaseStats)[] = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
/** A Pokémon knows this many moves, so an egg keeps no more. */
export const MAX_MOVES = 4;
/** Chance that the ability of the deciding parent is passed on. */
const KEEP_HIDDEN = 0.6;
const KEEP_NORMAL = 0.8;
const RARITIES = ['Common', 'Uncommon', 'Rare', 'Ultra-Rare', 'Legendary', 'Mythical'];
const POWER_ITEMS: Record<keyof BaseStats, string> = {
  hp: 'cobblemon:power_weight',
  atk: 'cobblemon:power_bracer',
  def: 'cobblemon:power_belt',
  spa: 'cobblemon:power_lens',
  spd: 'cobblemon:power_band',
  spe: 'cobblemon:power_anklet',
};
export const KNOT = 'cobblemon:destiny_knot';
export const EVERSTONE = 'cobblemon:everstone';
export const MIRROR_HERB = 'cobblemon:mirror_herb';
export const LIGHT_BALL = 'cobblemon:light_ball';
/** Not an egg move, but a parent with a Light Ball gives it to Pichu. */
export const VOLT_TACKLE = 'volttackle';
const PICHU = 172;

export type LearnWay = { source: MoveSource; level?: number };

export interface Partner {
  entry: CandidateEntry;
  groups: string[];
  /** How it learns each wanted move it can pass on. */
  passes: { move: string; way: LearnWay }[];
}

export interface BreedingPlan {
  entry: CandidateEntry;
  baby: { dex: number; form?: string };
  /** Members of the line that give the egg, easiest to find first. Empty when it cannot be bred. */
  parents: CandidateEntry[];
  /** None of them can be a mother, so only a Ditto works. */
  dittoOnly: boolean;
  /** Two of the line itself can be a pair. */
  sameLine: boolean;
  groups: string[];
  /** Partners of other lines; those that pass on wanted moves first. */
  partners: Partner[];
  /** Other Pokémon the same parents give half the time. */
  otherEgg?: number;
  hatchMinutes: number;
  /** Moves that can be asked for. */
  eggMoves: string[];
  /** Name of the hidden ability, and the chance per egg by what the deciding parent has. */
  hidden?: { id: string; fromHidden: number; fromNormal: number };
}

const labelOf = (e: CandidateEntry) => e.form.label;
const keyOf = (dex: number, label?: string) => (label ? `${dex}/${label}` : String(dex));

/** Most natural way first. */
export function learnWay(entry: CandidateEntry, move: number): LearnWay | null {
  const { level, ...others } = entry.learnset;
  const at = level.find(([, m]) => m === move)?.[0];
  if (at !== undefined) return { source: 'level', level: Math.max(1, at) };
  const source = (['tm', 'tutor', 'egg'] as const).find((k) => others[k]?.includes(move));
  return source ? { source } : null;
}

/** The hard-to-find ones and those that need the move bred onto them come last. */
const effort = (entry: CandidateEntry, ways: LearnWay[]) =>
  RARITIES.indexOf(entry.rarity) * 100 + Math.max(0, ...ways.map((w) => (w.source === 'level' ? w.level! : w.source === 'egg' ? 1000 : 150)));

/** Everything about breeding one Pokémon that does not depend on the goals. */
export function getPlan(data: BreedingData, candidates: CandidatesData, dexId: number, form?: string): BreedingPlan | null {
  const own = candidates.list.filter((e) => e.dex === dexId);
  const entry = own.find((e) => labelOf(e) === form) ?? own[0];
  if (!entry) return null;
  const babyOf = (e: { dex: number; form: { label?: string } }) => data.babies[keyOf(e.dex, e.form.label)] ?? ([e.dex, e.form.label] as [number, string?]);
  const [babyDex, babyForm] = babyOf(entry);
  const pair = data.pairs.find((p) => p.includes(babyDex));
  const targets = (pair ?? [babyDex]).map((dex) => keyOf(dex, babyForm));

  const groupsOf = (dex: number) => data.species[dex][0];
  const maleOf = (dex: number) => data.species[dex][2];
  const breeds = (dex: number) => !groupsOf(dex).some((g) => g === 'undiscovered' || g === 'ditto');
  const isMale = (dex: number) => maleOf(dex) > 0;
  const isFemale = (dex: number) => maleOf(dex) >= 0 && maleOf(dex) < 1;
  const byEffort = (a: CandidateEntry, b: CandidateEntry) => RARITIES.indexOf(a.rarity) - RARITIES.indexOf(b.rarity) || a.minLevel - b.minLevel;

  const parents = data.noEgg.includes(dexId) ? [] : candidates.list.filter((e) => breeds(e.dex) && targets.includes(keyOf(...babyOf(e)))).sort(byEffort);
  const mothers = parents.filter((e) => isFemale(e.dex));
  const groups = [...new Set((mothers.length ? mothers : parents).flatMap((e) => groupsOf(e.dex)))];
  const shares = (e: CandidateEntry) => groupsOf(e.dex).filter((g) => groups.includes(g));
  const inLine = new Set(parents.map((e) => e.dex));

  const seen = new Set<number>();
  const partners = !mothers.length
    ? []
    : candidates.list
        .filter((e) => breeds(e.dex) && isMale(e.dex) && !inLine.has(e.dex) && shares(e).length > 0 && !seen.has(e.dex) && seen.add(e.dex))
        .sort(byEffort)
        .map((e) => ({ entry: e, groups: shares(e), passes: [] }));

  const baby = candidates.list.find((e) => e.dex === babyDex && labelOf(e) === babyForm) ?? candidates.list.find((e) => e.dex === babyDex)!;
  const eggMoves = (baby.learnset.egg ?? []).map((m) => candidates.moves[m]);
  if (babyDex === PICHU) eggMoves.push(VOLT_TACKLE);
  const normals = baby.form.abilities.length;
  const hidden = entry.form.hidden[0];

  return {
    entry,
    baby: { dex: babyDex, form: babyForm },
    parents,
    dittoOnly: !mothers.length,
    sameLine: mothers.some((m) => parents.some((f) => isMale(f.dex) && groupsOf(f.dex).some((g) => groupsOf(m.dex).includes(g)))),
    groups,
    partners,
    otherEgg: pair?.find((dex) => dex !== babyDex),
    hatchMinutes: data.species[babyDex][1] / 2,
    eggMoves,
    // Other abilities are equally likely: the hidden one is one of as many as there are normal ones.
    ...(hidden && baby.form.hidden.length > 0 && { hidden: { id: hidden, fromHidden: KEEP_HIDDEN, fromNormal: (1 - KEEP_NORMAL) / normals } }),
  };
}

const itself = (p: Partner) => p.passes.filter((x) => x.way.source !== 'egg').length;

/** Partners in the order they are worth using for these moves. */
export function rankPartners(candidates: CandidatesData, partners: Partner[], moves: string[]): Partner[] {
  const wanted = moves.filter((m) => m !== VOLT_TACKLE);
  if (!wanted.length) return partners;
  return partners
    .map((p) => {
      const passes = wanted.flatMap((move) => {
        const way = learnWay(p.entry, candidates.moves.indexOf(move));
        return way ? [{ move, way }] : [];
      });
      return { ...p, passes };
    })
    // A move it only has if it was bred onto it is worth less than one it learns.
    .sort((a, b) => itself(b) - itself(a) || b.passes.length - a.passes.length || effort(a.entry, a.passes.map((x) => x.way)) - effort(b.entry, b.passes.map((x) => x.way)));
}

/** Easiest Pokémon of any kind that know a move, to copy it from with a Mirror Herb. */
export function getDonors(candidates: CandidatesData, move: string, count: number): { entry: CandidateEntry; way: LearnWay }[] {
  const index = candidates.moves.indexOf(move);
  const seen = new Set<number>();
  return candidates.list
    .flatMap((entry) => {
      const way = learnWay(entry, index);
      return way && way.source !== 'egg' ? [{ entry, way }] : [];
    })
    .sort((a, b) => effort(a.entry, [a.way]) - effort(b.entry, [b.way]) || a.entry.minLevel - b.entry.minLevel)
    .filter(({ entry }) => !seen.has(entry.dex) && seen.add(entry.dex))
    .slice(0, count);
}

const choose = (n: number, k: number): number => (k < 0 || k > n ? 0 : k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k);

/** Chance that all `wanted` stats are 31 when both parents have 31 in them. */
export function getIvChance(wanted: number, inherited: number, oneCertain: boolean): number {
  const stats = oneCertain ? 5 : 6;
  const need = oneCertain ? wanted - 1 : wanted;
  const draws = oneCertain ? inherited - 1 : inherited;
  let chance = 0;
  for (let k = Math.max(0, draws - (stats - need)); k <= Math.min(need, draws); k++) {
    chance += ((choose(need, k) * choose(stats - need, draws - k)) / choose(stats, draws)) * (1 / 32) ** (need - k);
  }
  return chance;
}

export type HeldReason = 'lightBall' | 'nature' | 'ivs' | 'power';
export interface HeldItem {
  item: string;
  reason: HeldReason;
  stat?: keyof BaseStats;
}

export interface GoalChances {
  /** At most two, one per parent. */
  held: HeldItem[];
  parts: { id: 'ivs' | 'hidden' | 'shiny' | 'species'; chance: number }[];
  /** All of them in one egg. */
  chance: number;
}

/** Best use of the two item places, and the chance of an egg that has everything. */
export function getChances(data: BreedingData, plan: BreedingPlan, goals: BreedingSelection): GoalChances {
  const ivs = goals.ivs ?? [];
  const wants: HeldItem[] = [];
  if (goals.moves?.includes(VOLT_TACKLE)) wants.push({ item: LIGHT_BALL, reason: 'lightBall' });
  if (goals.nature) wants.push({ item: EVERSTONE, reason: 'nature' });
  if (ivs.length) {
    const base = plan.entry.form.baseStats;
    const best = [...ivs].sort((a, b) => (base?.[b] ?? 0) - (base?.[a] ?? 0))[0];
    const items: HeldItem[] = [
      { item: KNOT, reason: 'ivs' },
      { item: POWER_ITEMS[best], reason: 'power', stat: best },
    ];
    // With one place left, a single stat is better served by its Power item.
    wants.push(...(getIvChance(ivs.length, 3, true) > getIvChance(ivs.length, 5, false) ? items.reverse() : items));
  }
  const held = wants.slice(0, 2);
  const has = (reason: HeldReason) => held.some((h) => h.reason === reason);

  const parts: GoalChances['parts'] = [];
  if (ivs.length) parts.push({ id: 'ivs', chance: getIvChance(ivs.length, has('ivs') ? 5 : 3, has('power')) });
  if (goals.hidden && plan.hidden) parts.push({ id: 'hidden', chance: plan.hidden.fromHidden });
  if (goals.shiny) {
    const { rate, always, foreign } = data.shiny;
    parts.push({ id: 'shiny', chance: 1 / Math.floor(rate / always / (goals.foreign ? foreign : 1)) });
  }
  if (plan.otherEgg) parts.push({ id: 'species', chance: 0.5 });
  return { held, parts, chance: parts.reduce((p, x) => p * x.chance, 1) };
}

/** Every stat but the attack it does not use. */
export function getUsefulIvs({ form }: CandidateEntry): (keyof BaseStats)[] {
  const base = form.baseStats;
  if (!base) return STATS;
  return STATS.filter((k) => k !== (base.atk >= base.spa ? 'spa' : 'atk'));
}

/** A set as goals: every IV but that of an attack no move uses. */
export function getSetGoals({ nature, ability, moves }: Build, battle: BattleData): Pick<BreedingSelection, 'ivs' | 'nature' | 'hidden' | 'moves'> {
  const used = new Set(moves.map((m) => battle.moves[m.id].category));
  const eggMoves = moves.filter((m) => m.origin.source === 'egg').map((m) => m.id);
  const wanted = nature.toLowerCase();
  return {
    ivs: STATS.filter((k) => !(k === 'atk' && !used.has('physical')) && !(k === 'spa' && !used.has('special'))),
    nature: NATURES[wanted]?.up ? wanted : undefined,
    hidden: ability?.hidden || undefined,
    moves: eggMoves.length ? eggMoves : undefined,
  };
}

export function readBreeding(params: URLSearchParams): BreedingSelection {
  if (params.get('tab') !== 'breeding') return {};
  const list = (key: string) => params.get(key)?.split(',').filter(Boolean) ?? [];
  const ivs = STATS.filter((k) => list('iv').includes(k));
  const nature = params.get('nature') ?? '';
  const moves = list('moves').slice(0, MAX_MOVES);
  return {
    dexId: Number(params.get('pokemon')) || undefined,
    form: params.get('form') ?? undefined,
    ivs: ivs.length ? ivs : undefined,
    nature: Object.keys(NATURES).includes(nature) ? nature : undefined,
    hidden: params.has('hidden') || undefined,
    moves: moves.length ? moves : undefined,
    shiny: params.has('shiny') || undefined,
    foreign: params.has('foreign') || undefined,
  };
}

export function writeBreeding(params: URLSearchParams, s: BreedingSelection): void {
  if (!s.dexId) return;
  params.set('pokemon', String(s.dexId));
  if (s.form) params.set('form', s.form);
  if (s.ivs?.length) params.set('iv', s.ivs.join(','));
  if (s.nature) params.set('nature', s.nature);
  if (s.hidden) params.set('hidden', '1');
  if (s.moves?.length) params.set('moves', s.moves.join(','));
  if (s.shiny) params.set('shiny', '1');
  if (s.shiny && s.foreign) params.set('foreign', '1');
}
