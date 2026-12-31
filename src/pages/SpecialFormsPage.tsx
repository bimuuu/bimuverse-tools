import React, { useMemo } from 'react';
import type { Language, PokemonType, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import {
  countSpecialForms,
  getSpecialForms,
  SPECIAL_FORM_FILTERS,
} from '../utils/specialForms';
import { GENERATIONS, applyFilters } from '../utils/filterCounts';
import { matchPokemon } from '../utils/searchName';
import { ALL_TYPES } from '../utils/typeEffectiveness';
import { FormFilters } from '../components/forms/FormFilters';
import { SpecialFormCard } from '../components/forms/SpecialFormCard';
import { PokemonDetailModal } from '../components/pokemon/PokemonDetailModal';
import { useShownCount } from '../utils/shownCount';
import { useFilter } from '../utils/pageFilters';
import { FilterBar } from '../components/FilterParts';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { ClearButton } from '../components/ClearButton';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';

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
  const [visibleCount, setVisibleCount] = useShownCount('forms', PAGE_SIZE, [search, kind, gen, type]);

  const all = useMemo(() => spawns.map((pokemon) => ({ pokemon, special: getSpecialForms(pokemon.dexId) })), [spawns]);

  // No query: only Pokémon with something special. With a query: everyone, so "has none" is also an answer.
  const found = useMemo(() => {
    const query = search.trim();
    if (!query) return all.filter(({ special }) => special);
    return all.filter(({ pokemon }) => matchPokemon(pokemon, query) >= 0).sort((a, b) => Number(b.special !== null) - Number(a.special !== null));
  }, [all, search]);
  const { list: results, counts } = useMemo(
    () =>
      applyFilters(found, { kind, gen, type }, ({ pokemon, special }) => ({
        kind: SPECIAL_FORM_FILTERS.filter((id) => countSpecialForms(special, id)),
        gen: [String(pokemon.gen)],
        type: pokemon.types,
      })),
    [found, kind, gen, type],
  );

  const shown = results.slice(0, visibleCount);
  const selected = selectedDexId ? spawns.find((s) => s.dexId === selectedDexId) : undefined;
  /** In words, to take them off while the buttons are folded away. */
  const active = [
    kind && { label: t.formsFilters[kind], clear: () => setKind('') },
    gen && { label: t.genOption(Number(gen)), clear: () => setGen('') },
    type && { label: t.typeNames[type], clear: () => setType('') },
  ].filter((x) => x !== '');
  const clearFilters = () => {
    setKind('');
    setGen('');
    setType('');
  };
  const resetAll = () => {
    setSearch('');
    clearFilters();
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={t.formsTitle} subtitle={t.formsSubtitle} />

      <Panel raised>
        <FilterBar id="forms-filters" search={search} onSearch={setSearch} active={active} accent="violet" t={t}>
          <FormFilters kind={kind} onKind={setKind} gen={gen} onGen={setGen} type={type} onType={setType} counts={counts} t={t} />
        </FilterBar>
        <SearchHints
          tab="forms"
          query={search}
          onQuery={setSearch}
          found={results.length}
          filtered={active.length > 0}
          onClearFilters={clearFilters}
          countAll={() => all.filter(({ pokemon }) => matchPokemon(pokemon, search) >= 0).length}
          lang={lang}
          t={t}
        />
      </Panel>

      <div className="my-4 flex min-h-8 items-center justify-between gap-3 text-sm font-medium text-slate-300">
        <span>{t.resultsCount(shown.length, results.length)}</span>
        {(search || active.length > 0) && (
          <ClearButton onClick={resetAll} compact>{t.resetFilters}</ClearButton>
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
