import { expect, test } from 'vitest';
import evolution from '../public/data/evolution.json';
import spawns from '../src/data/spawns.json';
import type { EvolutionStep } from '../src/types';
import { emptyBackup, getBackupLink } from '../src/utils/backup';
import { decodeCaught, DEX_SIZE, encodeCaught, GEN_REGIONS, getEvolvable, getLine, needsHunt, readCaught, readShinies, saveCaught, setCaught, setShinies } from '../src/utils/caught';
import { Browser } from './browser';

const steps = evolution.steps as unknown as EvolutionStep[];
const all = Array.from({ length: DEX_SIZE }, (_, i) => i + 1);

test('the Pokédex holds every Pokémon of the site', () => {
  expect(spawns.map((s) => s.dexId)).toEqual(all);
  expect(new Set(spawns.map((s) => s.gen)).size).toBe(GEN_REGIONS.length);
});

test.each([[[]], [[1]], [[4, 5]], [[1, 2, 3, 25, 1025]], [all]])('a list comes back from its short form', (list) => {
  expect(decodeCaught(encodeCaught(list))).toEqual(list);
});
test.each([undefined, 7, 'zz', ''])('anything else is an empty list: %s', (text) => expect(decodeCaught(text)).toEqual([]));

test('a full Pokédex fits in a chat message', async () => {
  const nothing = emptyBackup({ team: [], hunt: { list: [], got: [], skip: [] }, journey: { region: 'kanto', mode: 'default', beaten: {} } });
  const half = all.filter((id) => (id * 7919) % 13 < 6);
  for (const caught of [all, half]) expect((await new Browser().open().run(() => getBackupLink({ ...nothing, caught, shinies: half }))).length).toBeLessThan(700);
});

test('only what changed is told, so that undoing leaves the earlier ticks', () => {
  new Browser().open().run(() => {
    setCaught([5, 1], true);
    const added = setCaught([1, 2, 3], true);
    expect(added).toEqual([2, 3]);
    expect(readCaught()).toEqual([1, 2, 3, 5]);
    setCaught(added, false);
    expect(readCaught()).toEqual([1, 5]);
  });
});

test('shinies are kept apart from the rest', () => {
  new Browser().open().run(() => {
    saveCaught([]);
    setCaught([1, 2], true);
    expect(setShinies([2, 3], true)).toEqual([2, 3]);
    expect([readCaught(), readShinies()]).toEqual([[1, 2], [2, 3]]);
    setCaught([2], false);
    expect(readShinies()).toEqual([2, 3]);
  });
});

test('evolving gives the next stage, from the normal form where there is one', () => {
  const ready = getEvolvable(steps, new Set([1, 52, 133, 134]));
  expect(ready.has(2)).toBe(true);
  expect(ready.has(3)).toBe(false);
  expect(ready.has(134)).toBe(false);
  expect(ready.get(53)!.from).toEqual([52]);
  expect(ready.get(863)!.from).toEqual([52, 'Galar']);
});

test('a line has the stages before and after, not the other branches', () => {
  expect(getLine(steps, 2)).toEqual([1, 3]);
  expect(getLine(steps, 134)).toEqual([133]);
  expect(getLine(steps, 133)).toEqual([134, 135, 136, 196, 197, 470, 471, 700]);
  expect(getLine(steps, 128)).toEqual([]);
});

test('only the first missing one of a line is worth a hunt', () => {
  const hunt = (caught: number[], dexId: number) => needsHunt(steps, getEvolvable(steps, new Set(caught)), new Set(caught), dexId);
  expect([1, 2, 3].map((id) => hunt([], id))).toEqual([true, false, false]);
  expect([1, 2, 3].map((id) => hunt([1], id))).toEqual([false, false, false]);
});
