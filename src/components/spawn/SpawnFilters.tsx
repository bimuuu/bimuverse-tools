import React from 'react';
import type { LucideIcon } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { ALL_CATEGORIES } from '../../utils/pokemonCategories';
import type { PokemonCategory } from '../../types';
import { isDeadEnd } from '../../utils/filterCounts';
import { SPAWN_RARITIES, type SpawnFilterCounts, type SpawnFilterValues, type SpawnRarity } from '../../utils/spawnFilters';
import { CATEGORY_LOOKS } from '../category/categoryLooks';
import { FILTER_BUTTON, FILTER_IDLE } from '../Choices';
import { FilterGroup, GenFilter, TileFilter, TypePairFilter } from '../FilterParts';

interface SpawnFiltersProps {
  chosen: SpawnFilterValues;
  /** An empty value clears the filter. */
  onChoose: <K extends keyof SpawnFilterValues>(name: K, value: SpawnFilterValues[K]) => void;
  counts: SpawnFilterCounts;
  t: Translations;
}

const CATEGORY_TILES = Object.fromEntries(ALL_CATEGORIES.map((id) => [id, { icon: CATEGORY_LOOKS[id].icon, tile: CATEGORY_LOOKS[id].pill }])) as Record<PokemonCategory, { icon: LucideIcon; tile: string }>;

const RARITY_ACTIVE: Record<SpawnRarity, string> = {
  Common: 'border-slate-200 bg-slate-200',
  Uncommon: 'border-emerald-300 bg-emerald-300',
  Rare: 'border-sky-300 bg-sky-300',
  'Ultra-Rare': 'border-amber-300 bg-amber-300',
};

/** Every choice as a button; the chosen one clears itself when pressed again. */
export const SpawnFilters: React.FC<SpawnFiltersProps> = ({ chosen, onChoose, counts, t }) => (
  <>
    <TypePairFilter value={chosen.type} onChange={(value) => onChoose('type', value)} counts={counts.type} t={t} />
    <TileFilter
      title={t.filterCategory}
      ids={ALL_CATEGORIES}
      labels={t.categoryNames}
      looks={CATEGORY_TILES}
      value={chosen.category}
      onChange={(value) => onChoose('category', value)}
      counts={counts.category}
      className="grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-8"
    />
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
