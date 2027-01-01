import { describe, expect, test } from 'vitest';
import { en } from '../src/i18n/en';
import { th } from '../src/i18n/th';
import { TABS } from '../src/utils/pages';
import { getPageTitle, getPageUrl, getSitemap } from '../src/utils/seo';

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

test('the sitemap has every page once, except My page', () => {
  const urls = [...getSitemap().matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  expect(urls).toEqual(TABS.filter((tab) => tab !== 'plans').map(getPageUrl));
  expect(new Set(urls).size).toBe(urls.length);
});
