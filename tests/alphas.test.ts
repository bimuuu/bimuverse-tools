import { expect, test } from 'vitest';
import type { AlphasData, SpawnEntry } from '../src/types';
import alphasJson from '../public/data/alphas.json';
import keys from '../src/data/alpha-keys.json';
import spawnsJson from '../src/data/spawns.json';
import { en } from '../src/i18n/en';
import { th } from '../src/i18n/th';
import { ALPHA_CATEGORIES, ALPHA_LEVELS, BOOST_SHARE, getAlphaLevel, getAlphas, getBoosts, getTier, getTypeChance, LEVEL_RANGE, matchAlpha, readBiome } from '../src/utils/alphas';
import { findAlphaKey, getAlphaKey } from '../src/utils/alphaKeys';
import { PLACE_AREAS } from '../src/utils/places';
import { getCategoryChoices } from '../src/utils/pokemonCategories';
import { getPokemonPages } from '../src/utils/search';
import { ALL_TYPES } from '../src/utils/typeEffectiveness';

const data = alphasJson as unknown as AlphasData;
const spawns = spawnsJson as unknown as SpawnEntry[];
const alphas = getAlphas(data, spawns);

test('the level and boosts of an Alpha follow the highest level in the party', () => {
  expect([1, 20, 21, 30, 31, 45, 46, 65, 66, 80, 100].map((party) => getAlphaLevel(party))).toEqual([5, 24, 29, 38, 43, 57, 62, 81, 86, 100, 100]);
  // A Dragonite is never below the level it evolves at.
  expect([getAlphaLevel(20, 55), getAlphaLevel(60, 55)]).toEqual([55, 76]);
  expect([5, 20, 50, 100].map(getBoosts)).toEqual([1, 3, 6, 11]);
  expect([1, 30, 31, 50, 51, 65, 66, 100].map(getTier)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  expect(getTypeChance(0.75, 2)).toBeCloseTo(0.375);
  expect(getTypeChance(0.75, 1)).toBeCloseTo(0.609, 3);
});

test('every Alpha has a name, a place and names for all of it', () => {
  expect(alphas).toHaveLength(data.rows.length);
  expect(new Set(alphas.map(({ key }) => key)).size).toBe(alphas.length);
  const dexes = new Set(spawns.map((s) => s.dexId));
  const groups = new Set(data.groups.map((g) => g.id));
  for (const { key, row } of alphas) {
    expect(row.spots.length, key).toBeGreaterThan(0);
    expect(row.areas.length > 0 && row.areas.every((area) => PLACE_AREAS.includes(area)), key).toBe(true);
    for (const mate of row.mates) expect(dexes.has(mate), `${key} with ${mate}`).toBe(true);
    for (const id of row.held ?? []) expect(data.items[id], id).toBeDefined();
    for (const spot of row.spots) {
      expect(spot.biomes.length || spot.in?.length, key).toBeGreaterThan(0);
      for (const ref of [...(spot.in ?? []), ...(spot.near ?? [])]) expect(data.refs[ref], key).toBeDefined();
      for (const text of spot.biomes) {
        const { group, except, biome } = readBiome(text);
        if (group) expect(groups.has(group), text).toBe(true);
        for (const id of biome ? [biome] : except) expect(data.biomes[id], text).toBeDefined();
      }
    }
  }
});

test('the category buttons find every Alpha', () => {
  const found = new Set(alphas.flatMap(({ entry }) => getCategoryChoices(entry.name, entry.dexId)));
  expect([...found].sort()).toEqual([...ALPHA_CATEGORIES].sort());
});

test('rewards have names and chances that add up', () => {
  const tables = [...data.tiers.flat(), ...ALL_TYPES.flatMap((type) => data.gems[type])];
  for (const table of tables) {
    expect(table.reduce((sum, [, chance]) => sum + chance, 0)).toBeLessThanOrEqual(1.001);
    for (const [id] of table) expect(data.items[id], id).toBeDefined();
  }
  // The page says one chance for all types.
  for (const tier of [0, 1]) expect(new Set(ALL_TYPES.map((type) => data.gems[type][tier].map(([, chance]) => chance).join())).size).toBe(1);
});

test('an Alpha is found by its name, its form and in Thai', () => {
  const first = (text: string) => alphas.filter((a) => matchAlpha(a, text) >= 0).map((a) => a.key);
  expect(first('alolan raichu')).toContain('26-Alola');
  expect(first('snorlax')).toEqual(['143']);
  expect(first('คาบิกอน').length).toBeGreaterThan(0);
});

test.each([['en', en], ['th', th]] as const)('the texts in %s say the same numbers', (_, t) => {
  const x = t.alphas;
  expect(x.boostText).toContain(`${BOOST_SHARE * 100}%`);
  expect(x.facts.level[0]).toContain(String(ALPHA_LEVELS[0][1]));
  expect(x.facts.level[0]).toContain(String(ALPHA_LEVELS[ALPHA_LEVELS.length - 1][1]));
  expect(x.notes.find.join()).toContain(String(LEVEL_RANGE));
});

test('other pages link to an Alpha only where there is one', () => {
  expect(new Set(alphas.map(({ key }) => key))).toEqual(new Set(keys));
  expect(getAlphaKey(26, 'Alola')).toBe('26-Alola');
  // Cosmetic forms share one; a regional form without an Alpha has none.
  expect(getAlphaKey(423, 'East')).toBe('423');
  expect(getAlphaKey(143, 'Galar')).toBeUndefined();
  expect(findAlphaKey(157)).toBeDefined();
  const { dexId } = spawns.find((s) => s.dexId && !findAlphaKey(s.dexId))!;
  expect(getPokemonPages({ dexId: dexId!, has: 0 })).not.toContain('alphas');
  expect(getPokemonPages({ dexId: 143, has: 0 })).toContain('alphas');
});
