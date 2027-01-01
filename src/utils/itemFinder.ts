import type { FinderItem, ItemFinderData, ItemGroup, ItemPlaceKind, ItemRecipe } from '../types';
import { applyFilters } from './filterCounts';

export const ITEM_GROUPS: ItemGroup[] = ['battle', 'evolution', 'ball', 'care', 'berry', 'legendary', 'forms', 'tm', 'food', 'other', 'minecraft'];

/** Ways worth looking for on their own; the page can be narrowed down to one of them. */
export const ITEM_WAYS = ['shop', 'craft', 'drop', 'chest'] as const;
export type ItemWayFilter = (typeof ITEM_WAYS)[number];

export type ItemWayKind = 'craft' | 'grow' | 'mine' | 'notes' | 'drop' | 'gacha' | ItemPlaceKind;
export type FoundRow = NonNullable<FinderItem['found']>[number];
/** One kind of way, with its best options first. */
export type ItemWay =
  | { kind: 'craft'; recipes: ItemRecipe[] }
  | { kind: 'shop'; shops: [place: number, price: number][] }
  | { kind: 'grow'; grow: NonNullable<FinderItem['grow']> }
  | { kind: 'mine'; blocks: string[] }
  | { kind: 'inside'; places: number[] }
  | { kind: 'notes'; notes: NonNullable<FinderItem['notes']> }
  | { kind: 'drop'; drops: [dex: number, chance: number][]; count: number }
  | { kind: Exclude<ItemPlaceKind, 'shop' | 'inside'>; found: FoundRow[] }
  | { kind: 'gacha' };

/** Every way to get an item: made or bought, certain ones, the highest chance, and add-ons last. */
export function getItemWays({ places }: ItemFinderData, item: FinderItem): ItemWay[] {
  const ways: ItemWay[] = [];
  if (item.recipes) ways.push({ kind: 'craft', recipes: item.recipes });
  if (item.shops) ways.push({ kind: 'shop', shops: item.shops });
  if (item.grow?.wild) ways.push({ kind: 'grow', grow: item.grow });
  if (item.blocks) ways.push({ kind: 'mine', blocks: item.blocks });
  if (item.notes) ways.push({ kind: 'notes', notes: item.notes });
  if (item.inside) ways.push({ kind: 'inside', places: item.inside });
  if (item.grow?.cross && !item.grow.wild) ways.push({ kind: 'grow', grow: item.grow });

  const byKind = new Map<ItemPlaceKind, FoundRow[]>();
  for (const row of item.found ?? []) {
    const { kind } = places[row[0]];
    byKind.set(kind, [...(byKind.get(kind) ?? []), row]);
  }
  const chances: [ItemWay, number][] = [...byKind].map(([kind, found]) => [{ kind, found } as ItemWay, found[0][1]]);
  if (item.drops) chances.push([{ kind: 'drop', drops: item.drops, count: item.dropCount ?? item.drops.length }, item.drops[0][1]]);
  const isAdded = ([way]: [ItemWay, number]) => Number(way.kind === 'expedition');
  ways.push(...chances.sort((a, b) => isAdded(a) - isAdded(b) || b[1] - a[1]).map(([way]) => way));
  if (item.gacha) ways.push({ kind: 'gacha' });
  return ways;
}

export const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Battle names that differ from the item's own. */
export const ALIASES: Record<string, string> = { charcoal: 'charcoalstick', leek: 'medicinalleek' };

/** By id, or by the bare name other pages and old links use ("lifeorb"). */
export function findItemId({ items }: ItemFinderData, id: string): string | undefined {
  if (items[id]?.groups) return id;
  if (id.startsWith('minecraft:')) return undefined;
  const short = squash(id.split(':').pop() ?? '');
  const name = ALIASES[short] ?? short;
  if (!name) return undefined;
  const known = Object.keys(items).filter((key) => items[key].groups && !key.startsWith('tm:'));
  return known.find((key) => squash(key.split(':')[1]) === name) ?? known.find((key) => squash(items[key].name) === name);
}

export interface ItemEntry {
  id: string;
  item: FinderItem;
}
/** TMs only come up when asked for: by category or by the name of the move. */
export function searchItems({ items }: ItemFinderData, group: ItemGroup | '', search: string): ItemEntry[] {
  const query = search.trim().toLowerCase();
  const name = squash(query.replace(/é/g, 'e'));
  const rank = ({ id, item }: ItemEntry): number => {
    const own = squash(item.name.replace(/é/g, 'e'));
    const short = id.startsWith('tm:') ? squash(item.name.slice(3)) : own;
    if (item.th?.includes(query)) return item.th.startsWith(query) ? 0 : 1;
    if (!name) return -1;
    if (own.startsWith(name) || short.startsWith(name)) return id.startsWith('tm:') ? 2 : 0;
    return own.includes(name) ? (id.startsWith('tm:') ? 3 : 1) : -1;
  };
  const entries = Object.entries(items)
    .map(([id, item]) => ({ id, item }))
    .filter(({ item }) => item.groups && (group ? item.groups.includes(group) : query || !item.groups.includes('tm')));
  const byName = (a: ItemEntry, b: ItemEntry) => a.item.name.localeCompare(b.item.name, 'en');
  if (!query) {
    const order = (e: ItemEntry) => ITEM_GROUPS.indexOf(e.item.groups![0]);
    return entries.sort((a, b) => (group ? 0 : order(a) - order(b)) || byName(a, b));
  }
  return entries
    .map((entry) => [entry, rank(entry)] as const)
    .filter(([, at]) => at >= 0)
    .sort((a, b) => a[1] - b[1] || byName(a[0], b[0]))
    .map(([entry]) => entry);
}

/** The items that fit, and how many each choice would leave. */
export function filterItems(data: ItemFinderData, chosen: { group: ItemGroup | ''; way: ItemWayFilter | '' }, search: string) {
  const has: Record<ItemWayFilter, (item: FinderItem) => boolean> = {
    shop: (item) => Boolean(item.shops),
    craft: (item) => Boolean(item.recipes),
    drop: (item) => Boolean(item.drops),
    chest: (item) => Boolean(item.found?.some(([place]) => data.places[place].kind === 'chest')),
  };
  const waysOf = ({ item }: ItemEntry) => ITEM_WAYS.filter((way) => has[way](item));
  const entries = searchItems(data, '', search);
  // Without a search TMs are left out of the list, but their button still has to say how many there are.
  const tms = search.trim() ? [] : searchItems(data, 'tm', '');
  const { list, counts } = applyFilters(chosen.group === 'tm' ? [...entries, ...tms] : entries, chosen, (entry) => ({ group: entry.item.groups!, way: waysOf(entry) }));
  if (tms.length && chosen.group !== 'tm') counts.group.tm = tms.filter((entry) => !chosen.way || waysOf(entry).includes(chosen.way)).length;
  // One category goes by name; all of them go by category first.
  if (chosen.group && !search.trim()) list.sort((a, b) => a.item.name.localeCompare(b.item.name, 'en'));
  return { list, counts };
}

/** Items made with it. */
export const getUsedIn = ({ items }: ItemFinderData, id: string): string[] =>
  Object.keys(items).filter((key) => items[key].groups && items[key].recipes?.some((r) => r.parts.some(([part]) => part === id)));

/** The part in each of the nine slots of a crafting table, row by row. */
export function getSlots({ parts, grid }: ItemRecipe): (number | undefined)[] {
  const all = parts.flatMap(([, count], part) => Array<number>(count).fill(part));
  return Array.from({ length: 9 }, (_, slot) => {
    if (!grid) return all[slot];
    const sign = grid[Math.floor(slot / 3)]?.[slot % 3] ?? ' ';
    return sign === ' ' ? undefined : Number(sign);
  });
}

/** Whether the 2×2 slots of the inventory are enough. */
export const fitsInventory = ({ parts, grid }: ItemRecipe): boolean =>
  grid ? grid.length <= 2 && grid.every((row) => row.length <= 2) : parts.reduce((sum, [, count]) => sum + count, 0) <= 4;
