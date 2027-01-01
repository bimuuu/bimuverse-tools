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
