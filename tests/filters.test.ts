import { expect, test } from 'vitest';
import spawns from '../src/data/spawns.json';
import type { PokemonType, SpawnEntry } from '../src/types';
import { isDeadEnd } from '../src/utils/filterCounts';
import { parseTypePair } from '../src/utils/pageFilters';
import { filterSpawns } from '../src/utils/spawnFilters';

const all = spawns as unknown as SpawnEntry[];
const find = (type: PokemonType[]) => filterSpawns(all, { type, category: '', rarity: '', gen: '' });
const having = (...types: PokemonType[]) => all.filter((s) => types.every((type) => s.types.includes(type))).length;

test('two types find the Pokémon that have both', () => {
  expect(find([]).list).toHaveLength(all.length);
  expect(find(['fire']).list).toHaveLength(having('fire'));
  const both = find(['fire', 'flying']).list;
  expect(both.map(({ name }) => name)).toContain('Charizard');
  expect(both).toHaveLength(having('fire', 'flying'));
});

test('the counts say what pressing a type leaves', () => {
  expect(find([]).counts.type.water).toBe(having('water'));
  expect(find(['fire']).counts.type.water ?? 0).toBe(having('fire', 'water'));
  // A third type takes the place of the first.
  const { counts } = find(['fire', 'flying']);
  expect(counts.type.water).toBe(having('flying', 'water'));
  expect(isDeadEnd(['fire', 'flying'], counts.type, 'fire')).toBe(false);
});

test('types in a link, also from before there were two', () => {
  expect(parseTypePair('fire')).toEqual(['fire']);
  expect(parseTypePair('fire.flying')).toEqual(['fire', 'flying']);
  expect(parseTypePair('')).toEqual([]);
  expect(parseTypePair('zz.fire.fire.water.ice')).toEqual(['fire', 'water']);
});
