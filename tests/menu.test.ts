import { expect, test } from 'vitest';
import { en } from '../src/i18n/en';
import type { PageTab } from '../src/types';
import { MENU } from '../src/utils/menu';
import { getPageLabels } from '../src/utils/pages';

/** They have buttons of their own. */
const OUTSIDE: PageTab[] = ['plans', 'help', 'about'];

test('every page is in one menu, or has a button of its own', () => {
  const shown = [...MENU.flatMap(({ pages }) => pages.map(({ id }) => id)), ...OUTSIDE];
  expect([...shown].sort()).toEqual(Object.keys(getPageLabels(en)).sort());
});

test('pages of one menu can be told apart by colour', () => {
  for (const { pages } of MENU) expect(new Set(pages.map(({ activeClass }) => activeClass)).size).toBe(pages.length);
});
