import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { Translations } from '../i18n/translations';

interface FilterToggleProps {
  open: boolean;
  onToggle: () => void;
  /** Filters in use. */
  count: number;
  /** Id of the filters it shows. */
  controls: string;
  /** On larger screens too. */
  always?: boolean;
  t: Translations;
}

/** Shows and hides a long list of filters on phones; larger screens always show them. */
export const FilterToggle: React.FC<FilterToggleProps> = ({ open, onToggle, count, controls, always, t }) => (
  <button
    type="button"
    aria-expanded={open}
    aria-controls={controls}
    onClick={onToggle}
    className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold cursor-pointer ${always ? '' : 'sm:hidden'} ${
      open || count ? 'border-slate-500 bg-slate-800 text-white' : 'border-slate-700/80 bg-slate-950/90 text-slate-200'
    }`}
  >
    <SlidersHorizontal className="h-4 w-4" />
    {t.filtersButton}
    {count > 0 && <span className="rounded-md bg-slate-200 px-1.5 text-xs font-bold text-slate-950">{count}</span>}
  </button>
);
