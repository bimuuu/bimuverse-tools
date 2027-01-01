import type { Language, PageTab } from '../types';
import { getPagePath, TABS } from './pages';

/**
 * Every page has an address of its own, such as "/bimuverse-tools/th/fishing/?pokemon=129", because chats and search
 * engines read the file at that address (see vite.config.ts). What is chosen on the page comes after the "?".
 * Links from before that name the page there as well ("?tab=fishing"). They are in chats for good and have to keep working.
 */
const BASE = import.meta.env.BASE_URL;

interface Place {
  pathname: string;
  search: string;
}

function readPath({ pathname }: Place): { lang: Language; tab: PageTab } {
  const parts = pathname.slice(BASE.length).split('/');
  const lang = parts[0] === 'th' ? 'th' : 'en';
  const name = parts[lang === 'th' ? 1 : 0];
  return { lang, tab: TABS.find((tab) => tab === name) ?? 'spawns' };
}

/** What the address says, always with the page as "tab". */
export function readAddress(place: Place = window.location): URLSearchParams {
  const params = new URLSearchParams(place.search);
  if (!params.has('tab')) params.set('tab', readPath(place).tab);
  return params;
}

/** The language of the address. Visitors who have been here before keep their own. */
export const readAddressLanguage = (): Language => readPath(window.location).lang;

export function getAddress(tab: PageTab, lang: Language, params: URLSearchParams = new URLSearchParams()): string {
  const search = params.toString();
  return `${BASE}${getPagePath(tab, lang)}${search && `?${search}`}`;
}

const partsOf = (pathname: string) => pathname.slice(BASE.length).split('/').filter((part) => part && part !== 'index.html');

/** An address the site does not have. A page named after the "?" is enough to open it. */
export function isUnknownAddress(place: Place): boolean {
  const { lang, tab } = readPath(place);
  if (TABS.some((name) => name === new URLSearchParams(place.search).get('tab'))) return false;
  return partsOf(place.pathname).join('/') !== getPagePath(tab, lang).replace(/\/$/, '');
}

/** How many letters have to be added, left out or changed. */
function countTypos(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** The page a mistyped address was probably for, or null if none comes close. */
export function guessPage(pathname: string): PageTab | null {
  const guesses = partsOf(pathname).flatMap((part) =>
    TABS.map((tab) => ({ tab, typos: countTypos(part.toLowerCase(), tab) })).filter(({ tab, typos }) => typos <= Math.min(2, Math.floor(tab.length / 3))),
  );
  return guesses.sort((a, b) => a.typos - b.typos)[0]?.tab ?? null;
}
