import React from 'react';
import type { Translations } from '../../i18n/translations';
import { ALL_CATEGORIES } from '../../utils/pokemonCategories';
import { GENERATIONS, SPAWN_RARITIES, type SpawnFilterValues, type SpawnRarity, type filterSpawns } from '../../utils/spawnFilters';
import { CATEGORY_LOOKS } from '../category/categoryLooks';
import { TypeButtons } from '../TypeButtons';

interface SpawnFiltersProps {
  chosen: SpawnFilterValues;
  /** An empty value clears the filter. */
  onChoose: <K extends keyof SpawnFilterValues>(name: K, value: SpawnFilterValues[K]) => void;
  counts: ReturnType<typeof filterSpawns>['counts'];
  t: Translations;
}

const RARITY_ACTIVE: Record<SpawnRarity, string> = {
  Common: 'border-slate-200 bg-slate-200',
  Uncommon: 'border-emerald-300 bg-emerald-300',
  Rare: 'border-sky-300 bg-sky-300',
  'Ultra-Rare': 'border-amber-300 bg-amber-300',
};
const BUTTON = 'min-h-11 min-w-0 rounded-xl border-2 text-[13px] font-bold leading-tight cursor-pointer disabled:cursor-default disabled:opacity-40';
const IDLE = 'border-slate-700 bg-slate-800/80 text-white enabled:hover:border-slate-400';

const Group: React.FC<{ title: string; className?: string; children: React.ReactNode }> = ({ title, className, children }) => (
  <div className={className}>
    <p aria-hidden className="mb-1.5 text-sm font-bold text-white">
      {title}
    </p>
    {children}
  </div>
);

/** Every choice as a button; the chosen one clears itself when pressed again. */
export const SpawnFilters: React.FC<SpawnFiltersProps> = ({ chosen, onChoose, counts, t }) => {
  /** Nothing would be left. */
  const off = (name: keyof SpawnFilterValues, value: string) => chosen[name] !== value && !counts[name][value];
  return (
    <>
      <Group title={t.filterType}>
        <TypeButtons
          selected={chosen.type ? [chosen.type] : []}
          onToggle={(type) => onChoose('type', chosen.type === type ? '' : type)}
          isOff={(type) => off('type', type)}
          label={t.filterType}
          stacked
          className="grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-9 xl:grid-cols-[repeat(18,minmax(0,1fr))]"
          t={t}
        />
      </Group>
      <Group title={t.filterCategory}>
        <div role="group" aria-label={t.filterCategory} className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-8">
          {ALL_CATEGORIES.map((id) => {
            const { icon: Icon, pill } = CATEGORY_LOOKS[id];
            const on = chosen.category === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                disabled={off('category', id)}
                onClick={() => onChoose('category', on ? '' : id)}
                className={`flex items-center gap-1.5 px-1.5 text-left ${BUTTON} ${on ? `border-white ${pill}` : IDLE}`}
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
      </Group>
      <div className="grid gap-3 lg:grid-cols-[3fr_2fr] lg:gap-5">
        <Group title={t.filterRarity}>
          <div role="group" aria-label={t.filterRarity} className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {SPAWN_RARITIES.map((id) => {
              const on = chosen.rarity === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  disabled={off('rarity', id)}
                  onClick={() => onChoose('rarity', on ? '' : id)}
                  className={`flex items-center justify-between gap-1.5 px-2.5 text-left ${BUTTON} ${on ? `text-slate-950 ${RARITY_ACTIVE[id]}` : IDLE}`}
                >
                  <span className="min-w-0">{t.rarityLabel(id)}</span>
                  <span className={`shrink-0 tabular-nums ${on ? '' : 'text-slate-300'}`}>{counts.rarity[id] ?? 0}</span>
                </button>
              );
            })}
          </div>
        </Group>
        <Group title={t.filterGen}>
          <div role="group" aria-label={t.filterGen} className="grid grid-cols-5 gap-1.5 sm:grid-cols-9">
            {GENERATIONS.map((id) => {
              const on = chosen.gen === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  aria-label={t.genOption(Number(id))}
                  disabled={off('gen', id)}
                  onClick={() => onChoose('gen', on ? '' : id)}
                  className={`${BUTTON} ${on ? 'border-emerald-300 bg-emerald-300 text-slate-950' : IDLE}`}
                >
                  {id}
                </button>
              );
            })}
          </div>
        </Group>
      </div>
    </>
  );
};
