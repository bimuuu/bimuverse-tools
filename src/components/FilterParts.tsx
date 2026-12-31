import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import type { PokemonType } from '../types';
import type { Translations } from '../i18n/translations';
import { GENERATIONS, isDeadEnd, type Generation } from '../utils/filterCounts';
import { FilterToggle } from './FilterToggle';
import { TypeButtons } from './TypeButtons';

/** Shape of a filter button; the page gives the colours of the chosen one. */
export const FILTER_BUTTON = 'min-h-11 min-w-0 rounded-xl border-2 text-[13px] font-bold leading-tight cursor-pointer disabled:cursor-default disabled:opacity-40';
export const FILTER_IDLE = 'border-slate-700 bg-slate-800/80 text-white enabled:hover:border-slate-400';

const ACCENTS = {
  emerald: { icon: 'text-emerald-300', focus: 'focus:border-emerald-400', active: 'border-emerald-300 bg-emerald-300' },
  violet: { icon: 'text-violet-300', focus: 'focus:border-violet-400', active: 'border-violet-300 bg-violet-300' },
};
type Accent = keyof typeof ACCENTS;

export const FilterGroup: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div>
    <p aria-hidden className="mb-1.5 text-sm font-bold text-white">
      {title}
    </p>
    {children}
  </div>
);

interface ChoiceProps<T extends string> {
  value: T | '';
  /** An empty value clears the filter. */
  onChange: (value: T | '') => void;
  counts: Record<string, number>;
  t: Translations;
}

export const TypeFilter: React.FC<ChoiceProps<PokemonType>> = ({ value, onChange, counts, t }) => (
  <FilterGroup title={t.filterType}>
    <TypeButtons
      selected={value ? [value] : []}
      onToggle={(type) => onChange(value === type ? '' : type)}
      isOff={(type) => isDeadEnd(value, counts, type)}
      label={t.filterType}
      stacked
      className="grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-9 xl:grid-cols-[repeat(18,minmax(0,1fr))]"
      t={t}
    />
  </FilterGroup>
);

export const GenFilter: React.FC<ChoiceProps<Generation> & { accent: Accent }> = ({ value, onChange, counts, accent, t }) => (
  <FilterGroup title={t.filterGen}>
    <div role="group" aria-label={t.filterGen} className="grid grid-cols-5 gap-1.5 sm:grid-cols-9">
      {GENERATIONS.map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          aria-label={t.genOption(Number(id))}
          disabled={isDeadEnd(value, counts, id)}
          onClick={() => onChange(value === id ? '' : id)}
          className={`${FILTER_BUTTON} ${value === id ? `text-slate-950 ${ACCENTS[accent].active}` : FILTER_IDLE}`}
        >
          {id}
        </button>
      ))}
    </div>
  </FilterGroup>
);

interface FilterBarProps {
  /** Id of the part with the buttons. */
  id: string;
  search: string;
  onSearch: (value: string) => void;
  /** Filters in use, in words. */
  active: { label: string; clear: () => void }[];
  accent: Accent;
  /** The buttons. */
  children: React.ReactNode;
  t: Translations;
}

/** Search box with the filter buttons below. Phones fold the buttons away and show what is chosen instead. */
export const FilterBar: React.FC<FilterBarProps> = ({ id, search, onSearch, active, accent, children, t }) => {
  const [open, setOpen] = useState(false);
  const look = ACCENTS[accent];
  return (
    <>
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className={`pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 ${look.icon}`} />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className={`h-12 w-full rounded-xl border border-slate-700/80 bg-slate-950/90 pl-11 ${search ? 'pr-11' : 'pr-2'} text-base text-white placeholder-slate-400 outline-none transition-colors ${look.focus}`}
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearch('')}
              aria-label={t.clearSearch}
              className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <FilterToggle open={open} onToggle={() => setOpen(!open)} count={active.length} controls={id} t={t} />
      </div>

      {!open && active.length > 0 && (
        <div role="group" aria-label={t.activeFilters} className="mt-3 flex flex-wrap gap-2 sm:hidden">
          {active.map(({ label, clear }) => (
            <button
              key={label}
              type="button"
              onClick={clear}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border-2 px-3 text-sm font-bold text-slate-950 cursor-pointer ${look.active}`}
            >
              {label}
              <X aria-hidden className="h-4 w-4 shrink-0" />
            </button>
          ))}
        </div>
      )}

      <div id={id} className={`mt-4 flex-col gap-3 sm:flex ${open ? 'flex' : 'hidden'}`}>
        {children}
      </div>
    </>
  );
};
