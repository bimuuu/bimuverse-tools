// @ts-expect-error The site itself has no types for Node.
import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import items from '../public/data/items.json';
import icons from '../src/data/item-icons.json';
import { en } from '../src/i18n/en';
import { th } from '../src/i18n/th';
import { CARD_CHANCES, CARD_GUIDES, CARD_ITEMS, CARD_RECIPES, CARD_SOURCES, PACK_CARDS } from '../src/utils/cards';

const known = items.items as unknown as Record<string, { name: string }>;
const recipes = CARD_GUIDES.flatMap((guide) => CARD_RECIPES[guide]);

test('everything in a card recipe has a name, and the table holds as much as the list', () => {
  for (const { item, recipe } of recipes) {
    for (const id of [item, ...recipe.parts.map(([part]) => part)]) expect(known[id] ?? CARD_ITEMS[id], id).toBeDefined();
    const placed = [...recipe.grid!.join('')];
    expect(recipe.parts.map((_part, index) => placed.filter((sign) => sign === String(index)).length)).toEqual(recipe.parts.map(([, count]) => count));
  }
});

test('a pack has five cards, and the chances of each add up', () => {
  expect(PACK_CARDS.reduce((sum, { count }) => sum + count, 0)).toBe(5);
  for (const { odds } of PACK_CARDS) expect(odds.reduce((sum, [, percent]) => sum + percent, 0)).toBe(100);
});

test('texts that repeat a chance agree with the data of the mod', () => {
  for (const t of [en, th]) {
    expect(Object.keys(t.cards.sources).sort()).toEqual([...CARD_SOURCES].sort());
    expect(t.cards.capsules).toHaveLength(CARD_CHANCES.gacha.length);
    expect(t.cards.notes.find[1]).toContain(`${CARD_CHANCES.drop}%`);
  }
});

test('every picture of the cards is there', () => {
  for (const name of icons['cobblemon-cards']) expect(existsSync(`public/data/icons/cobblemon-cards/${name}.png`), name).toBe(true);
});
