import type { Translations } from '../i18n/translations';
import type { PageTab } from '../types';
import { TABS } from './pages';

const SITE_URL = 'https://bimuuu.github.io/bimuverse-tools/';

/** One address for each page, whatever is chosen on it. */
export const getPageUrl = (tab: PageTab): string => (tab === 'spawns' ? SITE_URL : `${SITE_URL}?tab=${tab}`);

/** The page comes first, so that open browser tabs can be told apart. */
export const getPageTitle = (tab: PageTab, t: Translations): string => `${t.seo[tab].title} · COBBLEVERSE`;

/** Tells search engines and the browser tab which page this is. */
export function describePage(tab: PageTab, t: Translations): void {
  document.title = getPageTitle(tab, t);
  document.querySelector('meta[name="description"]')?.setAttribute('content', t.seo[tab].description);
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.append(link);
  }
  link.href = getPageUrl(tab);
}

/** Without My page, which is empty for everyone else. */
export const getSitemap = (): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${TABS.filter((tab) => tab !== 'plans')
    .map((tab) => `  <url><loc>${getPageUrl(tab)}</loc></url>\n`)
    .join('')}</urlset>\n`;
