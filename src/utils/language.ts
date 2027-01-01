import type { Language } from '../types';

const KEY = 'bimuverse-lang';

export function readLanguage(): Language {
  try {
    return localStorage.getItem(KEY) === 'th' ? 'th' : 'en';
  } catch {
    return 'en'; // storage is blocked
  }
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // storage is unavailable: the choice lasts for this visit
  }
}
