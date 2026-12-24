import React, { useMemo, useState, useEffect } from "react";
import { Search, X, RotateCcw, SlidersHorizontal } from "lucide-react";
import type {
  EvolutionDataset,
  EvolutionNode,
  PokemonType,
  SpawnEntry,
} from "../types";
import type { Translations } from "../i18n/translations";
import { ALL_TYPES } from "../utils/typeEffectiveness";
import { getEvolutionChain } from "../utils/evolution";
import { SpawnCard } from "../components/spawn/SpawnCard";
import { EvolutionModal } from "../components/EvolutionModal";

interface SpawnLookupPageProps {
  spawns: SpawnEntry[];
  evolutionData: EvolutionDataset;
  search: string;
  onSearchChange: (q: string) => void;
  selectedType: PokemonType | "";
  onTypeChange: (type: PokemonType | "") => void;
  onJumpToPokemon: (name: string) => void;
  t: Translations;
}

const RARITY_ORDER = [
  "Common",
  "Uncommon",
  "Rare",
  "Ultra-Rare",
  "Legendary",
  "Mythical",
  "Unknown",
];
const PAGE_SIZE = 48;

export const SpawnLookupPage: React.FC<SpawnLookupPageProps> = ({
  spawns,
  evolutionData,
  search,
  onSearchChange,
  selectedType,
  onTypeChange,
  onJumpToPokemon,
  t,
}) => {
  const [selectedRarity, setSelectedRarity] = useState("");
  const [selectedBiome, setSelectedBiome] = useState("");
  const [selectedCondition, setSelectedCondition] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [evoModal, setEvoModal] = useState<{
    root: EvolutionNode;
    currentName: string;
  } | null>(null);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, selectedRarity, selectedBiome, selectedCondition, selectedType]);

  const rarities = useMemo(() => {
    const set = new Set<string>();
    for (const s of spawns) if (s.rarity) set.add(s.rarity);
    return [...set].sort(
      (a, b) =>
        (RARITY_ORDER.indexOf(a) === -1 ? 99 : RARITY_ORDER.indexOf(a)) -
        (RARITY_ORDER.indexOf(b) === -1 ? 99 : RARITY_ORDER.indexOf(b)),
    );
  }, [spawns]);

  const biomes = useMemo(() => {
    const set = new Set<string>();
    for (const s of spawns) {
      for (const b of s.biomes) set.add(b);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [spawns]);

  const conditions = useMemo(() => {
    const set = new Set<string>();
    for (const s of spawns) {
      for (const c of s.conditions || []) set.add(c);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [spawns]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return spawns.filter((entry) => {
      if (
        q &&
        !entry.name.toLowerCase().includes(q) &&
        String(entry.dexId || "") !== q
      ) {
        return false;
      }
      if (selectedRarity && entry.rarity !== selectedRarity) return false;
      if (selectedBiome && !entry.biomes.includes(selectedBiome)) return false;
      if (
        selectedCondition &&
        !(entry.conditions || []).includes(selectedCondition)
      )
        return false;
      if (selectedType && !entry.types.includes(selectedType)) return false;
      return true;
    });
  }, [
    spawns,
    search,
    selectedRarity,
    selectedBiome,
    selectedCondition,
    selectedType,
  ]);

  const hasFilters = Boolean(
    search ||
    selectedRarity ||
    selectedBiome ||
    selectedCondition ||
    selectedType,
  );

  const resetAll = () => {
    onSearchChange("");
    setSelectedRarity("");
    setSelectedBiome("");
    setSelectedCondition("");
    onTypeChange("");
  };

  const shown = filtered.slice(0, visibleCount);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Page Title */}
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {t.spawnTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-400">{t.spawnSubtitle}</p>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2.5 pl-9 pr-9 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-emerald-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Rarity Dropdown */}
          <div className="md:col-span-2">
            <select
              value={selectedRarity}
              onChange={(e) => setSelectedRarity(e.target.value)}
              aria-label={t.filterRarity}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-emerald-500 cursor-pointer"
            >
              <option value="">{t.allRarities}</option>
              {rarities.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Biome / Location Dropdown */}
          <div className="md:col-span-2">
            <select
              value={selectedBiome}
              onChange={(e) => setSelectedBiome(e.target.value)}
              aria-label={t.filterBiome}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-emerald-500 cursor-pointer"
            >
              <option value="">{t.allBiomes}</option>
              {biomes.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Condition Dropdown */}
          <div className="md:col-span-2">
            <select
              value={selectedCondition}
              onChange={(e) => setSelectedCondition(e.target.value)}
              aria-label={t.filterCondition}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-emerald-500 cursor-pointer"
            >
              <option value="">{t.allConditions}</option>
              {conditions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Type Dropdown */}
          <div className="md:col-span-2">
            <select
              value={selectedType}
              onChange={(e) => onTypeChange(e.target.value as PokemonType | "")}
              aria-label={t.filterType}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-emerald-500 cursor-pointer"
            >
              <option value="">{t.allTypes}</option>
              {ALL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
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
                className="inline-flex items-center gap-1 rounded-full border border-slate-600/70 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <span>"{search}"</span>
                <X className="h-3 w-3" />
              </button>
            )}

            {selectedRarity && (
              <button
                type="button"
                onClick={() => setSelectedRarity("")}
                className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-200 hover:bg-amber-500/25 cursor-pointer"
              >
                <span>
                  {t.filterRarity}: {selectedRarity}
                </span>
                <X className="h-3 w-3" />
              </button>
            )}

            {selectedBiome && (
              <button
                type="button"
                onClick={() => setSelectedBiome("")}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
              >
                <span>
                  {t.filterBiome}: {selectedBiome}
                </span>
                <X className="h-3 w-3" />
              </button>
            )}

            {selectedCondition && (
              <button
                type="button"
                onClick={() => setSelectedCondition("")}
                className="inline-flex items-center gap-1 rounded-full border border-violet-500/40 bg-violet-500/15 px-2.5 py-1 text-xs font-medium text-violet-200 hover:bg-violet-500/25 cursor-pointer"
              >
                <span>
                  {t.filterCondition}: {selectedCondition}
                </span>
                <X className="h-3 w-3" />
              </button>
            )}

            {selectedType && (
              <button
                type="button"
                onClick={() => onTypeChange("")}
                className="inline-flex items-center gap-1 rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-xs font-medium text-sky-200 hover:bg-sky-500/25 cursor-pointer"
              >
                <span>
                  {t.filterType}:{" "}
                  {selectedType.charAt(0).toUpperCase() + selectedType.slice(1)}
                </span>
                <X className="h-3 w-3" />
              </button>
            )}

            <button
              type="button"
              onClick={resetAll}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.resetFilters}
            </button>
          </div>
        )}
      </div>

      {/* Count */}
      <div className="my-4 flex items-center justify-between text-xs font-medium text-slate-400">
        <span>{t.resultsCount(shown.length, filtered.length)}</span>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-16 text-center">
          <p className="text-base font-bold text-slate-200">{t.noResults}</p>
          <p className="mt-1 text-sm text-slate-500">{t.noResultsHint}</p>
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
        </div>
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
                t={t}
              />
            ))}
          </div>

          {evoModal && (
            <EvolutionModal
              root={evoModal.root}
              currentName={evoModal.currentName}
              onClose={() => setEvoModal(null)}
              onSelectPokemon={(name) => {
                setEvoModal(null);
                setSelectedRarity("");
                setSelectedBiome("");
                setSelectedCondition("");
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
    </section>
  );
};
