import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Compass, Grid3X3, Shield, Swords, X } from "lucide-react";
import type { PokemonType, SpawnEntry } from "../types";
import type { Translations } from "../i18n/translations";
import {
  ALL_TYPES,
  TYPE_COLORS,
  getDefensiveMatchupTiers,
  getOffensiveMatchupTiers,
  getMatchupMultiplier,
} from "../utils/typeEffectiveness";
import { useFilter } from "../utils/pageFilters";
import { BackToClose } from "../utils/pageHistory";
import { PokemonPicker } from "../components/builds/PokemonPicker";
import { TYPE_LOOKS } from "../components/cardLooks";
import { ClearButton } from "../components/ClearButton";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { PokemonBanner } from "../components/pokemon/PokemonBanner";
import { TypeButtons } from "../components/TypeButtons";
import { ExampleCards } from "../components/pokemon/ExampleCards";
import { StrongTypes } from "../components/types/StrongTypes";
import { useByDex } from "../utils/byDex";

interface TypeChartPageProps {
  spawns: SpawnEntry[];
  onJumpToSpawnType: (type: PokemonType) => void;
  t: Translations;
}

type CalcMode = "defense" | "offense";
type Hit = [type: PokemonType, times: string];

const VIEWS = [
  ["defense", Shield],
  ["offense", Swords],
] as const;

/** Well known, and each takes ×4 from some type. */
const EXAMPLES = [6, 130, 149, 248, 445, 460];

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

/** A type with how hard it hits. Only the icon is in colour, so that many side by side stay easy to read. */
const HitTile: React.FC<{ hit: Hit; big?: boolean; t: Translations }> = ({ hit: [type, times], big, t }) => {
  const { icon: Icon, tile } = TYPE_LOOKS[type];
  return (
    <li className={`inline-flex items-center gap-2 rounded-xl bg-slate-950/70 p-1 pr-3 font-bold text-white ${big ? "text-base" : "text-sm"}`}>
      <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-lg text-black ${tile} ${big ? "h-10 w-10" : "h-8 w-8"}`}>
        <Icon className={big ? "h-6 w-6" : "h-5 w-5"} />
      </span>
      {t.typeNames[type]}
      {times && <span className={`tabular-nums ${times === "×4" ? "rounded-md bg-red-600 px-1.5 font-extrabold" : "text-slate-300"}`}>{times}</span>}
    </li>
  );
};

/** Types that are hit alike, under one heading. */
const HitBox: React.FC<{ title: string; hint: string; hits: Hit[]; tone: string; big?: boolean; children?: React.ReactNode; t: Translations }> = ({ title, hint, hits, tone, big, children, t }) => (
  <section className={`rounded-2xl border-2 p-3.5 ${tone}`}>
    <h3 className={`font-extrabold text-white ${big ? "text-lg" : "text-base"}`}>{title}</h3>
    <p className="text-xs text-slate-100">{hint}</p>
    {hits.length > 0 ? (
      <ul className="mt-2.5 flex flex-wrap gap-2">
        {hits.map((hit) => (
          <HitTile key={hit[0]} hit={hit} big={big} t={t} />
        ))}
      </ul>
    ) : (
      <p className="mt-2.5 text-sm font-semibold text-slate-100">{t.typeChart.none}</p>
    )}
    {children}
  </section>
);

const WEAK = "border-rose-400 bg-rose-500/25";
const GOOD = "border-emerald-400 bg-emerald-500/25";
const ZERO = "border-slate-400 bg-slate-600/50";

export const TypeChartPage: React.FC<TypeChartPageProps> = ({ spawns, onJumpToSpawnType, t }) => {
  const x = t.typeChart;
  const [modeFilter, setModeFilter] = useFilter("type-chart", "mode", ["offense"]);
  const mode: CalcMode = modeFilter || "defense";
  const defense = mode === "defense";
  const [typesFilter, setTypesFilter] = useFilter("type-chart", "types");
  const [from, setFrom] = useFilter("type-chart", "from");
  const byDex = useByDex(spawns);
  const [matrixOpen, setMatrixOpen] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const types = [...new Set(typesFilter.split(","))]
    .filter((type): type is PokemonType => ALL_TYPES.includes(type as PokemonType))
    .slice(0, defense ? 2 : 1);
  const pokemon = defense && from ? spawns.find((s) => String(s.dexId) === from && s.types.join() === types.join()) : undefined;

  // Close matrix modal on Escape
  useEffect(() => {
    if (!matrixOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMatrixOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [matrixOpen]);

  const select = (next: PokemonType[], dexId?: number) => {
    setTypesFilter(next.join(","));
    setFrom(dexId ? String(dexId) : "");
  };
  const selectPokemon = (dexId: number) => select(byDex.get(dexId)!.types.slice(0, 2), dexId);
  // One more than fits takes the place of the oldest.
  const toggle = (type: PokemonType) => select(types.includes(type) ? types.filter((other) => other !== type) : [...types, type].slice(defense ? -2 : -1));

  const hits = (list: PokemonType[], times: string): Hit[] => list.map((type) => [type, times]);
  const taken = getDefensiveMatchupTiers(types);
  const dealt = getOffensiveMatchupTiers(types[0] ?? null);
  const strong = defense ? [...hits(taken.quadWeak, "×4"), ...hits(taken.weak, "×2")] : hits(dealt.superEffective, "×2");
  const weak = defense ? [...hits(taken.quadResist, "×¼"), ...hits(taken.resist, "×½")] : hits(dealt.notVeryEffective, "×½");
  const zero = hits(defense ? taken.immune : dealt.noEffect, "×0");
  const neutral = hits(defense ? taken.neutral : dealt.neutral, "");
  // In defense mode, those to bring along: the types that hit it hardest.
  const wanted = defense ? (taken.quadWeak.length ? taken.quadWeak : taken.weak) : types;
  const texts = x[mode];
  const title = types.map((type) => t.typeNames[type]).join(" + ");

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 sm:mb-6">
        <PageHeader title={x.title} subtitle={x.subtitle} className="" />
        <button
          type="button"
          onClick={() => setMatrixOpen(true)}
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-sky-400/50 bg-sky-400/10 px-3.5 text-sm font-semibold text-sky-100 hover:bg-sky-400/20 cursor-pointer"
        >
          <Grid3X3 className="h-4 w-4" />
          {t.openMatrixBtn}
        </button>
      </div>

      <div role="group" aria-label={x.title} className="grid grid-cols-2 gap-2 sm:gap-4">
        {VIEWS.map(([id, Icon]) => {
          const active = mode === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setModeFilter(id === "offense" ? id : "")}
              className={`flex min-h-14 items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-left transition-colors cursor-pointer sm:gap-3 sm:px-4 ${
                active ? "border-sky-400 bg-sky-400 text-slate-950 shadow-lg shadow-sky-500/20" : "border-slate-600 bg-slate-800/80 text-white hover:border-sky-400"
              }`}
            >
              <Icon className={`h-6 w-6 shrink-0 sm:h-7 sm:w-7 ${active ? "" : "text-sky-300"}`} />
              <span className="min-w-0">
                <span className="block text-[15px] font-extrabold leading-tight sm:text-lg">{x[id].view}</span>
                <span className={`hidden text-sm sm:block ${active ? "text-slate-900" : "text-slate-300"}`}>{x[id].viewHint}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-[5fr_7fr]">
        <Panel as="section" aria-label={texts.pick} className="min-w-0 lg:sticky lg:top-24">
          {defense && (
            <div className="mb-4">
              <PokemonPicker
                spawns={spawns}
                label={x.pokemon}
                selected={pokemon}
                onSelect={selectPokemon}
                t={t}
              />
            </div>
          )}
          <div className="mb-2 flex min-h-10 items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-white">{texts.pick}</h2>
            {types.length > 0 && (
              <ClearButton onClick={() => select([])} compact>
                {x.clear}
              </ClearButton>
            )}
          </div>
          <TypeButtons selected={types} onToggle={toggle} label={texts.pick} className="grid-cols-3 md:grid-cols-6 lg:grid-cols-3" t={t} />
          {types.length > 0 && (
            <button
              type="button"
              onClick={() => resultRef.current?.scrollIntoView({ block: "start" })}
              className="sticky bottom-0 z-10 -mx-4 -mb-4 mt-4 flex w-[calc(100%+2rem)] items-center gap-2 rounded-b-2xl border-t border-sky-400/40 bg-slate-900 px-4 py-2.5 text-left lg:hidden cursor-pointer"
            >
              <span className="shrink-0 text-sm font-bold text-white">{texts.strong}</span>
              <span className="flex min-w-0 flex-1 flex-wrap gap-1">
                {strong.length ? strong.map(([type, times]) => {
                  const { icon: Icon, tile } = TYPE_LOOKS[type];
                  return (
                    <span key={type} className="inline-flex items-center gap-1 rounded-md bg-slate-800 p-0.5 pr-1.5 text-xs font-bold text-white">
                      <span aria-hidden className={`flex h-5 w-5 items-center justify-center rounded text-black ${tile}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      {t.typeNames[type]}
                      {times === "×4" && <span className="rounded bg-red-600 px-1">×4</span>}
                    </span>
                  );
                }) : <span className="text-sm text-slate-300">{x.none}</span>}
              </span>
              <ChevronDown aria-hidden className="h-5 w-5 shrink-0 text-sky-300" />
            </button>
          )}
        </Panel>

        {types.length === 0 ? (
          defense ? (
            <ExampleCards title={x.examples.defense} hint={x.examples.defenseHint} ids={EXAMPLES} byDex={byDex} className="min-w-0" columns="grid-cols-2 sm:grid-cols-3" onSelect={selectPokemon} t={t} />
          ) : (
            <StrongTypes onSelect={toggle} t={t} />
          )
        ) : (
          <div ref={resultRef} aria-live="polite" className="flex min-w-0 scroll-mt-32 flex-col gap-3 lg:scroll-mt-24">
            {pokemon ? (
              <PokemonBanner name={pokemon.name} sprite={pokemon.sprite} types={pokemon.types} className="rounded-2xl" t={t} />
            ) : (
              <div className={`flex items-center gap-3 rounded-2xl bg-gradient-to-r p-3 ${TYPE_LOOKS[types[0]].band}`}>
                <span className="flex gap-1.5">
                  {types.map((type) => {
                    const { icon: Icon, tile } = TYPE_LOOKS[type];
                    return (
                      <span key={type} className={`flex h-11 w-11 items-center justify-center rounded-xl text-slate-950 ${tile}`}>
                        <Icon aria-hidden className="h-6 w-6" />
                      </span>
                    );
                  })}
                </span>
                <h2 className="text-xl font-extrabold text-white">{title}</h2>
              </div>
            )}
            <HitBox title={texts.strong} hint={texts.strongHint} hits={strong} tone={defense ? WEAK : GOOD} big t={t}>
              {wanted.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/20 pt-3">
                  <span className="text-xs font-semibold text-slate-100">{x.find}</span>
                  {wanted.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => onJumpToSpawnType(type)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer sm:min-h-9"
                    >
                      <Compass aria-hidden className="h-4 w-4" />
                      {x.typeOf(t.typeNames[type])}
                    </button>
                  ))}
                </div>
              )}
            </HitBox>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr]">
              <HitBox title={texts.weak} hint={texts.weakHint} hits={weak} tone={defense ? GOOD : WEAK} t={t} />
              <HitBox title={x.zero} hint={x.zeroHint} hits={zero} tone={ZERO} t={t} />
            </div>
            <details className="group rounded-2xl border border-slate-800 bg-slate-900/75">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-4 text-sm font-semibold text-slate-200 hover:text-white [&::-webkit-details-marker]:hidden">
                {x.neutral(neutral.length)}
                <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>
              <ul className="flex flex-wrap gap-2 px-4 pb-4">
                {neutral.map((hit) => (
                  <HitTile key={hit[0]} hit={hit} t={t} />
                ))}
              </ul>
            </details>
          </div>
        )}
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
