import type { Language } from '../types';
import { readAddressLanguage } from './address';

const KEY = 'bimuverse-lang';

/** The language used here before, or else that of the link. A friend's link does not change it. */
export function readLanguage(): Language {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'th' || saved === 'en') return saved;
  } catch {
    // storage is blocked
  }
  return readAddressLanguage();
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // storage is unavailable: the choice lasts for this visit
  }
}
