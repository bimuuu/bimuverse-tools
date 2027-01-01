import { expect, test } from 'vitest';
import items from '../public/data/items.json';
import { getBattleItems } from '../src/utils/battleItems';

test('recommends a stronger potion against higher levels', () => {
  expect([15, 30, 31, 60, 61, 100].map((level) => getBattleItems(level)[0].split(':')[1])).toEqual(['super_potion', 'super_potion', 'hyper_potion', 'hyper_potion', 'max_potion', 'max_potion']);
});

test('only recommends items a shop sells', () => {
  const sold = items.items as unknown as Record<string, { shops?: unknown[]; descTh?: string }>;
  for (const id of [15, 45, 90].flatMap(getBattleItems)) expect([id, !!sold[id]?.shops?.length, !!sold[id]?.descTh]).toEqual([id, true, true]);
});
