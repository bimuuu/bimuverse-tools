import type { MoneyData, MoneySelection, MoneyView, TrainerEntry } from '../types';

export interface Payout {
  min: number;
  average: number;
  max: number;
}

/** What winning a battle pays, from the levels of the whole losing team. Follows battleVictory of CobbleDollars. */
export function getBattlePayout(levels: number[], multiplier: number): Payout {
  const sum = levels.reduce((n, level) => n + level, 0);
  const base = Math.max(1, Math.trunc(sum * 5 * levels.reduce((n, level) => n + level / 50, 0)));
  // A random bonus from half the base up to, but not including, twice the base.
  const low = Math.trunc(base / 2);
  const high = base * 2 - 1;
  const pay = (bonus: number) => Math.trunc((base + bonus) * multiplier);
  return { min: pay(low), average: Math.round((base + (low + high) / 2) * multiplier), max: pay(high) };
}
export const getTrainerPayout = (trainer: TrainerEntry, multiplier: number): Payout =>
  getBattlePayout(trainer.team.map((p) => p.level), multiplier);

export type MoneyWayId = 'wild' | 'raidsLow' | 'emeralds' | 'gyms' | 'ppUp' | 'raidsMid' | 'champions' | 'gimmighoul' | 'raidsHigh' | 'expeditions' | 'dive';
export type MoneyUnit = 'win' | 'item' | 'hour' | 'trip';
export interface MoneyWay {
  id: MoneyWayId;
  unit: MoneyUnit;
  /** Lowest and highest payout; the same where there is only one. */
  min: number;
  max: number;
}
export type MoneyStage = 'early' | 'middle' | 'late' | 'added';

export const WILD_LEVELS = [20, 50, 75, 100];
export const RAID_STARS_OF: Partial<Record<MoneyWayId, number[]>> = { raidsLow: [1, 2, 3], raidsMid: [4, 5], raidsHigh: [6, 7] };

export const getPastureHour = ({ pasture, items }: MoneyData): number => pasture.average * pasture.perHour * items[pasture.coin].price;

export function getMoneyWays(data: MoneyData, trainers: TrainerEntry[]): Record<MoneyStage, MoneyWay[]> {
  const pay = (level: number) => getBattlePayout([level], data.multiplier).average;
  const raids = (id: MoneyWayId): MoneyWay => {
    const stars = RAID_STARS_OF[id]!;
    return { id, unit: 'win', min: data.raids[stars[0] - 1][0], max: data.raids[stars[stars.length - 1] - 1][0] };
  };
  const team = (id: MoneyWayId, champion: boolean): MoneyWay => {
    const list = trainers.filter((t) => (t.role === 'champion') === champion).map((t) => getTrainerPayout(t, data.multiplier).average);
    return { id, unit: 'win', min: Math.min(...list), max: Math.max(...list) };
  };
  const one = (id: MoneyWayId, unit: MoneyUnit, amount: number): MoneyWay => ({ id, unit, min: amount, max: amount });
  const trips = data.expeditions.map(([, money]) => money);
  return {
    early: [{ id: 'wild', unit: 'win', min: pay(WILD_LEVELS[0]), max: pay(100) }, raids('raidsLow'), one('emeralds', 'item', data.items['minecraft:emerald'].price)],
    middle: [team('gyms', false), one('ppUp', 'item', data.items['cobblemon:pp_up'].price), raids('raidsMid')],
    late: [one('gimmighoul', 'hour', getPastureHour(data)), team('champions', true), raids('raidsHigh')],
    added: [
      one('dive', 'hour', Math.round((data.dive.average * data.items[data.pasture.coin].price * 3600) / data.dive.seconds)),
      { id: 'expeditions', unit: 'trip', min: Math.min(...trips), max: Math.max(...trips) },
    ],
  };
}

export interface Sale {
  total: number;
  /** What to sell once as much as possible is put together. */
  packed: [id: string, count: number][];
  packedTotal: number;
}
/** The price of a pile, as it is and packed into the biggest things made of nothing else. */
export function getSale({ items }: MoneyData, id: string, count: number): Sale {
  const packed: [string, number][] = [];
  let current = id;
  let left = count;
  for (;;) {
    const next = Object.keys(items).find((key) => items[key].from?.length === 1 && items[key].from![0][0] === current);
    const size = next ? items[next].from![0][1] : 0;
    if (!next || left < size) break;
    if (left % size) packed.push([current, left % size]);
    left = Math.floor(left / size);
    current = next;
  }
  if (left) packed.push([current, left]);
  packed.reverse();
  return { total: items[id].price * count, packed, packedTotal: packed.reduce((n, [key, k]) => n + items[key].price * k, 0) };
}

export const MAX_GOAL = 1e12;
/** Digits only, so "50,000" and "50 000" work. 0 when there is no usable amount. */
export function parseAmount(text: string): number {
  const digits = text.replace(/[\s,]/g, '');
  return /^\d+$/.test(digits) ? Math.min(Number(digits), MAX_GOAL) : 0;
}
export const formatMoney = (n: number): string => Math.round(n).toLocaleString('en-US');

/** The ways to earn, unless a calculator was asked for. */
export const getMoneyView = ({ view, goal, calc }: MoneySelection): MoneyView => view ?? (calc && !goal ? 'calc' : 'ways');

export function readMoney(params: URLSearchParams): MoneySelection {
  if (params.get('tab') !== 'money') return {};
  const calc = params.get('calc');
  const view = params.get('view');
  return {
    goal: parseAmount(params.get('goal') ?? '') || undefined,
    item: params.get('item') ?? undefined,
    sell: params.get('sell') ?? undefined,
    view: view === 'calc' || view === 'ways' ? view : undefined,
    calc: calc === 'sell' || calc === 'buy' || calc === 'pasture' ? calc : undefined,
  };
}
export function writeMoney(params: URLSearchParams, { goal, item, calc, sell, view }: MoneySelection): void {
  if (view && view !== getMoneyView({ goal, calc: calc === 'battle' ? undefined : calc })) params.set('view', view);
  if (goal) params.set('goal', String(goal));
  if (goal && item) params.set('item', item);
  if (calc && calc !== 'battle') params.set('calc', calc);
  if (calc === 'sell' && sell) params.set('sell', sell);
}

export const SELL_GROUPS = ['popular', 'vitamins', 'healing', 'valuables', 'food', 'vanilla'] as const;
export type SellGroup = (typeof SELL_GROUPS)[number];

/** Worth selling and easy to come by. */
const POPULAR = ['cobblemon:pp_up', 'cobblemon:pp_max', 'minecraft:emerald', 'cobblemon:relic_coin', 'cobblemon:max_revive', 'minecraft:elytra'];

/** The bank buys food besides these, so anything else is food. */
function sellGroupOf(id: string): SellGroup {
  if (/feather|relic_coin|emerald|elytra/.test(id)) return 'valuables';
  if (/:(pp_up|pp_max|hp_up|protein|iron|calcium|zinc|carbos)$/.test(id)) return 'vitamins';
  if (/potion|revive|ether$|elixir|full_restore/.test(id)) return 'healing';
  return id.startsWith('minecraft:') ? 'vanilla' : 'food';
}

/** What the bank buys of one kind, dearest first. */
export const getSellItems = ({ items }: MoneyData, group: SellGroup): string[] =>
  group === 'popular'
    ? POPULAR.filter((id) => items[id])
    : Object.keys(items)
        .filter((id) => sellGroupOf(id) === group)
        .sort((a, b) => items[b].price - items[a].price);

export const findSellGroup = (id: string): SellGroup => (POPULAR.includes(id) ? 'popular' : sellGroupOf(id));
