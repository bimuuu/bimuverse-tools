import React, { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import type { Language, PokemonType, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import {
  countSpecialForms,
  getSpecialForms,
  SPECIAL_FORM_FILTERS,
  type SpecialFormFilter,
} from '../utils/specialForms';
import { matchPokemon } from '../utils/searchName';
import { ALL_TYPES } from '../utils/typeEffectiveness';
import { FilterSelect } from '../components/FilterSelect';
import { SpecialFormCard } from '../components/forms/SpecialFormCard';
import { PokemonDetailModal } from '../components/pokemon/PokemonDetailModal';
import { useFilter } from '../utils/pageFilters';
import { FilterToggle } from '../components/FilterToggle';
import { NoResults, SearchHints } from '../components/search/SearchHints';

interface SpecialFormsPageProps {
  spawns: SpawnEntry[];
  /** Pokémon whose details are open, if any. */
  selectedDexId: number | null;
  onSelect: (dexId: number | null) => void;
  onJumpToSpawnType: (type: PokemonType) => void;
  onJumpToPokemon: (name: string) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenFood: (dexId: number, form?: string) => void;
  onOpenLegendary: (dexId: number) => void;
  onOpenShiny: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const PAGE_SIZE = 48;
const GENERATIONS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export const SpecialFormsPage: React.FC<SpecialFormsPageProps> = ({
  spawns,
  selectedDexId,
  onSelect,
  onJumpToSpawnType,
  onJumpToPokemon,
  onOpenBuilds,
  onOpenFood,
  onOpenLegendary,
  onOpenShiny,
  lang,
  t,
}) => {
  const [search, setSearch] = useFilter('forms', 'q');
  const [kind, setKind] = useFilter('forms', 'kind', SPECIAL_FORM_FILTERS);
  const [gen, setGen] = useFilter('forms', 'gen', GENERATIONS);
  const [type, setType] = useFilter('forms', 'type', ALL_TYPES);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => setVisibleCount(PAGE_SIZE), [search, kind, gen, type]);

  const all = useMemo(() => spawns.map((pokemon) => ({ pokemon, special: getSpecialForms(pokemon.dexId) })), [spawns]);

  // No query: only Pokémon with something special. With a query: everyone, so "has none" is also an answer.
  const results = useMemo(() => {
    const query = search.trim();
    const matches = all.filter(({ pokemon, special }) => {
      if (kind && !countSpecialForms(special, kind)) return false;
      if (gen && pokemon.gen !== Number(gen)) return false;
      if (type && !pokemon.types.includes(type)) return false;
      if (!query) return special !== null;
      return matchPokemon(pokemon, query) >= 0;
    });
    return query ? matches.sort((a, b) => Number(b.special !== null) - Number(a.special !== null)) : matches;
  }, [all, search, kind, gen, type]);

  const shown = results.slice(0, visibleCount);
  const selected = selectedDexId ? spawns.find((s) => s.dexId === selectedDexId) : undefined;
  const hasFilters = Boolean(search || kind || gen || type);
  const resetAll = () => {
    setSearch('');
    setKind('');
    setGen('');
    setType('');
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{t.formsTitle}</h1>
        <p className="mt-1 text-sm text-slate-400">{t.formsSubtitle}</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="flex items-center gap-2 lg:w-64 lg:shrink-0">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2 pl-9 pr-9 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-violet-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={t.clearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <FilterToggle open={filtersOpen} onToggle={() => setFiltersOpen(!filtersOpen)} count={[kind, gen, type].filter(Boolean).length} controls="forms-filters" t={t} />
          </div>

          <div className="hidden h-9 w-px shrink-0 bg-slate-800 lg:block" aria-hidden="true" />

          <div id="forms-filters" className={`${filtersOpen ? 'grid' : 'hidden'} flex-1 grid-cols-2 gap-2.5 sm:grid sm:grid-cols-3`}>
            <FilterSelect
              id="forms-kind"
              label={t.formsFilterLabel}
              value={kind}
              onChange={(v) => setKind(v as SpecialFormFilter | '')}
              options={SPECIAL_FORM_FILTERS.map((f) => ({ value: f, label: t.formsFilters[f] }))}
              allLabel={t.allOption}
            />
            <FilterSelect
              id="forms-gen"
              label={t.filterGen}
              value={gen}
              onChange={setGen}
              options={GENERATIONS.map((g) => ({ value: g, label: t.genOption(Number(g)) }))}
              allLabel={t.allOption}
            />
            <FilterSelect
              id="forms-type"
              label={t.filterType}
              value={type}
              onChange={(v) => setType(v as PokemonType | '')}
              options={ALL_TYPES.map((x) => ({ value: x, label: t.typeNames[x] }))}
              allLabel={t.allOption}
            />
          </div>
        </div>
        <SearchHints
          tab="forms"
          query={search}
          onQuery={setSearch}
          found={results.length}
          filtered={Boolean(kind || gen || type)}
          onClearFilters={() => {
            setKind('');
            setGen('');
            setType('');
          }}
          countAll={() => all.filter(({ pokemon }) => matchPokemon(pokemon, search) >= 0).length}
          lang={lang}
          t={t}
        />
      </div>

      <div className="my-4 flex min-h-7 items-center justify-between gap-2 text-xs font-medium text-slate-400">
        <span>{t.resultsCount(shown.length, results.length)}</span>
        {hasFilters && (
          <button
            type="button"
            onClick={resetAll}
            className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.resetFilters}
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <NoResults query={search} title={t.noResults} hint={t.noResultsHint} t={t} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map(({ pokemon, special }) => (
            <SpecialFormCard
              key={pokemon.id}
              entry={pokemon}
              special={special}
              onTypeClick={setType}
              onOpenDetail={onSelect}
              onViewSpawn={onJumpToPokemon}
              t={t}
            />
          ))}
        </div>
      )}

      {visibleCount < results.length && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-violet-500/60 hover:bg-slate-800 cursor-pointer"
          >
            {t.loadMore} ({results.length - visibleCount})
          </button>
        </div>
      )}

      {selected && (
        <PokemonDetailModal
          pokemon={selected}
          startOnSpecial
          onOpenBuilds={onOpenBuilds}
          onOpenFood={onOpenFood}
          onOpenLegendary={onOpenLegendary}
          onOpenShiny={onOpenShiny}
          onClose={() => onSelect(null)}
          onTypeClick={(x) => {
            onSelect(null);
            onJumpToSpawnType(x);
          }}
          lang={lang}
          t={t}
        />
      )}
    </section>
  );
};
