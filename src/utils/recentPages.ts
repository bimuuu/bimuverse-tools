import type { PageTab } from '../types';
import { MENU } from './menu';
import { createSavedList } from './savedList';

export const RECENT_PAGES = 4;
/** These have a card of their own on the My page. */
const ON_CARDS: PageTab[] = ['journey', 'builds', 'hunt', 'dex'];

const isPage = (x: unknown): x is PageTab => !ON_CARDS.includes(x as PageTab) && MENU.some(({ pages }) => pages.some(({ id }) => id === x));
const recent = createSavedList('bimuverse-pages', isPage, RECENT_PAGES);

/** Newest first. */
export const useRecentPages = recent.use;
export const readRecentPages = recent.get;
export const saveRecentPages = recent.set;

export function addRecentPage(tab: PageTab): void {
  if (isPage(tab) && recent.get()[0] !== tab) recent.set([tab, ...recent.get().filter((x) => x !== tab)].slice(0, RECENT_PAGES));
}
