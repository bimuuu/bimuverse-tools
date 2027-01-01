import type { BattleData, BuildsData, CandidatesData, PokemonType, SpawnEntry, TrainerEntry, TrainerPokemon } from '../types';
import { applyForm, getFoes, type Foe } from './battleForms';
import { getLearnableMoves, type Build, type Matchup } from './buildAdvisor';
import { getAttackType, getDefenceMultiplier } from './damage';
import type { Evaluated } from './evaluateMember';
import { getBaseStatTotal } from './statSummary';
import { evaluateCandidates, HANDICAPS, RARITY_LIMITS, type Candidate, type RarityLimit } from './teamAdvisor';
import { ALL_TYPES } from './typeEffectiveness';

const STAT_ORDER = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const;
/** Sets of the foe that are planned for; the game's most common ones come first. */
const FOE_SETS = 3;

/** Needs a Terastallization to be more than a weak Normal move. */
const NEEDS_TERA = 'terablast';

/** The best plain attack of a type it can have at its level. */
function getOwnTypeMove(type: PokemonType, learnable: Iterable<string>, battle: BattleData, builds: BuildsData): string[] {
  let best = '';
  let most = 0;
  for (const id of learnable) {
    const move = battle.moves[id];
    const x = builds.traits[id];
    if (move?.type !== type || move.category === 'status' || !move.power || x?.faints || x?.situational || x?.delayed || x?.charge || x?.recharge || x?.selfDrop) continue;
    const worth = (move.power * (move.accuracy ?? 100)) / 100;
    if (worth > most) [best, most] = [id, worth];
  }
  return best ? [best] : [];
}

/** One foe for each set it commonly runs. It may have any attack of the set's list, not only the likeliest four. */
export function getSetFoes({ pokemon, details, form, options }: Evaluated, level: number, battle: BattleData, builds: BuildsData): Foe[] {
  const learnable = getLearnableMoves(details.learnsets[form.learnset], level);
  const getMoves = (base: Build) => {
    const known = [...new Set([...base.moves.map((m) => m.id), ...(base.set?.moves ?? []).filter((id) => learnable.has(id))])].filter((id) => id !== NEEDS_TERA);
    const has = (type: PokemonType) => known.some((id) => battle.moves[id]?.type === type && battle.moves[id].category !== 'status');
    return [...known, ...form.types.filter((type) => !has(type)).flatMap((type) => getOwnTypeMove(type, learnable.keys(), battle, builds))];
  };
  return options.slice(0, FOE_SETS).map(({ base }, slot) => ({
    slot,
    mon: {
      species: `${pokemon.name}${form.label ? ` ${form.label}` : ''}`,
      item: base.items[0] ?? '',
      ability: base.ability?.id ?? '',
      level,
      nature: base.nature,
      teraType: '',
      shiny: false,
      gigantamax: false,
      evs: STAT_ORDER.map((key) => base.evs[key] ?? 0),
      ivs: STAT_ORDER.map(() => 31),
      moves: getMoves(base),
      types: form.types,
      baseStats: form.baseStats,
      role: base.role ?? '',
      sprite: form.sprite ?? pokemon.sprite,
    },
  }));
}

/** The trainer's star: the highest level, then a Mega, then the highest stats. */
export function getAceSlot({ team }: TrainerEntry): number {
  const worth = ({ level, forms, baseStats }: TrainerPokemon) =>
    level * 10000 + (forms?.some((f) => f.kind === 'mega') ? 5000 : 0) + (baseStats ? getBaseStatTotal(baseStats) : 0);
  return team.reduce((best, mon, i) => (worth(mon) > worth(team[best]) ? i : best), 0);
}

/** `form` as in getFoes. */
export const getTrainerFoe = (trainer: TrainerEntry, slot = getAceSlot(trainer), form?: number): Foe[] =>
  getFoes(trainer.team, trainer.team.map(() => form)).filter((f) => f.slot === slot);

export interface FoeSummary {
  /** Attack types that hit it super effectively, hardest first. */
  weak: [PokemonType, number][];
  /** Attack types to leave at home. */
  resists: [PokemonType, number][];
  /** Abilities that get in the way of attacking it. */
  abilities: string[];
  /** Types of its own attacks. */
  attacks: PokemonType[];
}

/** They soften or stop attacks in ways the types do not show. */
const GUARDS = new Set([
  'disguise', 'iceface', 'sturdy', 'multiscale', 'shadowshield', 'filter', 'solidrock', 'prismarmor', 'soundproof', 'bulletproof', 'fluffy', 'furcoat',
  'icescales', 'punkrock', 'unaware', 'intimidate', 'roughskin', 'ironbarbs', 'queenlymajesty', 'dazzling', 'armortail', 'goodasgold', 'magicbounce', 'marvelscale',
]);

const compact = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

/** `abilities` are all it can have. When there is only one, the lists take it into account. */
export function summarizeFoe(foes: Foe[], abilities: string[], battle: BattleData): FoeSummary {
  const mon: TrainerPokemon = applyForm(foes[0].mon, foes[0].form);
  const ids = [...new Set(abilities.map(compact))].filter(Boolean);
  const known = ids.length === 1 ? ids[0] : '';
  const hit = (type: PokemonType, ability: string) => getDefenceMultiplier(type, mon.types, ability);
  const all = ALL_TYPES.map((type) => [type, hit(type, known)] as [PokemonType, number]);
  return {
    weak: all.filter(([, x]) => x > 1).sort((a, b) => b[1] - a[1]),
    resists: all.filter(([, x]) => x < 1).sort((a, b) => a[1] - b[1]),
    abilities: ids.filter((id) => GUARDS.has(id) || ALL_TYPES.some((type) => hit(type, id) < hit(type, ''))),
    attacks: [
      ...new Set(
        foes.flatMap((f) =>
          f.mon.moves.flatMap((name) => {
            const move = battle.moves[compact(name)];
            return move && move.category !== 'status' ? [getAttackType(move, compact(f.mon.ability))] : [];
          }),
        ),
      ),
    ],
  };
}

/** Not fully evolved ones do well with an Eviolite only, so a final form that is about as good comes first. */
const EVOLVES_COST = 1.5;
const average = (matchups: Matchup[]) => matchups.reduce((sum, m) => sum + m.score, 0) / Math.max(1, matchups.length);
/** How many of the foe's sets it beats. */
export const countWins = (matchups: Matchup[]) => matchups.filter((m) => m.verdict === 'good').length;

export interface Counter {
  dexId: number;
  form?: string;
  types: PokemonType[];
  sprite?: string;
  build: Build;
  matchups: Matchup[];
}

/** The best first. */
export const sortCounters = <T extends { matchups: Matchup[]; evolves?: boolean }>(list: T[]): T[] => {
  const worth = (c: T) => average(c.matchups) - (c.evolves ? EVOLVES_COST : 0);
  return [...list].sort((a, b) => worth(b) - worth(a));
};

export type CounterCandidate = Counter & Pick<Candidate, 'entry'>;

/** The best answers: one per evolution line. A Pokémon that beats no set is no answer. */
export function rankCounters(candidates: Candidate[], limit: RarityLimit, count: number): CounterCandidate[] {
  const most = RARITY_LIMITS.indexOf(limit);
  const allowed = candidates.filter((c) => {
    const rarity = RARITY_LIMITS.indexOf(c.entry.rarity as RarityLimit); // -1 for Legendary and Mythical
    return countWins(c.matchups) > 0 && !HANDICAPS.has(c.build.ability?.id ?? '') && (limit === 'special' || (!c.special && rarity >= 0 && rarity <= most));
  });
  const lines = new Set<number>();
  const result: CounterCandidate[] = [];
  for (const c of sortCounters(allowed)) {
    if (lines.has(c.entry.root)) continue;
    lines.add(c.entry.root);
    result.push({ entry: c.entry, dexId: c.entry.dex, form: c.entry.form.label, types: c.types, sprite: c.entry.form.sprite, build: c.build, matchups: c.matchups });
    if (result.length === count) break;
  }
  return result;
}

// Kept while the visitor looks at other pages.
let last: { key: string; list: Promise<Candidate[] | null> } | null = null;

export async function findCounters(key: string, data: CandidatesData, foes: Foe[], level: number, levelMovesOnly: boolean, spawns: SpawnEntry[], battle: BattleData, builds: BuildsData, signal: AbortSignal): Promise<Candidate[] | null> {
  if (last?.key === key) return last.list;
  const names = new Map(spawns.flatMap((s) => (s.dexId ? [[s.dexId, s.name] as const] : [])));
  const list = await evaluateCandidates(data, { names, foes, level, levelMovesOnly, balloonPops: true, battle, builds }, signal);
  if (list) last = { key, list: Promise.resolve(list) };
  return list;
}
