import { useSyncExternalStore } from 'react';
import type { ItemFinderData, ItemGroup } from '../types';
import { searchItems, type ItemEntry } from './itemFinder';

/** What the player wants to buy, in the order it was added. */
export type Basket = readonly (readonly [id: string, count: number])[];

const KEY = 'bimuverse-basket';
export const MAX_COUNT = 9999;

const isRow = (row: unknown): row is [string, number] => Array.isArray(row) && typeof row[0] === 'string' && Number.isInteger(row[1]) && row[1] > 0 && row[1] <= MAX_COUNT;

function read(): Basket {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter(isRow) : [];
  } catch {
    return []; // unreadable: start over
  }
}

let basket: Basket | null = null;
const listeners = new Set<() => void>();
const current = (): Basket => (basket ??= read());

function save(next: Basket): void {
  basket = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage is unavailable: the basket lasts for this visit
  }
  listeners.forEach((tell) => tell());
}

const subscribe = (tell: () => void) => {
  // Another tab changed it.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    basket = null;
    tell();
  };
  listeners.add(tell);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(tell);
    window.removeEventListener('storage', onStorage);
  };
};

export const useBasket = (): Basket => useSyncExternalStore(subscribe, current);
export const countInBasket = (list: Basket, id: string): number => list.find(([key]) => key === id)?.[1] ?? 0;

/** Zero takes it out. */
export function setInBasket(id: string, count: number): void {
  const n = Math.min(MAX_COUNT, Math.max(0, count));
  const list = current();
  if (!n) save(list.filter(([key]) => key !== id));
  else if (countInBasket(list, id)) save(list.map((row) => (row[0] === id ? [id, n] : row)));
  else save([...list, [id, n]]);
}
export const addToBasket = (id: string, count = 1): void => setInBasket(id, countInBasket(current(), id) + count);
export const emptyBasket = (): void => save([]);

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
