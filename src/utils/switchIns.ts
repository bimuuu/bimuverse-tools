import type { BuildsData, TrainerEntry } from '../types';
import type { Foe } from './battleForms';
import { getAttackValues, toFighter, toFoeFighter, type Build, type BuildInput, type Matchup, type Verdict } from './buildAdvisor';
import { ABSORBS, type Fighter } from './damage';
import { assignFoes } from './teamAdvisor';
import { getMatchupMultiplier } from './typeEffectiveness';

/** Trainers of the normal mode who send out two Pokémon at once. */
const DOUBLE_BATTLES = new Set(['default-kanto-giovanni', 'default-hoenn-tell', 'default-hoenn-rocco']);

/** Only Default and Tough Gyms battle one against one. */
export const isSingleBattle = ({ id, mode }: Pick<TrainerEntry, 'id' | 'mode'>): boolean =>
  (mode === 'default' || mode === 'tough-gyms') && !DOUBLE_BATTLES.has(id);

/** A team member with its set worked out. */
export interface Ally {
  name: string;
  matchups: Matchup[];
  build: Build;
  input: BuildInput;
}

export interface SwitchIn {
  foe: Foe;
  /** What the recommended move does to it; only when it may come in during an attack. */
  hit: 'none' | 'weak' | 'fine';
  /** Who should face it, by position in the team. */
  member: number;
  /** Their best move, if any does damage. */
  move: string | null;
  verdict: Verdict;
}

export interface SwitchPlan {
  /** Whether the foe has a teammate it would rather send; if not, `next` comes once it faints. */
  willing: boolean;
  next: SwitchIn[];
  /** A move that hits both the foe and whoever comes in, if the recommended one does not. */
  safe: string | null;
}

const MAX_NEXT = 2;
/** How much better a teammate must match up, from 0 to 1. Ours: the game adds chance to closer calls. */
const WORTH_SWITCHING = 0.15;
const WEAK_HIT = 25;

/** Average over every pair of types, as the trainers' AI counts it. */
const getAverage = (user: Fighter, target: Fighter): number => {
  const types = user.typesBeforeTera ?? user.types;
  const hitting = types.filter((type) => ABSORBS[target.ability] !== type);
  const total = hitting.reduce((sum, type) => sum + target.types.reduce((s, def) => s + getMatchupMultiplier(type, def), 0), 0);
  return total / (types.length * target.types.length);
};

/** How well a foe's types match up against ours, from 0 to 1. */
const getEdge = (foe: Fighter, me: Fighter): number => (Math.min(1, getAverage(foe, me) / 2) + 1 - Math.min(1, getAverage(me, foe) / 2)) / 2;

const getStatTotal = ({ stats }: Fighter): number => stats.atk + stats.def + stats.spa + stats.spd + stats.spe;

/** The foe's teammates most likely to come in against `me`, as trainers in the game choose them: by types, then stats. */
export function getLikelyNext(active: Foe, foes: Foe[], me: Fighter, builds: BuildsData): { willing: boolean; next: Foe[] } {
  const current = toFoeFighter(active, builds);
  if (!current) return { willing: false, next: [] };
  const edge = getEdge(current, me);
  const others = foes.flatMap((foe) => {
    if (foe.slot === active.slot) return [];
    // It changes form only after it is out.
    const fighter = toFoeFighter({ ...foe, form: undefined }, builds);
    return fighter ? [{ foe, edge: getEdge(fighter, me), stats: getStatTotal(fighter) }] : [];
  });
  // A Dynamaxed Pokémon hardly ever leaves.
  const better = active.form?.hp ? [] : others.filter((o) => o.edge - edge >= WORTH_SWITCHING);
  const rate = (o: (typeof others)[number]) => Math.sin(((better.length ? o.edge - edge : o.edge) * Math.PI) / 2) * o.stats;
  const next = (better.length ? better : others).sort((a, b) => rate(b) - rate(a)).slice(0, MAX_NEXT);
  return { willing: better.length > 0, next: next.map((o) => o.foe) };
}

const RANKS: Record<Verdict, number> = { good: 2, even: 1, avoid: 0 };

/** What to do when the foe `member` is fighting gives way to a teammate. */
export function getSwitchPlan(team: Ally[], member: number, active: Foe, foes: Foe[]): SwitchPlan | null {
  const { matchups, build, input } = team[member];
  const { willing, next } = getLikelyNext(active, foes, toFighter(build, input), input.builds);
  const used = matchups.find((m) => m.foe.slot === active.slot)?.best;
  const best = used && used.damage.max > 0 ? used.id : null;
  const values = new Map(next.map((foe) => [foe.slot, getAttackValues(build, foe, input)]));
  const assigned = assignFoes(team.map((m) => m.matchups));

  const plans = next.flatMap((foe): SwitchIn[] => {
    const mine = matchups.find((m) => m.foe.slot === foe.slot);
    if (!mine) return [];
    const other = assigned.find((a) => a.matchup.foe.slot === foe.slot)!;
    // Changing costs a turn, so staying is fine unless someone else is clearly better.
    const leaves = other.member !== member && RANKS[other.matchup.verdict] > RANKS[mine.verdict];
    const matchup = leaves ? other.matchup : mine;
    const value = best ? values.get(foe.slot)!.get(best) ?? 0 : 0;
    return [
      {
        foe,
        hit: !willing || !best || value >= WEAK_HIT ? 'fine' : value > 0 ? 'weak' : 'none',
        member: leaves ? other.member : member,
        move: matchup.best && matchup.best.damage.max > 0 ? matchup.best.id : null,
        verdict: matchup.verdict,
      },
    ];
  });
  if (!plans.length) return null;

  let safe: string | null = null;
  const risky = plans.filter((p) => p.hit !== 'fine');
  if (best && risky.length) {
    const now = getAttackValues(build, active, input);
    const enough = Math.min(100, now.get(best) ?? 0) / 2;
    let most = 0;
    for (const [id, value] of now) {
      const least = Math.min(...plans.map((p) => values.get(p.foe.slot)!.get(id) ?? 0));
      if (id !== best && value >= enough && least >= WEAK_HIT && least > most) [safe, most] = [id, least];
    }
  }
  return { willing, next: plans, safe };
}
