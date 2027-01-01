import { expect, test } from 'vitest';
import { Browser } from './browser';

const load = () => import('../src/utils/moveChoice');

test('the choice of moves is kept for the next visit, until it is changed back', async () => {
  const browser = new Browser();
  const tab = browser.open();
  const first = await tab.load(load);
  expect(tab.run(first.readLevelMovesOnly)).toBe(false);
  tab.run(() => first.saveLevelMovesOnly(true));

  const later = browser.open();
  const second = await later.load(load);
  expect(later.run(second.readLevelMovesOnly)).toBe(true);
  later.run(() => second.saveLevelMovesOnly(false));

  const last = browser.open();
  expect(last.run((await last.load(load)).readLevelMovesOnly)).toBe(false);
});

test('it still works for this visit where nothing can be saved', async () => {
  const browser = new Browser();
  browser.blocked = true;
  const tab = browser.open();
  const { readLevelMovesOnly, saveLevelMovesOnly } = await tab.load(load);
  tab.run(() => saveLevelMovesOnly(true));
  expect(tab.run(readLevelMovesOnly)).toBe(true);
});
