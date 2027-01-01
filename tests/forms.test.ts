import { expect, test } from 'vitest';
import items from '../public/data/items.json';
import searchData from '../public/data/search.json';
import special from '../src/data/special-forms.json';
import spawns from '../src/data/spawns.json';
import type { SearchData, SpawnEntry } from '../src/types';
import { getFormName, isPlaceKnown } from '../src/utils/formNames';
import { FORM_WAYS, getFormWay } from '../src/utils/formWays';
import { getFusedOrigins, getFusions } from '../src/utils/fusions';
import { createIndex, findElsewhere, getEntryPage, search } from '../src/utils/search';
import { getFormPlace } from '../src/utils/spawnConditions';
import { countSpecialForms, getFormsEntry, getSpecialForms, matchSpecialForm } from '../src/utils/specialForms';

const index = createIndex(searchData as unknown as SearchData);
const details = import.meta.glob<{ label?: string; baseStats: Record<string, number> }[]>('../public/data/pokemon/*.json', { eager: true, import: 'forms' });
const readForms = (dexId: number) => details[`../public/data/pokemon/${dexId}.json`] ?? [];
const find = (text: string) =>
  (search(index, text).groups.find((g) => g.kind === 'pokemon')?.entries ?? []).flatMap((e) => (e.kind === 'pokemon' ? [e.form ? `${e.dexId}/${e.form.label}` : String(e.dexId)] : []));

test('the site search finds a form by its name, in any order', () => {
  for (const text of ['dusk mane', 'Dusk-Mane', 'duskmane', 'dusk mane necrozma', 'necrozma dusk']) expect([text, find(text)[0]]).toEqual([text, '800/Dusk-Mane']);
  expect(find('dawn wing')).toEqual(['800/Dawn-Wings']);
  expect(find('ultra necrozma')).toEqual(['800/Ultra']);
  expect(find('necrozma ultra')).toEqual(['800/Ultra']);
  expect(find('mega charizard x')[0]).toBe('6/Mega X');
  expect(find('alolan raichu')).toEqual(['26/Alola']);
  expect(find('white kyurem')[0]).toBe('646/White');
  expect(find('เนครอสมา อัลตร้า')).toEqual(['800/Ultra']);
});

test('the name of a Pokémon alone, or a word of many forms, does not bring all forms', () => {
  for (const text of ['necrozma', 'charizard', 'arceus']) expect(find(text)).toHaveLength(1);
  for (const text of ['mega', 'fire', 'เนครอสมา']) expect(find(text).filter((id) => id.includes('/'))).toEqual([]);
});

test('a form opens on a page that shows it, also from the search box of that page', () => {
  const open = (text: string) => getEntryPage(search(index, text).groups.find((g) => g.kind === 'pokemon')!.entries[0]);
  expect(open('dusk mane')).toBe('forms');
  expect(open('mega gengar')).toBe('forms');
  expect(open('hisuian zorua')).toBe('spawns');
  expect(findElsewhere(index, 'hisuian zorua', 'spawns', false).hits[0]).toMatchObject({ target: 'spawns', entry: { form: { label: 'Hisui' } } });
  expect(findElsewhere(index, 'dusk mane', 'dex', false).hits[0]).toMatchObject({ target: 'forms' });
});

test('the search knows every form there is, each by a name of its own', () => {
  const expected = (spawns as { dexId: number | null }[]).flatMap(({ dexId }) =>
    dexId ? [...readForms(dexId).filter((f) => f.label), ...((special as unknown as Record<string, { forms: { label: string }[] }>)[dexId]?.forms ?? [])].map((f) => `${dexId}/${f.label}`) : [],
  );
  expect(searchData.forms.map(([dexId, label]) => `${dexId}/${label}`).sort()).toEqual(expected.sort());
  const names = index.flatMap(({ entry }) => (entry.kind === 'pokemon' && entry.form ? [entry.name] : []));
  expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
});

test('every form with a way to get it has a picture of its own', () => {
  const all = Object.values(special as unknown as Record<string, { name: string; forms: { label: string; sprite?: string; item?: string; move?: string; kind: string }[] }>);
  expect(all.flatMap(({ name, forms }) => forms.filter((f) => !f.sprite && (f.item || f.move || f.kind === 'gmax')).map((f) => `${name} ${f.label}`))).toEqual([]);
});

test('the window of a form tells where it is found', () => {
  const entries = new Map((spawns as unknown as SpawnEntry[]).map((s) => [s.dexId, s]));
  const place = (dexId: number, label: string) => getFormPlace(entries.get(dexId)!, label)?.name;
  for (const [dexId, label, , fusedOrBattle] of (searchData as unknown as SearchData).forms) if (!fusedOrBattle) expect([dexId, label, Boolean(place(dexId, label))]).toEqual([dexId, label, isPlaceKnown(dexId, label)]);
  expect(place(52, 'Alola')).toBe('Alolan');
  expect(place(52, 'Galar')).toBe('Galarian');
  expect(place(562, 'Galar')).toBe('Galarian');
  expect(place(741, 'Pa’u')).toBe("Pa'u");
  expect(place(550, 'Blue-Striped')).toBe('Blue');
  expect(place(25, 'Belle')).toBe('Cosplay Belle');
  for (const [dexId, label] of [[555, 'Zen'], [555, 'Galar-Zen'], [479, 'Heat'], [800, 'Dusk-Mane']] as const) expect(place(dexId, label)).toBeUndefined();
});

test('a form is reached with an item of the modpack, and only real forms are named', () => {
  const known = (items as unknown as { items: Record<string, { name: string; groups?: string[] }> }).items;
  for (const { dexId, label, way } of FORM_WAYS) {
    expect([dexId, label, readForms(dexId).some((f) => f.label === label)]).toEqual([dexId, label, true]);
    if (way.kind === 'battle') continue;
    expect([way.item.id, known[way.item.id]?.name, Boolean(known[way.item.id]?.groups)]).toEqual([way.item.id, way.item.name, true]);
  }
  for (const dexId of [493, 773]) expect(readForms(dexId).filter((f) => f.label && !getFormWay(dexId, f.label))).toEqual([]);
  expect(getFormWay(493, 'Fire')).toMatchObject({ kind: 'hold', item: { name: 'Flame Plate' } });
  expect(getFormWay(800, 'Dusk-Mane')).toBeUndefined();
});

test('the Forms page lists what an item changes, and other pages do not', () => {
  const count = (dexId: number, name: string) => countSpecialForms(getFormsEntry({ dexId, name }), 'item');
  expect([count(479, 'Rotom'), count(493, 'Arceus'), count(386, 'Deoxys'), count(658, 'Greninja')]).toEqual([5, 17, 3, 1]);
  // By itself in battle, and with an item nobody can get.
  expect([count(681, 'Aegislash'), count(670, 'Floette'), count(1, 'Bulbasaur')]).toEqual([0, 0, 0]);
  expect(getSpecialForms(479)).toBeNull();
  expect(matchSpecialForm({ name: 'Rotom' }, getFormsEntry({ dexId: 479, name: 'Rotom' }), 'heat rotom')).toBeGreaterThanOrEqual(0);
});

test('names of forms read as they are said', () => {
  expect(getFormName('Charizard', 'Mega X')).toBe('Mega Charizard X');
  expect(getFormName('Darmanitan', 'Galar-Zen')).toBe('Galarian Darmanitan (Zen)');
  expect(getFormName('Arceus', 'Ice')).toBe('Arceus (Ice)');
  expect(getFormName('Basculin', 'White-Striped')).toBe('Basculin (White Striped)');
});

test('fusions match the data of the forms and the items', () => {
  const known = items.items as unknown as Record<string, { name: string }>;
  const names = new Map((spawns as { dexId: number; name: string }[]).map((s) => [s.dexId, s.name]));
  const all = [646, 800, 898].flatMap((dexId) => getFusions(dexId).map((fusion) => ({ dexId, ...fusion })));
  expect(all).toHaveLength(6);
  for (const { dexId, label, total, item, partner } of all) {
    const form = readForms(dexId).find((f) => f.label === label);
    expect([label, Object.values(form!.baseStats).reduce((a, b) => a + b)]).toEqual([label, total]);
    expect(known[item.id]?.name).toBe(item.name);
    expect(names.get(partner.dexId)).toBe(partner.name);
  }
  expect(countSpecialForms(getSpecialForms(646), 'fusion')).toBe(2);
  expect(getFusedOrigins(800, 'Dusk-Mane').map((f) => f.label)).toEqual(['Dusk-Mane', 'Dawn-Wings']);
  expect(getFusedOrigins(718, 'Complete')).toEqual([]);
  expect(matchSpecialForm({ name: 'Necrozma' }, getSpecialForms(800), 'dawn wings')).toBeGreaterThanOrEqual(0);
});
