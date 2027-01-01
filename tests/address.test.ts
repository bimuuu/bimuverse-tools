import { beforeEach, expect, test } from 'vitest';
import { getAddress, guessPage, isUnknownAddress, readAddress } from '../src/utils/address';
import { readLanguage, saveLanguage } from '../src/utils/language';
import { getPagePath, TABS } from '../src/utils/pages';
import { BASE, Browser } from './browser';

let browser: Browser;
beforeEach(() => void (browser = new Browser()));
const read = (address: string) => Object.fromEntries(readAddress(new URL(BASE + address, 'https://example.test')));

// These are in people's chats. If one of them fails, the code is wrong, not the link.
test.each([
  ['', { tab: 'spawns' }],
  ['?tab=fishing&pokemon=129', { tab: 'fishing', pokemon: '129' }],
  ['?tab=spawns&q=pika', { tab: 'spawns', q: 'pika' }],
  ['fishing/?pokemon=129', { tab: 'fishing', pokemon: '129' }],
  ['fishing', { tab: 'fishing' }],
  ['th/', { tab: 'spawns' }],
  ['th/type-chart/', { tab: 'type-chart' }],
  ['index.html', { tab: 'spawns' }],
])('a link opens what it was made for: "%s"', (address, expected) => {
  expect(read(address)).toEqual(expected);
});

test('every page has an address of its own in each language, and it leads back', () => {
  const addresses = (['en', 'th'] as const).flatMap((lang) =>
    TABS.map((tab) => {
      const address = getAddress(tab, lang, new URLSearchParams({ q: 'a b' }));
      expect(Object.fromEntries(readAddress(new URL(address, 'https://example.test')))).toEqual({ tab, q: 'a b' });
      return address;
    }),
  );
  expect(new Set(addresses).size).toBe(TABS.length * 2);
});

test('no page is in the way of the files of the site', () => {
  expect(TABS.map((tab) => getPagePath(tab, 'en'))).not.toEqual(expect.arrayContaining([expect.stringMatching(/^(th|data|icons|assets)\//)]));
});

const isUnknown = (address: string) => isUnknownAddress(new URL(BASE + address, 'https://example.test'));

test('every real address is known', () => {
  for (const lang of ['en', 'th'] as const) for (const tab of TABS) expect(isUnknown(getPagePath(tab, lang))).toBe(false);
  for (const address of ['index.html', 'fishing', 'th', '?tab=fishing', '?tab=nothing', 'th/fishing/index.html']) expect(isUnknown(address)).toBe(false);
});

test.each([
  ['fishin/', 'fishing'],
  ['Fishing/', 'fishing'],
  ['th/trainer/', 'trainers'],
  ['typechart', 'type-chart'],
  ['fishing/129/', 'fishing'],
  ['nothing-like-it/', null],
  ['en/', null],
])('a wrong address is noticed, and the page meant is guessed: %s', (address, page) => {
  expect(isUnknown(address)).toBe(true);
  expect(guessPage(BASE + address)).toBe(page);
});

test('a wrong address that names its page after the "?" still opens', () => {
  expect(isUnknown('old/?tab=builds&team=445')).toBe(false);
});

test('a link decides the language for new visitors only', () => {
  expect(browser.open('th/fishing/').run(readLanguage)).toBe('th');
  expect(browser.open('fishing/').run(readLanguage)).toBe('en');
  browser.open().run(() => saveLanguage('en'));
  expect(browser.open('th/fishing/').run(readLanguage)).toBe('en');
  browser.open().run(() => saveLanguage('th'));
  expect(browser.open('fishing/').run(readLanguage)).toBe('th');
});

test('without storage the link decides', () => {
  browser.blocked = true;
  expect(browser.open('th/').run(readLanguage)).toBe('th');
});
