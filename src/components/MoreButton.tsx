import React from 'react';
import type { Translations } from '../i18n/translations';
import { ACCENTS, type Accent } from './accents';

/** Shows more of a long list; gone once nothing is left. */
export const MoreButton: React.FC<{ left: number; onClick: () => void; accent: Accent; className?: string; t: Translations }> = ({ left, onClick, accent, className = 'mt-4', t }) =>
  left > 0 && (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 w-full rounded-xl border border-slate-700 bg-slate-800/60 text-sm font-semibold text-slate-200 hover:text-white cursor-pointer ${ACCENTS[accent].hover} ${className}`}
    >
      {t.loadMore} ({left})
    </button>
  );
