import React, { useContext, useMemo, useState } from "react";
import { Search, X, RotateCcw, SlidersHorizontal } from "lucide-react";
import type {
  EvolutionDataset,
  EvolutionNode,
  Language,
  PokemonCategory,
  PokemonType,
  SpawnEntry,
} from "../types";
import type { Translations } from "../i18n/translations";
import { ALL_TYPES } from "../utils/typeEffectiveness";
import {
  ALL_CATEGORIES,
  getPokemonCategories,
} from "../utils/pokemonCategories";
import { getEvolutionChain } from "../utils/evolution";
import { matchPokemon } from "../utils/searchName";
import { HuntContext } from "../utils/openItem";
import { HuntBar } from "../components/hunt/HuntBar";
import { SpawnCard } from "../components/spawn/SpawnCard";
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

const RARITY_ORDER = [
  "Common",
  "Uncommon",
  "Rare",
  "Ultra-Rare",
  "Legendary",
  "Mythical",
];
const PAGE_SIZE = 48;
const GENERATIONS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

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
  const [selectedRarity, setSelectedRarity] = useFilter("spawns", "rarity", RARITY_ORDER);
  const [selectedGen, setSelectedGen] = useFilter("spawns", "gen", GENERATIONS);
  const [selectedCondition, setSelectedCondition] = useFilter("spawns", "condition");
  const [selectedType, onTypeChange] = useFilter("spawns", "type", ALL_TYPES);
  const [selectedCategory, setSelectedCategory] = useFilter("spawns", "category", ALL_CATEGORIES);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [detailOnSpecial, setDetailOnSpecial] = useState(false);
  const [visibleCount, setVisibleCount] = useShownCount("spawns", PAGE_SIZE, [search, selectedRarity, selectedGen, selectedCondition, selectedType, selectedCategory]);
  const [evoModal, setEvoModal] = useState<{
    root: EvolutionNode;
    currentName: string;
  } | null>(null);


  const rarities = useMemo(() => {
    const set = new Set<string>();
    for (const s of spawns) {
      if (s.rarity && s.rarity.toLowerCase() !== "unknown") set.add(s.rarity);
    }
    return [...set].sort(
      (a, b) =>
        (RARITY_ORDER.indexOf(a) === -1 ? 99 : RARITY_ORDER.indexOf(a)) -
        (RARITY_ORDER.indexOf(b) === -1 ? 99 : RARITY_ORDER.indexOf(b)),
    );
  }, [spawns]);

  const conditions = useMemo(() => {
    const set = new Set<string>();
    for (const s of spawns) {
      for (const c of s.conditions || []) set.add(c);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [spawns]);

  const filtered = useMemo(() => {
    const q = search.trim();
    return spawns.filter((entry) => {
      if (q && matchPokemon(entry, q) < 0) return false;
      if (selectedRarity && entry.rarity !== selectedRarity) return false;
      if (selectedGen && entry.gen !== Number(selectedGen)) return false;
      if (
        selectedCondition &&
        !(entry.conditions || []).includes(selectedCondition)
      )
        return false;
      if (selectedType && !entry.types.includes(selectedType)) return false;
      if (
        selectedCategory &&
        !getPokemonCategories(entry.name, entry.dexId).includes(selectedCategory)
      )
        return false;
      return true;
    });
  }, [
    spawns,
    search,
    selectedRarity,
    selectedGen,
    selectedCondition,
    selectedType,
    selectedCategory,
  ]);

  const hasFilters = Boolean(
    search ||
    selectedRarity ||
    selectedGen ||
    selectedCondition ||
    selectedType ||
    selectedCategory,
  );

  const resetAll = () => {
    onSearchChange("");
    setSelectedRarity("");
    setSelectedGen("");
    setSelectedCondition("");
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
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          {/* Search */}
          <div className="flex items-center gap-2 lg:w-64 lg:shrink-0">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2 pl-9 pr-9 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-emerald-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                aria-label={t.clearSearch}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <FilterToggle
            open={filtersOpen}
            onToggle={() => setFiltersOpen(!filtersOpen)}
            count={[selectedRarity, selectedGen, selectedCondition, selectedType, selectedCategory].filter(Boolean).length}
            controls="spawn-filters"
            t={t}
          />
          </div>

          {/* Subtle Divider between search and filter dropdowns */}
          <div
            className="hidden h-9 w-px shrink-0 bg-slate-800 lg:block"
            aria-hidden="true"
          />

          {/* 5 Filter Dropdowns */}
          <div id="spawn-filters" className={`${filtersOpen ? "grid" : "hidden"} flex-1 grid-cols-2 gap-2.5 sm:grid lg:grid-cols-5`}>
            {/* Rarity Dropdown */}
            <div>
              <label
                htmlFor="filter-rarity"
                className="mb-1 block text-[12px] font-medium text-slate-400"
              >
                {t.filterRarity}
              </label>
              <select
                id="filter-rarity"
                value={selectedRarity}
                onChange={(e) => setSelectedRarity(e.target.value)}
                aria-label={t.filterRarity}
                className={`w-full rounded-xl border px-3 py-2 text-sm text-white outline-none transition-colors cursor-pointer ${
                  selectedRarity
                    ? "border-amber-500/60 bg-amber-500/10 focus:border-amber-400"
                    : "border-slate-700/80 bg-slate-950/90 focus:border-amber-500"
                }`}
              >
                <option value="">{t.allOption}</option>
                {rarities.map((r) => (
                  <option key={r} value={r}>
                    {t.rarityLabel(r)}
                  </option>
                ))}
              </select>
            </div>

            {/* Generation Dropdown */}
            <div>
              <label
                htmlFor="filter-gen"
                className="mb-1 block text-[12px] font-medium text-slate-400"
              >
                {t.filterGen}
              </label>
              <select
                id="filter-gen"
                value={selectedGen}
                onChange={(e) => setSelectedGen(e.target.value)}
                aria-label={t.filterGen}
                className={`w-full rounded-xl border px-3 py-2 text-sm text-white outline-none transition-colors cursor-pointer ${
                  selectedGen
                    ? "border-emerald-500/60 bg-emerald-500/10 focus:border-emerald-400"
                    : "border-slate-700/80 bg-slate-950/90 focus:border-emerald-500"
                }`}
              >
                <option value="">{t.allOption}</option>
                {GENERATIONS.map((gen) => (
                  <option key={gen} value={gen}>
                    {t.genOption(Number(gen))}
                  </option>
                ))}
              </select>
            </div>

            {/* Condition Dropdown */}
            <div>
              <label
                htmlFor="filter-condition"
                className="mb-1 block text-[12px] font-medium text-slate-400"
              >
                {t.filterCondition}
              </label>
              <select
                id="filter-condition"
                value={selectedCondition}
                onChange={(e) => setSelectedCondition(e.target.value)}
                aria-label={t.filterCondition}
                className={`w-full rounded-xl border px-3 py-2 text-sm text-white outline-none transition-colors cursor-pointer ${
                  selectedCondition
                    ? "border-violet-500/60 bg-violet-500/10 focus:border-violet-400"
                    : "border-slate-700/80 bg-slate-950/90 focus:border-violet-500"
                }`}
              >
                <option value="">{t.allOption}</option>
                {conditions.map((c) => (
                  <option key={c} value={c}>
                    {t.conditionLabel(c)}
                  </option>
                ))}
              </select>
            </div>

            {/* Type Dropdown */}
            <div>
              <label
                htmlFor="filter-type"
                className="mb-1 block text-[12px] font-medium text-slate-400"
              >
                {t.filterType}
              </label>
              <select
                id="filter-type"
                value={selectedType}
                onChange={(e) =>
                  onTypeChange(e.target.value as PokemonType | "")
                }
                aria-label={t.filterType}
                className={`w-full rounded-xl border px-3 py-2 text-sm text-white outline-none transition-colors cursor-pointer ${
                  selectedType
                    ? "border-sky-500/60 bg-sky-500/10 focus:border-sky-400"
                    : "border-slate-700/80 bg-slate-950/90 focus:border-sky-500"
                }`}
              >
                <option value="">{t.allOption}</option>
                {ALL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {t.typeNames[type]}
                  </option>
                ))}
              </select>
            </div>

            {/* Category Dropdown */}
            <div>
              <label
                htmlFor="filter-category"
                className="mb-1 block text-[12px] font-medium text-slate-400"
              >
                {t.filterCategoryShort}
              </label>
              <select
                id="filter-category"
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(e.target.value as PokemonCategory | "")
                }
                aria-label={t.filterCategory}
                className={`w-full rounded-xl border px-3 py-2 text-sm text-white outline-none transition-colors cursor-pointer ${
                  selectedCategory
                    ? "border-fuchsia-500/60 bg-fuchsia-500/10 focus:border-fuchsia-400"
                    : "border-slate-700/80 bg-slate-950/90 focus:border-fuchsia-500"
                }`}
              >
                <option value="">{t.allOption}</option>
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categoryNames[cat]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Chips + Reset */}
        {hasFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {t.activeFilters}:
            </span>

            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="inline-flex items-center gap-1 min-h-10 sm:min-h-0 rounded-full border border-slate-600/70 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <span>"{search}"</span>
                <X className="h-3 w-3" />
              </button>
            )}

            {selectedRarity && (
              <button
                type="button"
                onClick={() => setSelectedRarity("")}
                className="inline-flex items-center gap-1 min-h-10 sm:min-h-0 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-200 hover:bg-amber-500/25 cursor-pointer"
              >
                <span>
                  {t.filterRarity}: {t.rarityLabel(selectedRarity)}
                </span>
                <X className="h-3 w-3" />
              </button>
            )}

            {selectedGen && (
              <button
                type="button"
                onClick={() => setSelectedGen("")}
                className="inline-flex items-center gap-1 min-h-10 sm:min-h-0 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
              >
                <span>
                  {t.filterGen}: {t.genOption(Number(selectedGen))}
                </span>
                <X className="h-3 w-3" />
              </button>
            )}

            {selectedCondition && (
              <button
                type="button"
                onClick={() => setSelectedCondition("")}
                className="inline-flex items-center gap-1 min-h-10 sm:min-h-0 rounded-full border border-violet-500/40 bg-violet-500/15 px-2.5 py-1 text-xs font-medium text-violet-200 hover:bg-violet-500/25 cursor-pointer"
              >
                <span>
                  {t.filterCondition}: {t.conditionLabel(selectedCondition)}
                </span>
                <X className="h-3 w-3" />
              </button>
            )}

            {selectedType && (
              <button
                type="button"
                onClick={() => onTypeChange("")}
                className="inline-flex items-center gap-1 min-h-10 sm:min-h-0 rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-xs font-medium text-sky-200 hover:bg-sky-500/25 cursor-pointer"
              >
                <span>
                  {t.filterType}: {t.typeNames[selectedType]}
                </span>
                <X className="h-3 w-3" />
              </button>
            )}

            {selectedCategory && (
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                className="inline-flex items-center gap-1 min-h-10 sm:min-h-0 rounded-full border border-fuchsia-500/40 bg-fuchsia-500/15 px-2.5 py-1 text-xs font-medium text-fuchsia-200 hover:bg-fuchsia-500/25 cursor-pointer"
              >
                <span>
                  {t.filterCategoryShort}: {t.categoryNames[selectedCategory]}
                </span>
                <X className="h-3 w-3" />
              </button>
            )}

            <ClearButton onClick={resetAll} compact className="ml-auto">{t.resetFilters}</ClearButton>
          </div>
        )}
        <SearchHints
          tab="spawns"
          query={search}
          onQuery={onSearchChange}
          found={filtered.length}
          filtered={Boolean(selectedRarity || selectedGen || selectedCondition || selectedType || selectedCategory)}
          onClearFilters={clearFilters}
          countAll={() => spawns.filter((s) => matchPokemon(s, search) >= 0).length}
          lang={lang}
          t={t}
        />
      </Panel>

      <PageNotes title={t.spawnConditions.chanceTitle} notes={t.spawnConditions.chanceNotes} className="mt-4" t={t} />

      {/* Count */}
      <div className="my-4 flex items-center justify-between text-xs font-medium text-slate-400">
        <span>{t.resultsCount(shown.length, filtered.length)}</span>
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
                onHunt={(dexId) => {
                  hunt.toggle({ dexId });
                  setHunting(true);
                }}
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
