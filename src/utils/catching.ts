import type { CatchBall, CatchCondition, CatchHp, CatchSelection, CatchStatus, CatchingData, PokemonDetailForm, PokemonDetails } from '../types';
import { triesFor } from './shiny';

export const CATCH_HP: CatchHp[] = ['full', 'half', 'low', 'one'];
export const CATCH_STATUS: CatchStatus[] = ['none', 'weak', 'sleep'];
/** Only one of a pair can be true. */
const PAIRS: [CatchCondition, CatchCondition][] = [
  ['dim', 'dark'],
  ['mate', 'twin'],
];
const IN_BATTLE: CatchCondition[] = ['late', 'mate', 'twin'];
/** The meal has a switch of its own. */
export type PlaceCondition = Exclude<CatchCondition, 'meal'>;
export const CATCH_CONDITIONS: PlaceCondition[] = ['late', 'dim', 'dark', 'water', 'wilds', 'moon', 'fished', 'caught', 'mate', 'twin'];
const ALL_CONDITIONS: CatchCondition[] = ['meal', ...CATCH_CONDITIONS];

const HP_LEFT: Record<CatchHp, number> = { full: 1, half: 0.5, low: 0.2, one: 0.01 };
const STATUS_BONUS: Record<CatchStatus, number> = { none: 1, weak: 1.5, sleep: 2.5 };
export const DEFAULT_LEVEL = 50;
const SURE = 0.9;

export interface CatchTarget {
  rate: number;
  kg: number;
  types: string[];
  speed: number;
  beast: boolean;
  /** Share of males, or -1 when genderless. */
  maleRatio: number;
}

export function getTarget(data: CatchingData, details: PokemonDetails, dexId: number, form: PokemonDetailForm): CatchTarget {
  const own = form.label ? data.forms[dexId]?.[form.label] : undefined;
  return {
    rate: own?.rate ?? details.catchRate,
    kg: own?.weight ?? details.weight,
    types: form.types,
    speed: form.baseStats?.spe ?? 0,
    beast: data.beasts.includes(dexId),
    maleRatio: details.maleRatio,
  };
}

const has = ({ on }: CatchSelection, condition: CatchCondition) => Boolean(on?.includes(condition));
export const getLevel = ({ level }: CatchSelection) => level ?? DEFAULT_LEVEL;
export const getOwnLevel = (s: CatchSelection) => s.own ?? getLevel(s);

/** Turns a condition on or off. The other one of its pair goes off. */
export function toggleCondition(s: CatchSelection, condition: CatchCondition): CatchSelection {
  const other = PAIRS.find((pair) => pair.includes(condition))?.find((c) => c !== condition);
  const on = has(s, condition) ? s.on!.filter((c) => c !== condition) : [...(s.on ?? []).filter((c) => c !== other), condition];
  return { ...s, on: on.length ? on : undefined };
}

/** Conditions that can apply to this Pokémon. */
export const getConditions = ({ maleRatio }: CatchTarget, { out }: CatchSelection): PlaceCondition[] =>
  CATCH_CONDITIONS.filter(
    (c) => !(out && IN_BATTLE.includes(c)) && !(c === 'mate' && maleRatio < 0) && !(c === 'twin' && (maleRatio <= 0 || maleRatio >= 1)),
  );

/** A Quick Ball only counts on the first turn, when nothing has happened to the Pokémon yet. */
const isOpening = (s: CatchSelection) => !s.out && !s.hp && !s.status && !has(s, 'late');

/** Multiplier of a ball, as in Cobblemon's CatchRateModifiers. */
export function getMultiplier(ball: CatchBall, target: CatchTarget, s: CatchSelection): number {
  const level = getLevel(s);
  const when = (met: boolean, x = ball.x) => (met ? x : 1);
  switch (ball.needs) {
    case undefined:
      return ball.x;
    case 'out':
      return when(Boolean(s.out));
    case 'fast':
      return when(target.speed >= 100);
    case 'heavy':
      return target.kg >= 300 ? 4 : target.kg >= 200 ? 2.5 : target.kg >= 100 ? 1.5 : 1;
    case 'net':
      return when(target.types.some((type) => type === 'water' || type === 'bug'));
    case 'beast':
      return target.beast ? ball.x : 0.1;
    case 'nest':
      return level < 30 ? (41 - level) / 10 : 1;
    case 'level': {
      if (s.out) return 1;
      const own = getOwnLevel(s);
      return own > level * 4 ? 4 : own > level * 2 ? 3 : own > level ? 2 : 1;
    }
    case 'love':
      return s.out ? 1 : has(s, 'twin') ? 8 : when(has(s, 'mate'), 2.5);
    case 'moon':
      return when(has(s, 'moon'));
    case 'dusk':
      return has(s, 'dark') ? 3.5 : when(has(s, 'dim'), 3);
    case 'timer':
      return when(!s.out && has(s, 'late'));
    case 'quick':
      return when(isOpening(s));
    case 'sleep':
      return when(s.status === 'sleep');
    case 'water':
    case 'wilds':
    case 'fished':
    case 'caught':
      return when(has(s, ball.needs));
    case 'always':
      return Infinity;
  }
}

/** Chance of one throw, as in CobblemonCaptureCalculator: four shakes that must all hold. Critical captures are left out. */
export function getCatchChance(target: CatchTarget, s: CatchSelection, ball: number, meal: number): number {
  if (ball === Infinity) return 1;
  const level = getLevel(s);
  const hp = 3 - 2 * HP_LEFT[s.hp ?? 'full'];
  let rate = ((hp * target.rate * (has(s, 'meal') ? meal : 1) * (s.out ? 0.5 : 1) * ball) / 3) * STATUS_BONUS[s.status ?? 'none'];
  if (level < 13) rate *= Math.max(Math.trunc((36 - 2 * level) / 10), 1);
  // Whole numbers in the game's code, so nothing happens until the gap is 50 levels.
  if (isOutleveled(s)) rate *= 0.1;
  const shake = Math.min(1, Math.round(65536 / (255 / rate) ** 0.1875) / 65537);
  return shake ** 4;
}
export const isOutleveled = (s: CatchSelection) => !s.out && getLevel(s) - getOwnLevel(s) >= 50;

export interface BallResult {
  ball: CatchBall;
  x: number;
  chance: number;
  /** Balls to bring for a 90% chance. */
  count: number;
  cost: number;
  /** The bonus only counts for one throw. */
  once: boolean;
  /** Works like a plain ball here. */
  plain: boolean;
}

const isAncient = ({ id }: CatchBall) => id.includes('ancient');

export function rankBalls(data: CatchingData, target: CatchTarget, s: CatchSelection): BallResult[] {
  return data.balls
    .filter((ball) => ball.needs !== 'always')
    .map((ball) => {
      const x = getMultiplier(ball, target, s);
      const chance = getCatchChance(target, s, x, data.meal.x);
      const once = ball.needs === 'quick' && x > 1;
      const count = once || chance >= SURE ? 1 : triesFor(chance, SURE);
      return { ball, x, chance, count, cost: count * (ball.price ?? Infinity), once, plain: x <= 1 };
    })
    .sort((a, b) => Math.round(b.chance * 1000) - Math.round(a.chance * 1000) || a.cost - b.cost || Number(isAncient(a.ball)) - Number(isAncient(b.ball)));
}

const TOP = 3;
export interface Advice {
  top: BallResult[];
  /** The one of `top` that costs least until the catch. */
  cheapest: BallResult | undefined;
}

/** The best balls, one per multiplier, always with the one that costs least in the end. */
export function getAdvice(ranked: BallResult[]): Advice {
  const distinct = ranked.filter((r, i) => ranked.findIndex((o) => o.x === r.x && o.once === r.once) === i);
  const cheapest = distinct.filter((r) => !r.once).reduce<BallResult | undefined>((best, r) => (!best || r.cost < best.cost ? r : best), undefined);
  const top = distinct.slice(0, TOP);
  if (cheapest && !top.includes(cheapest)) top[TOP - 1] = cheapest;
  return { top, cheapest };
}

export type CatchTipId = 'battle' | 'one' | 'sleep' | 'meal' | 'late' | 'dim';
export interface CatchTip {
  id: CatchTipId;
  next: CatchSelection;
  best: BallResult;
  /** Best chance as things are, with a ball that keeps its bonus. */
  now: number;
}

const WORTH_IT = 1.15;
/** What the player can do to get better odds, the most helpful first. */
export function getTips(data: CatchingData, target: CatchTarget, s: CatchSelection): CatchTip[] {
  const bestOf = (sel: CatchSelection) => rankBalls(data, target, sel).find((r) => !r.once)!;
  const now = bestOf(s).chance;
  const options: [CatchTipId, CatchSelection | false][] = [
    ['battle', Boolean(s.out) && { ...s, out: undefined }],
    ['one', s.hp !== 'one' && { ...s, hp: 'one' }],
    ['sleep', s.status !== 'sleep' && { ...s, status: 'sleep' }],
    ['meal', !has(s, 'meal') && toggleCondition(s, 'meal')],
    ['late', !s.out && !has(s, 'late') && toggleCondition(s, 'late')],
    ['dim', !has(s, 'dim') && !has(s, 'dark') && toggleCondition(s, 'dim')],
  ];
  return options
    .flatMap(([id, next]) => (next ? [{ id, next, best: bestOf(next), now }] : []))
    .filter((tip) => tip.best.chance > now * WORTH_IT)
    .sort((a, b) => b.best.chance - a.best.chance)
    .slice(0, 3);
}

const oneOf = <T extends string>(list: T[], value: string | null) => list.find((v) => v === value);
const readLevel = (value: string | null) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 100 ? n : undefined;
};

export function readCatching(params: URLSearchParams): CatchSelection {
  if (params.get('tab') !== 'catching') return {};
  const wanted = params.get('on')?.split(',') ?? [];
  const on = ALL_CONDITIONS.filter((c) => wanted.includes(c) && !PAIRS.some(([first, second]) => c === second && wanted.includes(first)));
  const hp = oneOf(CATCH_HP, params.get('hp'));
  const status = oneOf(CATCH_STATUS, params.get('status'));
  return {
    dexId: Number(params.get('pokemon')) || undefined,
    form: params.get('form') ?? undefined,
    hp: hp === 'full' ? undefined : hp,
    status: status === 'none' ? undefined : status,
    out: params.has('out') || undefined,
    level: readLevel(params.get('level')),
    own: readLevel(params.get('own')),
    on: on.length ? on : undefined,
  };
}

export function writeCatching(params: URLSearchParams, s: CatchSelection): void {
  if (!s.dexId) return;
  params.set('pokemon', String(s.dexId));
  if (s.form) params.set('form', s.form);
  if (s.hp) params.set('hp', s.hp);
  if (s.status) params.set('status', s.status);
  if (s.out) params.set('out', '1');
  if (s.level) params.set('level', String(s.level));
  if (s.own) params.set('own', String(s.own));
  if (s.on?.length) params.set('on', s.on.join(','));
}
