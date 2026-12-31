import React from 'react';
import type { Translations } from '../../i18n/translations';
import { ALL_CATEGORIES } from '../../utils/pokemonCategories';
import { isDeadEnd } from '../../utils/filterCounts';
import { SPAWN_RARITIES, type SpawnFilterCounts, type SpawnFilterValues, type SpawnRarity } from '../../utils/spawnFilters';
import { CATEGORY_LOOKS } from '../category/categoryLooks';
import { FILTER_BUTTON, FILTER_IDLE, FilterGroup, GenFilter, TypeFilter } from '../FilterParts';

interface SpawnFiltersProps {
  chosen: SpawnFilterValues;
  /** An empty value clears the filter. */
  onChoose: <K extends keyof SpawnFilterValues>(name: K, value: SpawnFilterValues[K]) => void;
  counts: SpawnFilterCounts;
  t: Translations;
}

const RARITY_ACTIVE: Record<SpawnRarity, string> = {
  Common: 'border-slate-200 bg-slate-200',
  Uncommon: 'border-emerald-300 bg-emerald-300',
  Rare: 'border-sky-300 bg-sky-300',
  'Ultra-Rare': 'border-amber-300 bg-amber-300',
};

/** Every choice as a button; the chosen one clears itself when pressed again. */
export const SpawnFilters: React.FC<SpawnFiltersProps> = ({ chosen, onChoose, counts, t }) => (
  <>
    <TypeFilter value={chosen.type} onChange={(value) => onChoose('type', value)} counts={counts.type} t={t} />
    <FilterGroup title={t.filterCategory}>
      <div role="group" aria-label={t.filterCategory} className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-8">
        {ALL_CATEGORIES.map((id) => {
          const { icon: Icon, pill } = CATEGORY_LOOKS[id];
          const on = chosen.category === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              disabled={isDeadEnd(chosen.category, counts.category, id)}
              onClick={() => onChoose('category', on ? '' : id)}
              className={`flex items-center gap-1.5 px-1.5 text-left ${FILTER_BUTTON} ${on ? `border-white ${pill}` : FILTER_IDLE}`}
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${on ? 'bg-slate-950/15' : pill}`}>
                <Icon aria-hidden className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">{t.categoryNames[id]}</span>
              <span className={`shrink-0 tabular-nums ${on ? '' : 'text-slate-300'}`}>{counts.category[id] ?? 0}</span>
            </button>
          );
        })}
      </div>
    </FilterGroup>
    <div className="grid gap-3 lg:grid-cols-[3fr_2fr] lg:gap-5">
      <FilterGroup title={t.filterRarity}>
        <div role="group" aria-label={t.filterRarity} className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {SPAWN_RARITIES.map((id) => {
            const on = chosen.rarity === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                disabled={isDeadEnd(chosen.rarity, counts.rarity, id)}
                onClick={() => onChoose('rarity', on ? '' : id)}
                className={`flex items-center justify-between gap-1.5 px-2.5 text-left ${FILTER_BUTTON} ${on ? `text-slate-950 ${RARITY_ACTIVE[id]}` : FILTER_IDLE}`}
              >
                <span className="min-w-0">{t.rarityLabel(id)}</span>
                <span className={`shrink-0 tabular-nums ${on ? '' : 'text-slate-300'}`}>{counts.rarity[id] ?? 0}</span>
              </button>
            );
          })}
        </div>
      </FilterGroup>
      <GenFilter value={chosen.gen} onChange={(value) => onChoose('gen', value)} counts={counts.gen} accent="emerald" t={t} />
    </div>
  </>
);
