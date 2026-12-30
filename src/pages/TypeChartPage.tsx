import React, { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Shield, Swords, Grid3X3, Search, X } from "lucide-react";
import type { PokemonType, SpawnEntry } from "../types";
import type { Translations } from "../i18n/translations";
import {
  ALL_TYPES,
  TYPE_COLORS,
  getDefensiveMatchupTiers,
  getOffensiveMatchupTiers,
  getMatchupMultiplier,
} from "../utils/typeEffectiveness";
import { PokemonSprite, TypeBadge } from "../components/TypeBadge";
import { useFilter } from "../utils/pageFilters";
import { BackToClose } from "../utils/pageHistory";

interface TypeChartPageProps {
  spawns: SpawnEntry[];
  onJumpToSpawnType: (type: PokemonType) => void;
  t: Translations;
}

type CalcMode = "defense" | "offense";

const SHORT_LABEL: Record<PokemonType, string> = {
  normal: "NOR",
  fire: "FIR",
  water: "WAT",
  electric: "ELE",
  grass: "GRA",
  ice: "ICE",
  fighting: "FIG",
  poison: "POI",
  ground: "GRO",
  flying: "FLY",
  psychic: "PSY",
  bug: "BUG",
  rock: "ROC",
  ghost: "GHO",
  dragon: "DRA",
  dark: "DAR",
  steel: "STE",
  fairy: "FAI",
};

const TYPE_DOT_COLORS: Record<PokemonType, string> = {
  normal: "bg-stone-400",
  fire: "bg-orange-400",
  water: "bg-sky-400",
  electric: "bg-yellow-400",
  grass: "bg-emerald-400",
  ice: "bg-cyan-300",
  fighting: "bg-red-500",
  poison: "bg-purple-400",
  ground: "bg-amber-500",
  flying: "bg-indigo-300",
  psychic: "bg-pink-400",
  bug: "bg-lime-400",
  rock: "bg-yellow-600",
  ghost: "bg-violet-400",
  dragon: "bg-indigo-500",
  dark: "bg-zinc-400",
  steel: "bg-slate-300",
  fairy: "bg-rose-300",
};

export const TypeChartPage: React.FC<TypeChartPageProps> = ({
  spawns,
  onJumpToSpawnType,
  t,
}) => {
  const [modeFilter, setModeFilter] = useFilter("type-chart", "mode", ["offense"]);
  const mode: CalcMode = modeFilter || "defense";
  const setMode = (next: CalcMode) => setModeFilter(next === "offense" ? next : "");
  const [typesFilter, setTypesFilter] = useFilter("type-chart", "types");
  const selectedTypes = useMemo(
    () =>
      [...new Set(typesFilter.split(","))]
        .filter((x): x is PokemonType => ALL_TYPES.includes(x as PokemonType))
        .slice(0, mode === "offense" ? 1 : 2),
    [typesFilter, mode],
  );
  const setSelectedTypes = (next: PokemonType[] | ((prev: PokemonType[]) => PokemonType[])) =>
    setTypesFilter((typeof next === "function" ? next(selectedTypes) : next).join(","));
  const [selectedPokemon, setSelectedPokemon] = useState<SpawnEntry | null>(
    null,
  );
  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [matrixOpen, setMatrixOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  // Close Pokémon dropdown on outside click
  useEffect(() => {
    if (!dropdownOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [dropdownOpen]);

  // Close matrix modal on Escape
  useEffect(() => {
    if (!matrixOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMatrixOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [matrixOpen]);

  const matchedPokemon = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const exactPrefix: SpawnEntry[] = [];
    const partial: SpawnEntry[] = [];
    for (const s of spawns) {
      const nameLower = s.name.toLowerCase();
      const idStr = s.dexId ? String(s.dexId) : "";
      if (nameLower.startsWith(q) || idStr === q) {
        exactPrefix.push(s);
      } else if (nameLower.includes(q)) {
        partial.push(s);
      }
      if (exactPrefix.length >= 8) break;
    }
    return [...exactPrefix, ...partial].slice(0, 8);
  }, [spawns, query]);

  const handleModeChange = (nextMode: CalcMode) => {
    setMode(nextMode);
    if (nextMode === "offense") {
      setSelectedPokemon(null);
      setSelectedTypes((prev) => (prev.length > 0 ? [prev[0]] : []));
    }
  };

  const toggleType = (type: PokemonType) => {
    setSelectedPokemon(null);
    if (mode === "offense") {
      setSelectedTypes((prev) => (prev[0] === type ? [] : [type]));
      return;
    }
    setSelectedTypes((prev) => {
      if (prev.includes(type)) {
        return prev.filter((item) => item !== type);
      }
      if (prev.length >= 2) {
        return prev;
      }
      return [...prev, type];
    });
  };

  const handleSelectPokemon = (mon: SpawnEntry) => {
    setMode("defense");
    setSelectedTypes(mon.types.slice(0, 2));
    setSelectedPokemon(mon);
    setQuery(mon.name);
    setDropdownOpen(false);
  };

  const handleClearQuery = () => {
    setQuery("");
    setSelectedPokemon(null);
    setDropdownOpen(false);
  };

  const handleReset = () => {
    setSelectedTypes([]);
    setSelectedPokemon(null);
    setQuery("");
    setDropdownOpen(false);
  };

  const defenseTiers = useMemo(
    () => getDefensiveMatchupTiers(selectedTypes),
    [selectedTypes],
  );

  const offenseTiers = useMemo(
    () => getOffensiveMatchupTiers(selectedTypes[0] || null),
    [selectedTypes],
  );

  const tierRows: {
    key: string;
    label: string;
    types: PokemonType[];
    borderClass: string;
    bgClass: string;
    textClass: string;
  }[] =
    mode === "defense"
      ? [
          {
            key: "quadWeak",
            label: t.tierQuadWeak,
            types: defenseTiers.quadWeak,
            borderClass: "border-rose-500/40",
            bgClass: "bg-rose-950/30",
            textClass: "text-rose-300",
          },
          {
            key: "weak",
            label: t.tierWeak,
            types: defenseTiers.weak,
            borderClass: "border-orange-500/35",
            bgClass: "bg-orange-950/25",
            textClass: "text-orange-300",
          },
          {
            key: "neutral",
            label: t.tierNeutral,
            types: defenseTiers.neutral,
            borderClass: "border-slate-700/70",
            bgClass: "bg-slate-900/60",
            textClass: "text-slate-300",
          },
          {
            key: "resist",
            label: t.tierResist,
            types: defenseTiers.resist,
            borderClass: "border-emerald-500/35",
            bgClass: "bg-emerald-950/25",
            textClass: "text-emerald-300",
          },
          {
            key: "quadResist",
            label: t.tierQuadResist,
            types: defenseTiers.quadResist,
            borderClass: "border-teal-500/40",
            bgClass: "bg-teal-950/30",
            textClass: "text-teal-300",
          },
          {
            key: "immune",
            label: t.tierImmune,
            types: defenseTiers.immune,
            borderClass: "border-slate-600/60",
            bgClass: "bg-slate-950/70",
            textClass: "text-slate-200",
          },
        ]
      : [
          {
            key: "superEffective",
            label: t.tierSuperEffective,
            types: offenseTiers.superEffective,
            borderClass: "border-emerald-500/40",
            bgClass: "bg-emerald-950/30",
            textClass: "text-emerald-300",
          },
          {
            key: "offenseNeutral",
            label: t.tierNeutral,
            types: offenseTiers.neutral,
            borderClass: "border-slate-700/70",
            bgClass: "bg-slate-900/60",
            textClass: "text-slate-300",
          },
          {
            key: "notVeryEffective",
            label: t.tierNotVeryEffective,
            types: offenseTiers.notVeryEffective,
            borderClass: "border-orange-500/35",
            bgClass: "bg-orange-950/25",
            textClass: "text-orange-300",
          },
          {
            key: "noEffect",
            label: t.tierNoEffect,
            types: offenseTiers.noEffect,
            borderClass: "border-slate-600/60",
            bgClass: "bg-slate-950/70",
            textClass: "text-slate-200",
          },
        ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 flex flex-col gap-6">
      {/* Page Title + Full Chart Modal Trigger */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {t.typeChartTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-400">{t.typeChartSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setMatrixOpen(true)}
          className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition-colors hover:border-emerald-400/70 hover:bg-emerald-500/20 cursor-pointer shrink-0"
        >
          <Grid3X3 className="h-4 w-4" />
          <span>{t.openMatrixBtn}</span>
        </button>
      </div>

      {/* Main Type Calculator */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:p-6 shadow-lg">
        {/* Header Row: Mode Title + Subtitle */}
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              {mode === "defense" ? (
                <Shield className="h-5 w-5 text-sky-400" />
              ) : (
                <Swords className="h-5 w-5 text-amber-400" />
              )}
              <h2 className="text-lg font-bold text-white">
                {mode === "defense" ? t.dualCalcTitle : t.offenseCalcTitle}
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {mode === "defense" ? t.dualCalcSubtitle : t.offenseCalcSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.clearTypes}</span>
          </button>
        </div>

        {/* QoL Toolbar: Defense/Offense Toggle + Quick Pokémon Search */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Segmented Mode Toggle */}
          <div className="inline-flex shrink-0 rounded-xl border border-slate-800 bg-slate-950/90 p-1">
            <button
              type="button"
              onClick={() => handleModeChange("defense")}
              aria-pressed={mode === "defense"}
              className={`min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                mode === "defense"
                  ? "bg-sky-500/20 text-sky-200 ring-1 ring-sky-500/50"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              <span>{t.calcModeDefense}</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("offense")}
              aria-pressed={mode === "offense"}
              className={`min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                mode === "offense"
                  ? "bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/50"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              <span>{t.calcModeOffense}</span>
            </button>
          </div>

          {/* Quick Pokémon Search Combobox */}
          <div ref={searchWrapRef} className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onFocus={() => {
                if (query.trim()) setDropdownOpen(true);
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                setDropdownOpen(Boolean(e.target.value.trim()));
                if (!e.target.value.trim()) setSelectedPokemon(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && matchedPokemon.length > 0) {
                  e.preventDefault();
                  handleSelectPokemon(matchedPokemon[0]);
                } else if (e.key === "Escape") {
                  setDropdownOpen(false);
                }
              }}
              placeholder={t.quickPokemonSearchPlaceholder}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2 pl-9 pr-9 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-sky-500"
            />
            {query && (
              <button
                type="button"
                onClick={handleClearQuery}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                aria-label="Clear Pokémon search"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            {dropdownOpen && query.trim() && (
              <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
                {matchedPokemon.length > 0 ? (
                  <ul className="max-h-72 overflow-y-auto divide-y divide-slate-800/80">
                    {matchedPokemon.map((mon) => (
                      <li key={mon.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectPokemon(mon)}
                          className="flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors hover:bg-slate-800 cursor-pointer"
                        >
                          <PokemonSprite
                            src={mon.sprite}
                            alt={mon.name}
                            className="h-8 w-8 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              {mon.dexId && (
                                <span className="text-[10px] font-mono text-slate-500">
                                  #{String(mon.dexId).padStart(4, "0")}
                                </span>
                              )}
                              <span className="truncate text-xs font-bold text-white">
                                {mon.name}
                              </span>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            {mon.types.map((type) => (
                              <TypeBadge
                                key={`${mon.id}-${type}`}
                                type={type}
                                label={t.typeNames[type]}
                              />
                            ))}
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-3 py-3 text-center text-xs text-slate-400">
                    {t.quickPokemonNoMatch}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 18-Type Chip Selector */}
        <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">
          {ALL_TYPES.map((type) => {
            const isSelected = selectedTypes.includes(type);
            const isDisabled =
              mode === "defense" && !isSelected && selectedTypes.length >= 2;
            const color = TYPE_COLORS[type];
            const dotColor = TYPE_DOT_COLORS[type];

            return (
              <button
                key={type}
                type="button"
                disabled={isDisabled}
                aria-pressed={isSelected}
                onClick={() => toggleType(type)}
                className={`min-h-10 sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all duration-150 ${
                  isSelected
                    ? `${color.bg} ${color.text} ${color.border} ring-2 ring-white/50 shadow-md brightness-125 cursor-pointer`
                    : isDisabled
                      ? "border-slate-800/40 bg-slate-950/30 text-slate-600 opacity-45 cursor-not-allowed"
                      : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-600 hover:bg-slate-800/70 hover:text-white cursor-pointer"
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotColor} ${
                    isDisabled ? "opacity-40" : ""
                  }`}
                />
                <span className="truncate">{t.typeNames[type]}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Combination Preview */}
        <div className="mb-4 flex min-h-[46px] flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2">
          {selectedPokemon && mode === "defense" && (
            <div className="mr-1 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-xs text-slate-200">
              <PokemonSprite
                src={selectedPokemon.sprite}
                alt={selectedPokemon.name}
                className="h-6 w-6"
              />
              <span className="text-slate-400">
                {t.quickPokemonSelectedLabel}:
              </span>
              <span className="font-bold text-white">
                {selectedPokemon.name}
              </span>
            </div>
          )}
          {selectedTypes.length > 0 ? (
            selectedTypes.map((type, idx) => (
              <React.Fragment key={`preview-${type}`}>
                {idx > 0 && <span className="font-bold text-slate-500">+</span>}
                <TypeBadge type={type} label={t.typeNames[type]} size="md" />
              </React.Fragment>
            ))
          ) : (
            <span className="text-xs text-slate-500">{t.noneOption}</span>
          )}
        </div>

        {/* Multiplier Tiers */}
        <div className="grid grid-cols-1 gap-2.5">
          {tierRows.map((row) => (
            <div
              key={row.key}
              className={`flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center ${row.borderClass} ${row.bgClass}`}
            >
              <div
                className={`w-44 shrink-0 text-xs font-bold ${row.textClass}`}
              >
                {row.label}
                <span className="ml-1.5 text-[11px] font-medium opacity-75">
                  ({row.types.length})
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {row.types.length > 0 ? (
                  row.types.map((type) => (
                    <TypeBadge
                      key={`${row.key}-${type}`}
                      type={type}
                      label={t.typeNames[type]}
                      size="md"
                      onClick={onJumpToSpawnType}
                      title={t.clickTypeHint}
                    />
                  ))
                ) : (
                  <span className="text-xs text-slate-500">
                    {t.noTypesInTier}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 18x18 Matrix Modal */}
      {matrixOpen && <BackToClose onClose={() => setMatrixOpen(false)} />}
      {matrixOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 sm:p-6 backdrop-blur-sm"
          onClick={() => setMatrixOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={t.matrixTitle}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-6xl flex-col rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Grid3X3 className="h-5 w-5 text-emerald-400" />
                  <h2 className="text-lg font-bold text-white">
                    {t.matrixTitle}
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {t.matrixSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMatrixOpen(false)}
                className="min-h-10 sm:min-h-0 inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-700 cursor-pointer"
                aria-label={t.closeModal}
              >
                <X className="h-4 w-4" />
                <span>{t.closeModal}</span>
              </button>
            </div>

            <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="rounded-md border border-emerald-500/40 bg-emerald-500/20 px-2 py-0.5 text-emerald-300">
                {t.legendSuperEffective}
              </span>
              <span className="rounded-md border border-rose-500/40 bg-rose-500/20 px-2 py-0.5 text-rose-300">
                {t.legendNotVeryEffective}
              </span>
              <span className="rounded-md border border-slate-600 bg-slate-800 px-2 py-0.5 text-slate-200">
                {t.legendImmune}
              </span>
              <span className="rounded-md border border-slate-800 bg-slate-950/60 px-2 py-0.5 text-slate-500">
                {t.legendNeutral}
              </span>
            </div>

            <div className="overflow-auto rounded-xl border border-slate-800 bg-slate-950/60">
              <table className="w-full min-w-[780px] border-collapse text-center text-[11px]">
                <thead className="sticky top-0 z-20 bg-slate-900">
                  <tr>
                    <th className="sticky left-0 z-30 border-b border-r border-slate-800 bg-slate-900 px-2 py-2 text-left text-[10px] font-bold text-slate-400 whitespace-nowrap">
                      {t.matrixAxisAtk}
                    </th>
                    {ALL_TYPES.map((defType) => {
                      const color = TYPE_COLORS[defType];
                      return (
                        <th
                          key={`h-${defType}`}
                          className="border-b border-slate-800 bg-slate-900 px-1 py-2 font-bold"
                          title={t.typeNames[defType]}
                        >
                          <span
                            className={`inline-block rounded border px-1.5 py-0.5 text-[10px] ${color.bg} ${color.text} ${color.border}`}
                          >
                            {SHORT_LABEL[defType]}
                          </span>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {ALL_TYPES.map((atkType) => {
                    const atkColor = TYPE_COLORS[atkType];
                    return (
                      <tr
                        key={`r-${atkType}`}
                        className="hover:bg-slate-800/30"
                      >
                        <th className="sticky left-0 z-10 border-b border-r border-slate-800 bg-slate-900 px-2 py-1.5 text-left">
                          <span
                            className={`inline-block w-full rounded border px-1.5 py-0.5 text-center text-[10px] font-bold ${atkColor.bg} ${atkColor.text} ${atkColor.border}`}
                          >
                            {t.typeNames[atkType]}
                          </span>
                        </th>
                        {ALL_TYPES.map((defType) => {
                          const mult = getMatchupMultiplier(atkType, defType);
                          let cellClass = "text-slate-700";
                          let cellText = "·";
                          if (mult === 2) {
                            cellClass =
                              "bg-emerald-500/20 text-emerald-300 font-bold";
                            cellText = "2";
                          } else if (mult === 0.5) {
                            cellClass =
                              "bg-rose-500/15 text-rose-300 font-semibold";
                            cellText = "½";
                          } else if (mult === 0) {
                            cellClass =
                              "bg-slate-800 text-slate-200 font-bold";
                            cellText = "0";
                          }
                          return (
                            <td
                              key={`c-${atkType}-${defType}`}
                              className={`border-b border-l border-slate-800/60 py-1.5 font-mono ${cellClass}`}
                              title={`${t.typeNames[atkType]} → ${t.typeNames[defType]}: ×${mult}`}
                            >
                              {cellText}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
