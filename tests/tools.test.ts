import { expect, test } from 'vitest';
import items from '../public/data/items.json';
import { en } from '../src/i18n/en';
import { th } from '../src/i18n/th';
import { KEY_GROUP_IDS, KEY_GROUPS, TOOL_ITEMS, TOOL_RECIPES, TOOLS, type KeyId } from '../src/utils/tools';

const known = items.items as unknown as Record<string, { name: string }>;
const recipes = TOOLS.flatMap((tool) => TOOL_RECIPES[tool]);

test('everything in a recipe has a name', () => {
  const ids = recipes.flatMap(({ item, recipe }) => [item, ...recipe.parts.map(([id]) => id)]);
  expect(ids.filter((id) => !known[id] && !TOOL_ITEMS[id])).toEqual([]);
});

test.each(recipes.map(({ item, recipe }) => [item, recipe] as const))('the table of %s holds as much as its list', (_, { parts, grid }) => {
  const placed = grid!.join('');
  expect(parts.map((_part, index) => [...placed].filter((sign) => sign === String(index)).length)).toEqual(parts.map(([, count]) => count));
});

test('no key does two things in one group, and all have their text', () => {
  for (const group of KEY_GROUP_IDS) {
    const caps = KEY_GROUPS[group].flatMap((key) => ('keys' in key ? [...key.keys] : []));
    expect(new Set(caps).size).toBe(caps.length);
  }
  const ids = KEY_GROUP_IDS.flatMap((group) => KEY_GROUPS[group].map(({ id }) => id as KeyId)).sort();
  for (const t of [en, th]) expect(Object.keys(t.tools.keys).sort()).toEqual(ids);
});
