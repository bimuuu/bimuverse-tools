import { beforeEach, expect, test } from 'vitest';
import { closeBackupLink, emptyBackup, getBackupLink, isEmptyBackup, joinBackups, openBackupLink, parseBackup, readBackup, readBackupLink, saveBackup, type Backup } from '../src/utils/backup';
import { PLANS_SIZE } from '../src/utils/plans';
import { Browser, type Tab } from './browser';

const nothing = emptyBackup({ team: [], hunt: { list: [], got: [], skip: [] }, journey: { region: 'kanto', mode: 'default', beaten: {} } });
const full: Backup = {
  plans: [
    { id: 'a', link: 'team=445_6.Mega-X&trainer=hell-mode-kanto-brock', name: 'ทีมแรก 🔥' },
    { id: 'b', link: 'team=25' },
  ],
  stars: [25, 'cobblemon:leftovers'],
  steps: ['pick', 'balls'],
  basket: [['cobblemon:poke_ball', 20]],
  caught: [1, 2, 3, 25, 133, 1025],
  shinies: [25, 129],
  team: [{ dexId: 445 }, { dexId: 38, form: 'Alola', set: 2 }],
  journey: { region: 'johto', mode: 'hell-mode', beaten: { kanto: 13, johto: 4 } },
  hunt: { list: [{ dexId: 25 }, { dexId: 38, form: 'Alola' }], got: ['25'], skip: ['minecraft:plains', 'minecraft:cherry_grove'] },
};

let tab: Tab;
beforeEach(() => {
  tab = new Browser().open();
});
const linkOf = (backup: Backup) => tab.run(() => getBackupLink(backup));

test('everything comes back from a link', async () => {
  expect(await parseBackup(await linkOf(full))).toEqual(full);
  expect(await parseBackup(await linkOf(nothing))).toEqual(nothing);
});

// Kept by people to this day. If one of them fails, the code is wrong, not the backup.
const KEPT = 'eJxdkEFqwzAQRa9S_iIr2bROUorAix6g-0IIQU6mtmJZYyQlEIIXuUOhy1JKj1Bwb-Mj9AhFJrShy-G_mf__HNEaZT3k4gi9gYSCgNG2hkQg1eSz2Xx1mz5QqZLHSXBKW3J5RcYkDW8oqZUNnBSO1zUErGoIEkP_MvSfQ_82fJ2G_n3oT1ffr88f6MTZpPhnks3RLQV8UC5GyeYCay4KQw1baegp8J6cx4hQGxG0enQslDGjUChfU4BcLC5WW65pFRGI7Hq5FNjyzlk6QB7hqNRsIbHlKjAEYh9I_HaL10kFspEee0LeTMWZl7OuE2N6SMQnTe_Se8NGpRkEqp0NkDDahzz70yYlx3nia93mrVHa-nRdkXOHVel4T-h-AGQHiqc';
test.each([
  ['a link', `https://bimuuu.github.io/bimuverse-tools/#BIMUVERSE1.${KEPT}.end`],
  ['the text from before there were links', `BIMUVERSE1.${KEPT}.`],
])('a backup made earlier still opens: %s', async (_, text) => {
  // From before there was a Pokédex.
  expect(await parseBackup(text)).toEqual({ ...full, caught: [], shinies: [] });
});

test('a link is found in a message, also with its lines broken', async () => {
  const link = await linkOf(full);
  // The shorter lines also break the word the data starts with.
  for (const length of [60, 45]) {
    const broken = link.replace(new RegExp(`.{${length}}`, 'g'), '$&\r\n');
    expect(await parseBackup(`My backup:\n${broken}\nthanks`)).toEqual(full);
  }
});

test('a link that lost its end or was changed is noticed', async () => {
  const link = await linkOf(full);
  for (const end of [5, 20, 60]) expect(await parseBackup(link.slice(0, -end))).toBe('cut');
  const middle = link.length - 40;
  expect(await parseBackup(link.slice(0, middle) + (link[middle] === 'A' ? 'B' : 'A') + link.slice(middle + 1))).toBe('cut');
});

test.each(['', 'hello', 'https://bimuuu.github.io/bimuverse-tools/?b=445'])('other text is no backup: "%s"', async (text) => {
  expect(await parseBackup(text)).toBe('none');
});

test('it is saved on the new device', async () => {
  const site = await tab.load(() => import('../src/utils/backup'));
  tab.run(() => site.saveBackup(full));
  const again = await tab.load(() => import('../src/utils/backup'));
  const { team, journey, hunt } = full;
  expect(tab.run(() => again.readBackup({ team, journey, hunt }))).toEqual(full);
});

test('with storage blocked it lasts for the visit', () => {
  const browser = new Browser();
  browser.blocked = true;
  const { team, journey, hunt } = full;
  browser.open().run(() => {
    saveBackup(full);
    expect(readBackup({ team, journey, hunt })).toEqual(full);
  });
});

test('only the mode is left after clearing', () => {
  expect(isEmptyBackup(full)).toBe(false);
  expect(isEmptyBackup(emptyBackup(full))).toBe(true);
  expect(emptyBackup(full).journey.mode).toBe('hell-mode');
});

test('adding a backup to an empty device, or the same one twice, gives that backup', () => {
  expect(joinBackups(nothing, full)).toEqual({ joined: full, left: 0 });
  expect(joinBackups(full, full)).toEqual({ joined: full, left: 0 });
});

test('adding keeps what is on both devices', () => {
  const there: Backup = {
    ...nothing,
    plans: [{ id: 'a', link: 'team=1' }],
    stars: [25, 26],
    steps: ['train'],
    basket: [['cobblemon:poke_ball', 5], ['cobblemon:revive', 1]],
    caught: [3, 4],
    shinies: [4, 25],
    team: [{ dexId: 149 }],
    journey: { region: 'sinnoh', mode: 'default', beaten: { kanto: 2 } },
    hunt: { list: [{ dexId: 7 }], got: ['7'], skip: [] },
  };
  const { joined, left } = joinBackups(full, there);
  expect(left).toBe(0);
  // The plan that differs and the other team are added; the own team stays the current one.
  expect(joined.plans.map(({ link }) => link)).toEqual([...full.plans.map(({ link }) => link), 'team=1', 'team=149']);
  expect(new Set(joined.plans.map(({ id }) => id)).size).toBe(4);
  expect(joined.team).toEqual(full.team);
  expect(joined.stars).toEqual([25, 'cobblemon:leftovers', 26]);
  expect(joined.steps).toEqual(['pick', 'balls', 'train']);
  expect(joined.basket).toEqual([['cobblemon:poke_ball', 20], ['cobblemon:revive', 1]]);
  expect(joined.caught).toEqual([1, 2, 3, 4, 25, 133, 1025]);
  expect(joined.shinies).toEqual([4, 25, 129]);
  expect(joined.journey).toEqual(full.journey);
  expect(joined.hunt.list.map(({ dexId }) => dexId)).toEqual([25, 38, 7]);
  expect(joined.hunt.got).toEqual(['25', '7']);
  // The furthest progress wins from either side.
  expect(joinBackups(there, full).joined.journey).toEqual(full.journey);
});

test('what does not fit is counted', () => {
  const plans = (from: number) => Array.from({ length: PLANS_SIZE }, (_, i) => ({ id: `p${from + i}`, link: `team=${from + i}` }));
  const { joined, left } = joinBackups({ ...nothing, plans: plans(1) }, { ...nothing, plans: plans(101) });
  expect(joined.plans).toEqual(plans(1));
  expect(left).toBe(PLANS_SIZE);
});

test('a link opens My page and stays in the address until it is answered', async () => {
  const link = await linkOf(full);
  const opened = new Browser().open(link);
  await opened.run(async () => openBackupLink());
  expect(opened.address).toContain('?tab=plans#BIMUVERSE1.');
  expect(await parseBackup(opened.run(readBackupLink)!)).toEqual(full);
  opened.run(closeBackupLink);
  expect(opened.address).toBe('/bimuverse-tools/?tab=plans');
  expect(opened.run(readBackupLink)).toBeNull();
});
