import { expect, test } from 'vitest';
import trainers from '../src/data/trainers.json';
import { NORMAL_FORM } from '../src/utils/battleForms';
import { parseHunt } from '../src/utils/hunt';
import { expandLink as expand, getHuntLink, getTeamLink } from '../src/utils/shareLink';
import { readSelection, type BuildsSelection } from '../src/utils/team';
import { BASE, Browser } from './browser';

const tab = new Browser().open();
const expandLink = (search: string, page = '') => expand({ pathname: BASE + page, search });
const searchOf = (link: string) => new URL(link).search;
const teamLink = (selection: BuildsSelection) => searchOf(tab.run(() => getTeamLink(selection)));
const openTeam = (search: string) => tab.run(() => readSelection(new URLSearchParams(expandLink(search) ?? search)));

const team = [{ dexId: 445 }, { dexId: 38, form: 'Alola' }, { dexId: 6, form: 'Mega-X', set: 1 }];

// These are in people's chats. If one of them fails, the code is wrong, not the link.
test.each([
  ['?b=445_38.Alola_6.Mega-X.1&v=hk-brock&l=60&f=.n.1', '?tab=builds&team=445_38.Alola_6.Mega-X.1&trainer=hell-mode-kanto-brock&level=60&foes=.n.1'],
  ['?b=445&v=dj-falkner', '?tab=builds&team=445&trainer=default-johto-falkner'],
  ['?b=445&v=th-petra', '?tab=builds&team=445&trainer=tough-gyms-hoenn-petra'],
  ['?b=445&v=tts-pedro', '?tab=builds&team=445&trainer=tough-triples-sinnoh-pedro'],
  ['?b=445&v=hts-pedro', '?tab=builds&team=445&trainer=hell-mode-triples-sinnoh-pedro'],
  ['?h=25_38.Alola', '?tab=hunt&list=25_38.Alola'],
])('a link sent earlier still opens: %s', (short, full) => {
  const expanded = expandLink(short);
  expect(Object.fromEntries(new URLSearchParams(expanded!))).toEqual(Object.fromEntries(new URLSearchParams(full)));
});

test('a team comes back with its forms, sets, level, trainer and the forms of the trainer', () => {
  const selection: BuildsSelection = { team, slot: null, level: 60, trainerId: 'hell-mode-kanto-brock', foeForms: [undefined, NORMAL_FORM, 1] };
  expect(openTeam(teamLink(selection))).toMatchObject(selection);
});

test('every trainer comes back, by a shorter name', () => {
  const ids = Object.values(trainers).flat().map(({ id }) => id);
  expect(ids.length).toBeGreaterThan(200);
  for (const trainerId of ids) {
    const link = teamLink({ team, slot: null, trainerId });
    expect(link).not.toContain(trainerId);
    expect(openTeam(link).trainerId).toBe(trainerId);
  }
});

test('the open Pokémon and the plan of the sender are left out', () => {
  expect(teamLink({ team, slot: 1, planId: 'abc' })).toBe(teamLink({ team, slot: null }));
});

test('a hunt list comes back without what the sender caught or skipped', () => {
  const list = [{ dexId: 25 }, { dexId: 38, form: 'Alola' }];
  const link = tab.run(() => getHuntLink(list));
  expect(parseHunt(new URLSearchParams(expandLink(searchOf(link))!))).toMatchObject({ list, got: [], skip: [] });
});

test.each(['', '?tab=builds&team=445', '?tab=items&b=445', '?x=1'])('any other address stays as it is: "%s"', (search) => {
  expect(expandLink(search)).toBeNull();
});

test.each(['builds/', 'th/builds/'])('a link opens in front of its page: %s', (page) => {
  expect(new URLSearchParams(expandLink('?b=445', page)!).get('team')).toBe('445');
});

test('the letters of a link mean nothing on another page', () => {
  expect(expandLink('?b=445', 'fishing/')).toBeNull();
});

test('nonsense in a link does no harm', () => {
  expect(openTeam('?b=zz_99999_-1_445&l=900&v=nobody')).toMatchObject({ team: [{ dexId: 445 }], level: undefined, trainerId: 'nobody' });
});
