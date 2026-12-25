import React, { useMemo, useState } from "react";
import { RotateCcw, Shield, Grid3X3 } from "lucide-react";
import type { PokemonType } from "../types";
import type { Translations } from "../i18n/translations";
import {
  ALL_TYPES,
  TYPE_COLORS,
  getDefensiveMatchupTiers,
  getMatchupMultiplier,
} from "../utils/typeEffectiveness";
import { TypeBadge } from "../components/TypeBadge";

interface TypeChartPageProps {
  onJumpToSpawnType: (type: PokemonType) => void;
  t: Translations;
}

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
  onJumpToSpawnType,
  t,
}) => {
  const [selectedTypes, setSelectedTypes] = useState<PokemonType[]>([
    "water",
    "ground",
  ]);

  const toggleType = (type: PokemonType) => {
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

  const tiers = useMemo(
    () => getDefensiveMatchupTiers(selectedTypes),
    [selectedTypes],
  );

  const tierRows: {
    key: string;
    label: string;
    types: PokemonType[];
    borderClass: string;
    bgClass: string;
    textClass: string;
  }[] = [
    {
      key: "quadWeak",
      label: t.tierQuadWeak,
      types: tiers.quadWeak,
      borderClass: "border-rose-500/40",
      bgClass: "bg-rose-950/30",
      textClass: "text-rose-300",
    },
    {
      key: "weak",
      label: t.tierWeak,
      types: tiers.weak,
      borderClass: "border-orange-500/35",
      bgClass: "bg-orange-950/25",
      textClass: "text-orange-300",
    },
    {
      key: "neutral",
      label: t.tierNeutral,
      types: tiers.neutral,
      borderClass: "border-slate-700/70",
      bgClass: "bg-slate-900/60",
      textClass: "text-slate-300",
    },
    {
      key: "resist",
      label: t.tierResist,
      types: tiers.resist,
      borderClass: "border-emerald-500/35",
      bgClass: "bg-emerald-950/25",
      textClass: "text-emerald-300",
    },
    {
      key: "quadResist",
      label: t.tierQuadResist,
      types: tiers.quadResist,
      borderClass: "border-teal-500/40",
      bgClass: "bg-teal-950/30",
      textClass: "text-teal-300",
    },
    {
      key: "immune",
      label: t.tierImmune,
      types: tiers.immune,
      borderClass: "border-slate-600/60",
      bgClass: "bg-slate-950/70",
      textClass: "text-slate-200",
    },
  ];

  const handleReset = () => {
    setSelectedTypes([]);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 flex flex-col gap-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {t.typeChartTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-400">{t.typeChartSubtitle}</p>
      </div>

      {/* Zone 1: Dual-Type Calculator */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:p-6 shadow-lg">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-sky-400" />
              <h2 className="text-lg font-bold text-white">
                {t.dualCalcTitle}
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">{t.dualCalcSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.clearTypes}</span>
          </button>
        </div>

        {/* Single Multi-select Chip Group (18 Types, max 2) */}
        <div className="mb-5 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">
          {ALL_TYPES.map((type) => {
            const isSelected = selectedTypes.includes(type);
            const isDisabled = !isSelected && selectedTypes.length >= 2;
            const color = TYPE_COLORS[type];
            const dotColor = TYPE_DOT_COLORS[type];

            return (
              <button
                key={type}
                type="button"
                disabled={isDisabled}
                aria-pressed={isSelected}
                onClick={() => toggleType(type)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all duration-150 ${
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
                className={`w-40 shrink-0 text-xs font-bold ${row.textClass}`}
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

      {/* Zone 2: 18x18 Type Effectiveness Matrix */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:p-6 shadow-lg">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Grid3X3 className="h-5 w-5 text-emerald-400" />
              <h2 className="text-lg font-bold text-white">{t.matrixTitle}</h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">{t.matrixSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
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
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60">
          <table className="w-full min-w-[780px] border-collapse text-center text-[11px]">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 border-b border-r border-slate-800 bg-slate-900 px-2 py-2 text-left text-[10px] font-bold text-slate-400 whitespace-nowrap">
                  {t.matrixAxisAtk}
                </th>
                {ALL_TYPES.map((defType) => {
                  const color = TYPE_COLORS[defType];
                  return (
                    <th
                      key={`h-${defType}`}
                      className="border-b border-slate-800 px-1 py-2 font-bold"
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
                  <tr key={`r-${atkType}`} className="hover:bg-slate-800/30">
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
                        cellClass = "bg-slate-800 text-slate-200 font-bold";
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
    </section>
  );
};
