import { expect, test } from 'vitest';
import spawns from '../src/data/spawns.json';
import food from '../public/data/spawn-food.json';
import { getConditions, getFormConditions } from '../src/utils/spawnConditions';
import type { SpawnEntry, SpawnPool } from '../src/types';

const entries = spawns as unknown as SpawnEntry[];
const pool = food as unknown as SpawnPool;
/** What the game asks for, by Pokémon; without alphas. */
const game = new Map<number, SpawnPool['conditions']>();
for (const [, , position, , condition, , , who, alpha] of pool.details)
  if (!alpha && position !== 'fishing') for (const form of Array.isArray(who) ? who.map(([f]) => f) : [who]) if (!/^(Alola|Galar|Hisui|Paldea)(?!.*Bias)/.test(pool.forms[form].label ?? '')) game.set(pool.forms[form].dex, [...(game.get(pool.forms[form].dex) ?? []), pool.conditions[condition]]);

test('every text about spawns has a meaning', () => {
  expect(entries.filter((e) => (e.condition && !getConditions(e)) || (e.forms && !getFormConditions(e))).map((e) => e.name)).toEqual([]);
});

const asks = { day: (c) => c.time === 'day', night: (c) => c.time === 'night', clear: (c) => c.rain === false, rain: (c) => c.rain === true, storm: (c) => c.thunder === true } as Record<string, (c: SpawnPool['conditions'][number]) => boolean>;

test('a card names a time or weather only when the game asks for it', () => {
  const wrong = entries.flatMap((e) => (getConditions(e) ?? []).flatMap((g) => g.items).filter(([kind]) => e.dexId && game.has(e.dexId) && asks[kind] && !game.get(e.dexId)!.some(asks[kind])).map(([kind]) => `${e.name}: ${kind}`));
  expect(wrong).toEqual([]);
});

test('one that only some places ask for stands under the places', () => {
  const wrong = entries.flatMap((e) => (getConditions(e) ?? []).filter((g) => !g.name).flatMap((g) => g.items).filter(([kind]) => e.dexId && game.has(e.dexId) && asks[kind] && !game.get(e.dexId)!.every(asks[kind])).map(([kind]) => `${e.name}: ${kind}`));
  expect(wrong).toEqual([]);
  const groups = (name: string) => getConditions(entries.find((e) => e.name === name)!);
  expect(groups('Gligar')).toEqual([{ name: 'All Badlands biomes', items: [['night']] }]);
  expect(groups('Clefairy')).toEqual([{ name: 'open', items: [['night']] }]);
});

test('what only makes a Pokémon more common is said so', () => {
  const items = (name: string) => getConditions(entries.find((e) => e.name === name)!)?.flatMap((g) => g.items);
  expect(items('Pikachu')).toEqual([['morewhen', 'storm']]);
  expect(items('Machop')).toEqual([['morewhen', 'day']]);
  expect(items('Pidgey')).toEqual([['day']]);
  expect(items('Caterpie')).toBeUndefined();
});
