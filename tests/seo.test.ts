import { describe, expect, test } from 'vitest';
// @ts-expect-error The site itself has no types for Node.
import { readFileSync } from 'node:fs';
import { en } from '../src/i18n/en';
import { th } from '../src/i18n/th';
import { TABS } from '../src/utils/pages';
import { getPageHtml, getPageTitle, getPageUrl, getSitemap } from '../src/utils/seo';

describe.each([['en', en], ['th', th]] as const)('search texts in %s', (_, t) => {
  test('every page has its own title and description, short enough to be shown whole', () => {
    const titles = TABS.map((tab) => getPageTitle(tab, t));
    const descriptions = TABS.map((tab) => t.seo[tab].description);
    expect(new Set(titles).size).toBe(TABS.length);
    expect(new Set(descriptions).size).toBe(TABS.length);
    expect(titles.filter((x) => x.length > 60)).toEqual([]);
    expect(descriptions.filter((x) => x.length > 160 || !x.includes('COBBLEVERSE'))).toEqual([]);
  });
});

test('the sitemap has every page once in each language, except My page', () => {
  const urls = [...getSitemap().matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const pages = TABS.filter((tab) => tab !== 'plans');
  expect(urls).toEqual((['en', 'th'] as const).flatMap((lang) => pages.map((tab) => getPageUrl(tab, lang))));
  expect(new Set(urls).size).toBe(urls.length);
});

test('the file of a page says what it is, and is otherwise the same site', () => {
  const home: string = readFileSync('index.html', 'utf8');
  const page = getPageHtml(home, 'fishing', 'th', th);
  expect(page).toContain('<html lang="th">');
  expect(page.split(th.seo.fishing.title).length - 1).toBe(3); // tab, Open Graph and Twitter
  expect(page.split(th.seo.fishing.description).length - 1).toBe(3);
  expect(page.split('https://bimuuu.github.io/bimuverse-tools/th/fishing/"').length - 1).toBe(2);
  expect(page.slice(page.indexOf('<body'))).toBe(home.slice(home.indexOf('<body')));
});
