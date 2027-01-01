import type { Translations } from '../i18n/translations';
import type { Language, PageTab } from '../types';
import { getPagePath, TABS } from './pages';

const SITE_URL = 'https://bimuuu.github.io/bimuverse-tools/';

/** One address for each page and language, whatever is chosen on it. */
export const getPageUrl = (tab: PageTab, lang: Language): string => SITE_URL + getPagePath(tab, lang);

/** The page comes first, so that open browser tabs can be told apart. */
export const getPageTitle = (tab: PageTab, t: Translations): string => `${t.seo[tab].title} · COBBLEVERSE`;

/** Keeps up with the page and language after the first one, which are in its file already. */
export function describePage(tab: PageTab, lang: Language, t: Translations): void {
  document.title = getPageTitle(tab, t);
  document.querySelector('meta[name="description"]')?.setAttribute('content', t.seo[tab].description);
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', getPageUrl(tab, lang));
}

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The file of one page, made from that of the home page. Chats run no scripts, so what they show has to be in the file. */
export function getPageHtml(home: string, tab: PageTab, lang: Language, t: Translations): string {
  const title = escape(getPageTitle(tab, t));
  const description = escape(t.seo[tab].description);
  const url = getPageUrl(tab, lang);
  const changes: [RegExp, string][] = [
    [/(<html lang=")[^"]*/, lang],
    [/(<title>)[^<]*/, title],
    [/(<link rel="canonical" href=")[^"]*/, url],
    [/(<meta\s+name="description"\s+content=")[^"]*/, description],
    [/(<meta\s+property="og:title"\s+content=")[^"]*/, title],
    [/(<meta\s+property="og:description"\s+content=")[^"]*/, description],
    [/(<meta\s+property="og:url"\s+content=")[^"]*/, url],
    [/(<meta\s+name="twitter:title"\s+content=")[^"]*/, title],
    [/(<meta\s+name="twitter:description"\s+content=")[^"]*/, description],
  ];
  return changes.reduce((html, [place, text]) => {
    if (!place.test(html)) throw new Error(`index.html has no ${place}`);
    return html.replace(place, (_, start: string) => start + text);
  }, home);
}

/** GitHub Pages shows this file for every address that has none. main.tsx finds that out by itself; this is for chats and search engines. */
export const getNotFoundHtml = (home: string): string =>
  home.replace(/(<title>)[^<]*/, '$1Page not found · Bimuverse Tools').replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex" />');

/** Without My page, which is empty for everyone else. Each address also names the same page in the other language. */
export function getSitemap(): string {
  const entry = (tab: PageTab, lang: Language) => {
    const other = (code: string, to: Language) => `<xhtml:link rel="alternate" hreflang="${code}" href="${getPageUrl(tab, to)}"/>`;
    return `  <url><loc>${getPageUrl(tab, lang)}</loc>${other('en', 'en')}${other('th', 'th')}${other('x-default', 'en')}</url>\n`;
  };
  const pages = TABS.filter((tab) => tab !== 'plans');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${(['en', 'th'] as const)
    .flatMap((lang) => pages.map((tab) => entry(tab, lang)))
    .join('')}</urlset>\n`;
}
