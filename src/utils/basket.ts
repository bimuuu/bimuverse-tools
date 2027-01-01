import type { ItemFinderData, ItemGroup } from '../types';
import { searchItems, type ItemEntry } from './itemFinder';
import { createSavedList } from './savedList';

/** What the player wants to buy, in the order it was added. */
export type Basket = readonly (readonly [id: string, count: number])[];

export const MAX_COUNT = 9999;

const isRow = (row: unknown): row is Basket[number] => Array.isArray(row) && typeof row[0] === 'string' && Number.isInteger(row[1]) && row[1] > 0 && row[1] <= MAX_COUNT;

const basket = createSavedList('bimuverse-basket', isRow, Infinity);
export const readBasket = basket.get;
export const parseBasket = basket.parse;
export const saveBasket = basket.set;

export const useBasket = basket.use;
export const countInBasket = (list: Basket, id: string): number => list.find(([key]) => key === id)?.[1] ?? 0;

/** Zero takes it out. */
export function setInBasket(id: string, count: number): void {
  const n = Math.min(MAX_COUNT, Math.max(0, count));
  const list = readBasket();
  if (!n) saveBasket(list.filter(([key]) => key !== id));
  else if (countInBasket(list, id)) saveBasket(list.map((row) => (row[0] === id ? [id, n] : row)));
  else saveBasket([...list, [id, n]]);
}
export const addToBasket = (id: string, count = 1): void => setInBasket(id, countInBasket(readBasket(), id) + count);
export const emptyBasket = (): void => saveBasket([]);

export interface BasketRow {
  id: string;
  count: number;
  price: number;
  /** Shops that ask more for it. */
  dearer: [place: number, price: number][];
}
export interface ShopVisit {
  place: number;
  rows: BasketRow[];
  total: number;
}

/** Each item from its cheapest shop. Where several ask the same, the one with the most of the list. */
export function planShopping({ items }: ItemFinderData, list: Basket): { visits: ShopVisit[]; total: number } {
  const wanted = list.flatMap(([id, count]) => {
    const shops = items[id]?.shops;
    if (!shops) return [];
    const price = Math.min(...shops.map(([, p]) => p));
    return [{ id, count, price, cheapest: shops.filter(([, p]) => p === price).map(([place]) => place), dearer: shops.filter(([, p]) => p > price) }];
  });
  const sells = (place: number) => wanted.filter((w) => w.cheapest.includes(place)).length;
  const visits = new Map<number, ShopVisit>();
  for (const { cheapest, ...row } of wanted) {
    const place = cheapest.reduce((best, p) => (sells(p) > sells(best) ? p : best));
    const visit = visits.get(place) ?? { place, rows: [], total: 0 };
    visit.rows.push(row);
    visit.total += row.price * row.count;
    visits.set(place, visit);
  }
  const all = [...visits.values()].sort((a, b) => b.rows.length - a.rows.length);
  return { visits: all, total: all.reduce((n, visit) => n + visit.total, 0) };
}

export const BUY_KINDS = ['popular', 'ball', 'care', 'battle', 'evolution', 'tm', 'berry', 'other', 'minecraft'] as const satisfies readonly (ItemGroup | 'popular')[];
export type BuyKind = (typeof BUY_KINDS)[number];

/** What most players run out of or save up for. */
const POPULAR = ['poke_ball', 'great_ball', 'ultra_ball', 'quick_ball', 'super_potion', 'hyper_potion', 'full_heal', 'revive', 'pp_up', 'leftovers', 'exp_share', 'everstone'].map((id) => `cobblemon:${id}`);

/** Items a shop sells: those that match the search, or else one kind of them. */
export function getBuyItems(data: ItemFinderData, kind: BuyKind, search: string): ItemEntry[] {
  if (!search.trim() && kind === 'popular') return POPULAR.filter((id) => data.items[id]?.shops).map((id) => ({ id, item: data.items[id] }));
  return searchItems(data, kind === 'popular' || search.trim() ? '' : kind, search).filter(({ item }) => item.shops);
}
