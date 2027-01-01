import React from 'react';
import type { SpecialFormEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getSpecialFormBadges, type SpecialFormFilter } from '../../utils/specialForms';

export const BADGE_STYLES: Record<SpecialFormFilter, string> = {
  mega: 'border-violet-500/40 bg-violet-500/15 text-violet-200',
  gmax: 'border-rose-500/40 bg-rose-500/15 text-rose-200',
  fusion: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200',
  item: 'border-lime-500/40 bg-lime-500/15 text-lime-200',
  zmove: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
};

export const SpecialFormBadges: React.FC<{ entry: SpecialFormEntry; t: Translations }> = ({ entry, t }) => (
  <>
    {getSpecialFormBadges(entry, t.formsFilters.fusion).map(({ filter, text }) => (
      <span
        key={filter}
        className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[12px] font-semibold leading-none ${BADGE_STYLES[filter]}`}
      >
        {text}
      </span>
    ))}
  </>
);
