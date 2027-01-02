import React, { useContext, useMemo, useState } from "react";
import { RotateCcw } from 'lucide-react';
import type {
  EvolutionDataset,
  Language,
  SpawnEntry,
} from "../types";
import type { Translations } from "../i18n/translations";
import { CATEGORY_CHOICES } from "../utils/pokemonCategories";
import { GENERATIONS } from "../utils/filterCounts";
import { SPAWN_RARITIES, filterSpawns, type SpawnFilterValues } from "../utils/spawnFilters";
import { getEvolutionChain, hasEvolution } from "../utils/evolution";
import { matchPokemon } from "../utils/searchName";
import { HuntContext } from "../utils/openItem";
import { HuntBar } from "../components/hunt/HuntBar";
import { SpawnCard } from "../components/spawn/SpawnCard";
import { SpawnFilters } from "../components/spawn/SpawnFilters";
import { PokemonDetailModal } from "../components/pokemon/PokemonDetailModal";
import { useFilter, useTypePair } from "../utils/pageFilters";
import { useShownCount } from "../utils/shownCount";
import { FilterBar, getResultsId } from "../components/FilterParts";
import { NoResults, SearchHints } from "../components/search/SearchHints";
import { ClearButton } from "../components/ClearButton";
import { PageHeader } from "../components/PageHeader";
import { PageNotes } from "../components/PageNotes";
import { Panel } from "../components/Panel";
import { MoreButton } from "../components/MoreButton";

interface SpawnLookupPageProps {
  spawns: SpawnEntry[];
  evolutionData: EvolutionDataset;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenFood: (dexId: number, form?: string) => void;
  onOpenLegendary: (dexId: number) => void;
  onOpenShiny: (dexId: number) => void;
  onOpenEvolution: (dexId: number) => void;
  /** Pokémon whose details are open, if any. */
  detailDexId: number | null;
  /** The form to show of it, by label. */
  detailForm?: string;
  onDetailChange: (dexId: number | null) => void;
  lang: Language;
  t: Translations;
}

const PAGE_SIZE = 48;

export const SpawnLookupPage: React.FC<SpawnLookupPageProps> = ({
  spawns,
  evolutionData,
  onOpenBuilds,
  onOpenFood,
  onOpenLegendary,
  onOpenShiny,
  onOpenEvolution,
  detailDexId,
  detailForm,
  onDetailChange,
  lang,
  t,
}) => {
  const hunt = useContext(HuntContext);
  // The way to the plan shows once something is picked here.
  const [hunting, setHunting] = useState(false);
  const [search, onSearchChange] = useFilter("spawns", "q");
  const [selectedRarity, setSelectedRarity] = useFilter("spawns", "rarity", SPAWN_RARITIES);
  const [selectedGen, setSelectedGen] = useFilter("spawns", "gen", GENERATIONS);
  const [selectedTypes, setSelectedTypes] = useTypePair("spawns");
  const [selectedCategory, setSelectedCategory] = useFilter("spawns", "category", CATEGORY_CHOICES);
  const [detailOnSpecial, setDetailOnSpecial] = useState(false);
  const [visibleCount, setVisibleCount] = useShownCount("spawns", PAGE_SIZE, [search, selectedRarity, selectedGen, selectedTypes, selectedCategory]);

  const chosen: SpawnFilterValues = { type: selectedTypes, category: selectedCategory, rarity: selectedRarity, gen: selectedGen };
  const setters = { type: setSelectedTypes, category: setSelectedCategory, rarity: setSelectedRarity, gen: setSelectedGen };
  const found = useMemo(() => {
    const q = search.trim();
    return q ? spawns.filter((entry) => matchPokemon(entry, q) >= 0) : spawns;
  }, [spawns, search]);
  const { list: filtered, counts } = useMemo(
    () => filterSpawns(found, { type: selectedTypes, category: selectedCategory, rarity: selectedRarity, gen: selectedGen }),
    [found, selectedTypes, selectedCategory, selectedRarity, selectedGen],
  );

  /** In words, to take them off while the buttons are folded away. */
  const active = [
    ...selectedTypes.map((type) => ({ label: t.typeNames[type], clear: () => setSelectedTypes(selectedTypes.filter((other) => other !== type)) })),
    selectedCategory && { label: t.categoryNames[selectedCategory], clear: () => setSelectedCategory("") },
    selectedRarity && { label: t.rarityLabel(selectedRarity), clear: () => setSelectedRarity("") },
    selectedGen && { label: t.genOption(Number(selectedGen)), clear: () => setSelectedGen("") },
  ].filter((x) => x !== "");
  const hasFilters = Boolean(search || active.length);

  const resetAll = () => {
    onSearchChange("");
    setSelectedRarity("");
    setSelectedGen("");
    setSelectedTypes([]);
    setSelectedCategory("");
  };
  const clearFilters = () => {
    resetAll();
    onSearchChange(search);
  };

  const openDetail = (dexId: number, onSpecial: boolean) => {
    setDetailOnSpecial(onSpecial);
    onDetailChange(dexId);
  };

  const shown = filtered.slice(0, visibleCount);
  const detailPokemon = detailDexId
    ? spawns.find((s) => s.dexId === detailDexId)
    : undefined;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Page Title */}
      <PageHeader title={t.spawnTitle} subtitle={t.spawnSubtitle} />

      {/* Filter Bar */}
      <Panel raised>
        <FilterBar id="spawn-filters" search={search} onSearch={onSearchChange} active={active} accent="emerald" found={filtered.length} t={t}>
          <SpawnFilters chosen={chosen} onChoose={(name, value) => (setters[name] as (v: typeof value) => void)(value)} counts={counts} t={t} />
        </FilterBar>
        <SearchHints
          tab="spawns"
          query={search}
          onQuery={onSearchChange}
          found={filtered.length}
          filtered={active.length > 0}
          onClearFilters={clearFilters}
          countAll={() => spawns.filter((s) => matchPokemon(s, search) >= 0).length}
          lang={lang}
          t={t}
        />
      </Panel>

      <PageNotes title={t.spawnConditions.chanceTitle} notes={t.spawnConditions.chanceNotes} className="mt-4" t={t} />

      {/* Count */}
      <div id={getResultsId("spawn-filters")} tabIndex={-1} className="my-4 flex min-h-8 scroll-mt-32 outline-none items-center justify-between gap-3 text-sm font-medium text-slate-300">
        <span>{filtered.length > 0 && t.resultsCount(shown.length, filtered.length)}</span>
        {hasFilters && (
          <ClearButton onClick={resetAll} compact>
            {t.resetFilters}
          </ClearButton>
        )}
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <NoResults query={search} title={t.noResults} hint={hasFilters && !search ? t.noResultsHint : undefined}>
          {hasFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              {t.resetFilters}
            </button>
          )}
        </NoResults>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((entry) => (
              <SpawnCard
                key={entry.id}
                entry={entry}
                canEvolve={hasEvolution(getEvolutionChain(evolutionData, entry.name, entry.dexId))}
                onOpenEvolution={onOpenEvolution}
                onTypeClick={(type) => setSelectedTypes([type])}
                onOpenForms={(dexId) => openDetail(dexId, true)}
                onOpenDetail={(dexId) => openDetail(dexId, false)}
                onOpenBuilds={onOpenBuilds}
                onHunted={() => setHunting(true)}
                t={t}
              />
            ))}
          </div>

          <MoreButton left={filtered.length - visibleCount} onClick={() => setVisibleCount((c) => c + PAGE_SIZE)} accent="emerald" className="mt-8" t={t} />
        </>
      )}

      {hunting && hunt.count > 0 && <HuntBar t={t} />}

      {detailPokemon && (
        <PokemonDetailModal
          pokemon={detailPokemon}
          startOnSpecial={detailOnSpecial}
          startForm={detailForm}
          onOpenBuilds={onOpenBuilds}
          onOpenFood={onOpenFood}
          onOpenLegendary={onOpenLegendary}
          onOpenShiny={onOpenShiny}
          onClose={() => onDetailChange(null)}
          onTypeClick={(type) => {
            onDetailChange(null);
            setSelectedTypes([type]);
          }}
          lang={lang}
          t={t}
        />
      )}
    </section>
  );
};
