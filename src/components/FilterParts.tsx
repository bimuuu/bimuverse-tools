import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { PokemonType } from '../types';
import type { Translations } from '../i18n/translations';
import { GENERATIONS, isDeadEnd, type Generation } from '../utils/filterCounts';
import { FilterToggle } from './FilterToggle';
import { TypeButtons } from './TypeButtons';
import { SearchBox } from './SearchBox';

/** Shape of a filter button; the page gives the colours of the chosen one. */
export const FILTER_BUTTON = 'min-h-11 min-w-0 rounded-xl border-2 text-[13px] font-bold leading-tight cursor-pointer disabled:cursor-default disabled:opacity-40';
export const FILTER_IDLE = 'border-slate-700 bg-slate-800/80 text-white enabled:hover:border-slate-400';

/** Colours of what is chosen. */
const ACTIVE = {
  emerald: 'border-emerald-300 bg-emerald-300',
  violet: 'border-violet-300 bg-violet-300',
};
type Accent = keyof typeof ACTIVE;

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
          className={`${FILTER_BUTTON} ${value === id ? `text-slate-950 ${ACTIVE[accent]}` : FILTER_IDLE}`}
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
  return (
    <>
      <div className="flex items-center gap-2">
        <SearchBox value={search} onChange={onSearch} placeholder={t.searchPlaceholder} accent={accent} className="min-w-0 flex-1" t={t} />
        <FilterToggle open={open} onToggle={() => setOpen(!open)} count={active.length} controls={id} t={t} />
      </div>

      {!open && active.length > 0 && (
        <div role="group" aria-label={t.activeFilters} className="mt-3 flex flex-wrap gap-2 sm:hidden">
          {active.map(({ label, clear }) => (
            <button
              key={label}
              type="button"
              onClick={clear}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border-2 px-3 text-sm font-bold text-slate-950 cursor-pointer ${ACTIVE[accent]}`}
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
