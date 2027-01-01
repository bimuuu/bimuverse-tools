import React, { useState } from 'react';
import { X, type LucideIcon } from 'lucide-react';
import type { PokemonType } from '../types';
import type { Translations } from '../i18n/translations';
import { GENERATIONS, isDeadEnd, type Generation } from '../utils/filterCounts';
import { ACCENTS, type Accent } from './accents';
import { FILTER_BUTTON, FILTER_IDLE } from './Choices';
import { FilterToggle } from './FilterToggle';
import { TypeButtons } from './TypeButtons';
import { SearchBox } from './SearchBox';

export const FilterGroup: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div>
    <p aria-hidden className="mb-1.5 text-sm font-bold text-white">
      {title}
    </p>
    {children}
  </div>
);

interface TileFilterProps<T extends string> {
  title: string;
  ids: readonly T[];
  labels: Record<T, string>;
  /** `tile` colours the icon, and the whole button once it is chosen. */
  looks: Record<T, { icon: LucideIcon; tile: string }>;
  value: T | '';
  /** An empty value clears the filter. */
  onChange: (value: T | '') => void;
  counts: Record<string, number>;
  /** Columns of the grid. */
  className: string;
}

/** Choices with a coloured icon and how many entries each leaves. */
export function TileFilter<T extends string>({ title, ids, labels, looks, value, onChange, counts, className }: TileFilterProps<T>) {
  return (
    <FilterGroup title={title}>
      <div role="group" aria-label={title} className={`grid gap-1.5 ${className}`}>
        {ids.map((id) => {
          const { icon: Icon, tile } = looks[id];
          const on = value === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              disabled={isDeadEnd(value, counts, id)}
              onClick={() => onChange(on ? '' : id)}
              className={`flex items-center gap-1.5 px-1.5 pr-2 text-left max-[400px]:gap-1 max-[400px]:px-1 max-[400px]:text-xs ${FILTER_BUTTON} ${on ? `border-white text-slate-950 ${tile}` : FILTER_IDLE}`}
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-950 max-[400px]:h-6 max-[400px]:w-6 ${on ? 'bg-slate-950/15' : tile}`}>
                <Icon aria-hidden className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">{labels[id]}</span>
              <span className={`shrink-0 tabular-nums ${on ? '' : 'text-slate-300'}`}>{counts[id] ?? 0}</span>
            </button>
          );
        })}
      </div>
    </FilterGroup>
  );
}

interface ChoiceProps<T extends string> {
  value: T | '';
  /** An empty value clears the filter. */
  onChange: (value: T | '') => void;
  counts: Record<string, number>;
  t: Translations;
}

const TYPE_COLUMNS = 'grid-cols-2 min-[360px]:grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-9 xl:grid-cols-[repeat(18,minmax(0,1fr))]';

/** `narrow` is for a window, which does not get as wide as the page. */
export const TypeFilter: React.FC<ChoiceProps<PokemonType> & { title?: string; narrow?: boolean }> = ({ value, onChange, counts, narrow, t, title = t.filterType }) => (
  <FilterGroup title={title}>
    <TypeButtons
      selected={value ? [value] : []}
      onToggle={(type) => onChange(value === type ? '' : type)}
      isOff={(type) => isDeadEnd(value, counts, type)}
      label={title}
      stacked={!narrow}
      className={narrow ? 'grid-cols-2 min-[360px]:grid-cols-3 md:grid-cols-6' : TYPE_COLUMNS}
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
  /** Set on pages that are not about Pokémon. */
  placeholder?: string;
  /** Filters in use, in words. */
  active: { label: string; clear: () => void }[];
  accent: Accent;
  /** Folds the buttons away on every screen, for a list inside a window. */
  folded?: boolean;
  /** The buttons. */
  children: React.ReactNode;
  t: Translations;
}

/** Search box with the filter buttons below. Phones fold the buttons away and show what is chosen instead. */
export const FilterBar: React.FC<FilterBarProps> = ({ id, search, onSearch, placeholder, active, accent, folded, children, t }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex items-center gap-2">
        <SearchBox value={search} onChange={onSearch} placeholder={placeholder ?? t.searchPlaceholder} accent={accent} small={folded} className="min-w-0 flex-1" t={t} />
        <FilterToggle open={open} onToggle={() => setOpen(!open)} count={active.length} controls={id} always={folded} t={t} />
      </div>

      {!open && active.length > 0 && (
        <div role="group" aria-label={t.activeFilters} className={`mt-3 flex flex-wrap gap-2 ${folded ? '' : 'sm:hidden'}`}>
          {active.map(({ label, clear }) => (
            <button
              key={label}
              type="button"
              onClick={clear}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border-2 px-3 text-sm font-bold text-slate-950 cursor-pointer ${ACCENTS[accent].active}`}
            >
              {label}
              <X aria-hidden className="h-4 w-4 shrink-0" />
            </button>
          ))}
        </div>
      )}

      <div id={id} className={`mt-4 flex-col gap-3 ${folded ? '' : 'sm:flex'} ${open ? 'flex' : 'hidden'}`}>
        {children}
      </div>
    </>
  );
};
