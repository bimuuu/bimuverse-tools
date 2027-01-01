import type { Language } from '../types';
import type { Translations } from '../i18n/translations';

export interface Texts {
  lang: Language;
  t: Translations;
}

type Effects = Record<'move' | 'item' | 'ability', Record<string, string>>;

/** What moves, items and abilities do, in Thai. Empty until Thai is loaded. */
export let thaiEffects: Partial<Effects> = {};

const loaders: Record<Language, () => Promise<Translations>> = {
  en: async () => (await import('../i18n/en')).en,
  th: async () => {
    const [{ th }, effects] = await Promise.all([import('../i18n/th'), import('../data/battle_terms_th.json')]);
    thaiEffects = effects.default;
    return th;
  },
};

/** The texts of one language. The browser keeps the files, so asking again costs nothing. vite.config.ts starts the download early. */
export const loadTexts = async (lang: Language): Promise<Texts> => ({ lang, t: await loaders[lang]() });
