import React from 'react';
import type { PokemonCategory } from '../../types';
import type { Translations } from '../../i18n/translations';
import { CATEGORY_LOOKS } from './categoryLooks';

/** Legendary, mythical and so on. */
export const CategoryPill: React.FC<{ category: PokemonCategory; t: Translations }> = ({ category, t }) => {
  const { icon: Icon, pill } = CATEGORY_LOOKS[category];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-[12px] font-bold leading-none ${pill}`}>
      <Icon aria-hidden className="h-3 w-3 shrink-0" />
      {t.categoryNames[category]}
    </span>
  );
};
