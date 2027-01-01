import React, { useContext, useMemo } from 'react';
import { ArrowRight, Zap } from 'lucide-react';
import type { Language, PokemonType, SpawnEntry, SpecialFormEntry } from '../types';
import type { Translations } from '../i18n/translations';
import {
  countSpecialForms,
  getFormsEntry,
  getSpecialForms,
  matchSpecialForm,
  SPECIAL_FORM_FILTERS,
} from '../utils/specialForms';
import { GENERATIONS, applyFilters } from '../utils/filterCounts';
import { OpenPowerContext } from '../utils/openItem';
import { matchPokemon } from '../utils/searchName';
import { FormFilters } from '../components/forms/FormFilters';
import { SpecialFormCard } from '../components/forms/SpecialFormCard';
import { PokemonDetailModal } from '../components/pokemon/PokemonDetailModal';
import { useShownCount } from '../utils/shownCount';
import { useFilter, useTypePair } from '../utils/pageFilters';
import { FilterBar, getResultsId } from '../components/FilterParts';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { ClearButton } from '../components/ClearButton';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { MoreButton } from '../components/MoreButton';

interface SpecialFormsPageProps {
  spawns: SpawnEntry[];
  /** Pokémon whose details are open, if any. */
  selectedDexId: number | null;
  /** The form to show of it, by label; left out: its first special form. */
  selectedForm?: string;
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

/** By the name of the Pokémon or of one of its special forms. */
const matches = ({ pokemon, special }: { pokemon: SpawnEntry; special: SpecialFormEntry | null }, text: string) =>
  matchPokemon(pokemon, text) >= 0 || matchSpecialForm(pokemon, special, text) >= 0;

export const SpecialFormsPage: React.FC<SpecialFormsPageProps> = ({
  spawns,
  selectedDexId,
  selectedForm,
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
  const openPower = useContext(OpenPowerContext);
  const [search, setSearch] = useFilter('forms', 'q');
  const [kind, setKind] = useFilter('forms', 'kind', SPECIAL_FORM_FILTERS);
  const [gen, setGen] = useFilter('forms', 'gen', GENERATIONS);
  const [types, setTypes] = useTypePair('forms');
  const [visibleCount, setVisibleCount] = useShownCount('forms', PAGE_SIZE, [search, kind, gen, types]);

  const all = useMemo(() => spawns.map((pokemon) => ({ pokemon, special: getFormsEntry(pokemon) })), [spawns]);

  // No query: only Pokémon with something special. With a query: everyone, so "has none" is also an answer.
  const found = useMemo(() => {
    const query = search.trim();
    if (!query) return all.filter(({ special }) => special);
    return all.filter((entry) => matches(entry, query)).sort((a, b) => Number(b.special !== null) - Number(a.special !== null));
  }, [all, search]);
  const { list: results, counts } = useMemo(
    () =>
      applyFilters(found, { kind, gen, type: types }, ({ pokemon, special }) => ({
        kind: SPECIAL_FORM_FILTERS.filter((id) => countSpecialForms(special, id)),
        gen: [String(pokemon.gen)],
        type: pokemon.types,
      })),
    [found, kind, gen, types],
  );

  const shown = results.slice(0, visibleCount);
  const selected = selectedDexId ? spawns.find((s) => s.dexId === selectedDexId) : undefined;
  // The window opens at the kind of form the player is looking for.
  const special = selected && getFormsEntry(selected);
  const startForm = selectedForm ?? (kind === 'fusion' ? special?.fusions : kind === 'item' || !getSpecialForms(selectedDexId) ? special?.itemForms : undefined)?.[0].label;
  /** In words, to take them off while the buttons are folded away. */
  const active = [
    kind && { label: t.formsFilters[kind], clear: () => setKind('') },
    gen && { label: t.genOption(Number(gen)), clear: () => setGen('') },
    ...types.map((type) => ({ label: t.typeNames[type], clear: () => setTypes(types.filter((other) => other !== type)) })),
  ].filter((x) => x !== '');
  const clearFilters = () => {
    setKind('');
    setGen('');
    setTypes([]);
  };
  const resetAll = () => {
    setSearch('');
    clearFilters();
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={t.formsTitle} subtitle={t.formsSubtitle} />
      <button type="button" onClick={() => openPower(kind === 'gmax' ? 'dynamax' : kind === 'zmove' ? 'zmove' : 'mega')} className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-amber-300 px-4 text-left text-sm font-bold text-slate-950 hover:bg-amber-200 cursor-pointer">
        <Zap aria-hidden className="h-4 w-4 shrink-0" />
        {t.powers.open}
        <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
      </button>

      <Panel raised>
        <FilterBar id="forms-filters" search={search} onSearch={setSearch} active={active} accent="violet" found={results.length} t={t}>
          <FormFilters kind={kind} onKind={setKind} gen={gen} onGen={setGen} type={types} onType={setTypes} counts={counts} t={t} />
        </FilterBar>
        <SearchHints
          tab="forms"
          query={search}
          onQuery={setSearch}
          found={results.length}
          filtered={active.length > 0}
          onClearFilters={clearFilters}
          countAll={() => all.filter((entry) => matches(entry, search)).length}
          lang={lang}
          t={t}
        />
      </Panel>

      <div id={getResultsId('forms-filters')} tabIndex={-1} className="my-4 flex min-h-8 scroll-mt-32 outline-none items-center justify-between gap-3 text-sm font-medium text-slate-300">
        <span>{results.length > 0 && t.resultsCount(shown.length, results.length)}</span>
        {(search || active.length > 0) && (
          <ClearButton onClick={resetAll} compact>{t.resetFilters}</ClearButton>
        )}
      </div>

      {results.length === 0 ? (
        <NoResults query={search} title={t.noResults} hint={t.noResultsHint} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map(({ pokemon, special }) => (
            <SpecialFormCard
              key={pokemon.id}
              entry={pokemon}
              special={special}
              onTypeClick={(type) => setTypes([type])}
              onOpenDetail={onSelect}
              onViewSpawn={onJumpToPokemon}
              t={t}
            />
          ))}
        </div>
      )}

      <MoreButton left={results.length - visibleCount} onClick={() => setVisibleCount((c) => c + PAGE_SIZE)} accent="violet" className="mt-8" t={t} />

      {selected && (
        <PokemonDetailModal
          pokemon={selected}
          startOnSpecial
          startForm={startForm}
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
