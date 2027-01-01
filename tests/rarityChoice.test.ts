import { expect, test } from 'vitest';
import { Browser } from './browser';

const load = () => import('../src/utils/rarityChoice');

test('the rarity of suggestions is kept for the next visit', async () => {
  const browser = new Browser();
  const tab = browser.open();
  const first = await tab.load(load);
  expect(tab.run(first.readRarityLimit)).toBe('Ultra-Rare');
  tab.run(() => first.saveRarityLimit('Common'));

  const later = browser.open();
  const second = await later.load(load);
  expect(later.run(second.readRarityLimit)).toBe('Common');
  later.run(() => second.saveRarityLimit('Ultra-Rare'));

  const last = browser.open();
  expect(last.run((await last.load(load)).readRarityLimit)).toBe('Ultra-Rare');
});
