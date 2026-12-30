import React from 'react';
import type { SpecialFormEntry } from '../../types';
import { getSpecialFormBadges, type SpecialFormFilter } from '../../utils/specialForms';

export const BADGE_STYLES: Record<SpecialFormFilter, string> = {
  mega: 'border-violet-500/40 bg-violet-500/15 text-violet-200',
  gmax: 'border-rose-500/40 bg-rose-500/15 text-rose-200',
  zmove: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
};

export const SpecialFormBadges: React.FC<{ entry: SpecialFormEntry }> = ({ entry }) => (
  <>
    {getSpecialFormBadges(entry).map(({ filter, text }) => (
      <span
        key={filter}
        className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${BADGE_STYLES[filter]}`}
      >
        {text}
      </span>
    ))}
  </>
);
