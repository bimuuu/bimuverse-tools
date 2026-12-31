import React, { useContext, useMemo, useState } from "react";
import { Search, X, RotateCcw } from "lucide-react";
import type {
  EvolutionDataset,
  EvolutionNode,
  Language,
  SpawnEntry,
} from "../types";
import type { Translations } from "../i18n/translations";
import { ALL_TYPES } from "../utils/typeEffectiveness";
import { ALL_CATEGORIES } from "../utils/pokemonCategories";
import { GENERATIONS, SPAWN_RARITIES, filterSpawns, type SpawnFilterValues } from "../utils/spawnFilters";
import { getEvolutionChain } from "../utils/evolution";
import { matchPokemon } from "../utils/searchName";
import { HuntContext } from "../utils/openItem";
import { HuntBar } from "../components/hunt/HuntBar";
import { SpawnCard } from "../components/spawn/SpawnCard";
import { SpawnFilters } from "../components/spawn/SpawnFilters";
import { PokemonDetailModal } from "../components/pokemon/PokemonDetailModal";
import { EvolutionModal } from "../components/EvolutionModal";
import { useFilter } from "../utils/pageFilters";
import { useShownCount } from "../utils/shownCount";
import { BackToClose } from "../utils/pageHistory";
import { FilterToggle } from "../components/FilterToggle";
import { NoResults, SearchHints } from "../components/search/SearchHints";
import { ClearButton } from "../components/ClearButton";
import { PageHeader } from "../components/PageHeader";
import { PageNotes } from "../components/PageNotes";
import { Panel } from "../components/Panel";

interface SpawnLookupPageProps {
  spawns: SpawnEntry[];
  evolutionData: EvolutionDataset;
  onJumpToPokemon: (name: string) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenFood: (dexId: number, form?: string) => void;
  onOpenLegendary: (dexId: number) => void;
  onOpenShiny: (dexId: number) => void;
  onOpenEvolution: (dexId: number) => void;
  /** Pokémon whose details are open, if any. */
  detailDexId: number | null;
  onDetailChange: (dexId: number | null) => void;
  lang: Language;
  t: Translations;
}

const PAGE_SIZE = 48;

export const SpawnLookupPage: React.FC<SpawnLookupPageProps> = ({
  spawns,
  evolutionData,
  onJumpToPokemon,
  onOpenBuilds,
  onOpenFood,
  onOpenLegendary,
  onOpenShiny,
  onOpenEvolution,
  detailDexId,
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
  const [selectedType, onTypeChange] = useFilter("spawns", "type", ALL_TYPES);
  const [selectedCategory, setSelectedCategory] = useFilter("spawns", "category", ALL_CATEGORIES);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [detailOnSpecial, setDetailOnSpecial] = useState(false);
  const [visibleCount, setVisibleCount] = useShownCount("spawns", PAGE_SIZE, [search, selectedRarity, selectedGen, selectedType, selectedCategory]);
  const [evoModal, setEvoModal] = useState<{
    root: EvolutionNode;
    currentName: string;
  } | null>(null);

  const chosen: SpawnFilterValues = { type: selectedType, category: selectedCategory, rarity: selectedRarity, gen: selectedGen };
  const setters = { type: onTypeChange, category: setSelectedCategory, rarity: setSelectedRarity, gen: setSelectedGen };
  const found = useMemo(() => {
    const q = search.trim();
    return q ? spawns.filter((entry) => matchPokemon(entry, q) >= 0) : spawns;
  }, [spawns, search]);
  const { list: filtered, counts } = useMemo(
    () => filterSpawns(found, { type: selectedType, category: selectedCategory, rarity: selectedRarity, gen: selectedGen }),
    [found, selectedType, selectedCategory, selectedRarity, selectedGen],
  );

  /** In words, to take them off while the buttons are folded away. */
  const active = [
    selectedType && { label: t.typeNames[selectedType], clear: () => onTypeChange("") },
    selectedCategory && { label: t.categoryNames[selectedCategory], clear: () => setSelectedCategory("") },
    selectedRarity && { label: t.rarityLabel(selectedRarity), clear: () => setSelectedRarity("") },
    selectedGen && { label: t.genOption(Number(selectedGen)), clear: () => setSelectedGen("") },
  ].filter((x) => x !== "");
  const hasFilters = Boolean(search || active.length);

  const resetAll = () => {
    onSearchChange("");
    setSelectedRarity("");
    setSelectedGen("");
    onTypeChange("");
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
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-300" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className={`h-12 w-full rounded-xl border border-slate-700/80 bg-slate-950/90 pl-11 ${search ? "pr-11" : "pr-2"} text-base text-white placeholder-slate-400 outline-none transition-colors focus:border-emerald-400`}
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label={t.clearSearch}
                className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <FilterToggle open={filtersOpen} onToggle={() => setFiltersOpen(!filtersOpen)} count={active.length} controls="spawn-filters" t={t} />
        </div>

        {!filtersOpen && active.length > 0 && (
          <div role="group" aria-label={t.activeFilters} className="mt-3 flex flex-wrap gap-2 sm:hidden">
            {active.map(({ label, clear }) => (
              <button
                key={label}
                type="button"
                onClick={clear}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-emerald-300 px-3 text-sm font-bold text-slate-950 cursor-pointer"
              >
                {label}
                <X aria-hidden className="h-4 w-4 shrink-0" />
              </button>
            ))}
          </div>
        )}

        <div id="spawn-filters" className={`mt-4 flex-col gap-3 sm:flex ${filtersOpen ? "flex" : "hidden"}`}>
          <SpawnFilters chosen={chosen} onChoose={(name, value) => (setters[name] as (v: typeof value) => void)(value)} counts={counts} t={t} />
        </div>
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
      <div className="my-4 flex min-h-8 items-center justify-between gap-3 text-sm font-medium text-slate-300">
        <span>{t.resultsCount(shown.length, filtered.length)}</span>
        {hasFilters && (
          <ClearButton onClick={resetAll} compact>
            {t.resetFilters}
          </ClearButton>
        )}
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <NoResults query={search} title={t.noResults} hint={hasFilters && !search ? t.noResultsHint : undefined} t={t}>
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
                evolutionChain={getEvolutionChain(
                  evolutionData,
                  entry.name,
                  entry.dexId,
                )}
                onOpenEvolution={(root, currentName) =>
                  setEvoModal({ root, currentName })
                }
                onTypeClick={(type) => onTypeChange(type)}
                onOpenForms={(dexId) => openDetail(dexId, true)}
                onOpenDetail={(dexId) => openDetail(dexId, false)}
                onOpenBuilds={onOpenBuilds}
                onHunted={() => setHunting(true)}
                t={t}
              />
            ))}
          </div>

          {evoModal && <BackToClose onClose={() => setEvoModal(null)} />}
          {evoModal && (
            <EvolutionModal
              root={evoModal.root}
              currentName={evoModal.currentName}
              spawns={spawns}
              onOpenEvolution={onOpenEvolution}
              lang={lang}
              onClose={() => setEvoModal(null)}
              onSelectPokemon={(name) => {
                setEvoModal(null);
                onJumpToPokemon(name);
              }}
              t={t}
            />
          )}

          {visibleCount < filtered.length && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-emerald-500/60 hover:bg-slate-800 cursor-pointer"
              >
                {t.loadMore} ({filtered.length - visibleCount})
              </button>
            </div>
          )}
        </>
      )}

      {hunting && hunt.count > 0 && <HuntBar t={t} />}

      {detailPokemon && (
        <PokemonDetailModal
          pokemon={detailPokemon}
          startOnSpecial={detailOnSpecial}
          onOpenBuilds={onOpenBuilds}
          onOpenFood={onOpenFood}
          onOpenLegendary={onOpenLegendary}
          onOpenShiny={onOpenShiny}
          onClose={() => onDetailChange(null)}
          onTypeClick={(type) => {
            onDetailChange(null);
            onTypeChange(type);
          }}
          lang={lang}
          t={t}
        />
      )}
    </section>
  );
};
