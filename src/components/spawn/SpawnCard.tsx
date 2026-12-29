import React, { useRef } from "react";
import { BarChart3, ChevronRight, MapPin, Sparkles, Clock, Layers, GitBranch } from "lucide-react";
import type { EvolutionNode, SpawnEntry, PokemonType } from "../../types";
import type { Translations } from "../../i18n/translations";
import { hasEvolution } from "../../utils/evolution";
import {
  getBaseStatTotal,
  getStatRole,
  type StatRoleKey,
} from "../../utils/statSummary";
import {
  CATEGORY_STYLES,
  getPokemonCategories,
} from "../../utils/pokemonCategories";
import { prefetchPokemonDetails } from "../../utils/pokemonDetails";
import { getSpecialForms } from "../../utils/specialForms";
import { SpecialFormBadges } from "../forms/SpecialFormBadges";
import { PokemonSprite, TypeBadge } from "../TypeBadge";

const ROLE_STYLES: Record<StatRoleKey, string> = {
  fastPhysical: "border-orange-500/40 bg-orange-500/15 text-orange-200",
  fastSpecial: "border-sky-500/40 bg-sky-500/15 text-sky-200",
  physical: "border-rose-500/40 bg-rose-500/15 text-rose-200",
  special: "border-indigo-500/40 bg-indigo-500/15 text-indigo-200",
  fast: "border-pink-500/40 bg-pink-500/15 text-pink-200",
  tank: "border-emerald-500/40 bg-emerald-500/15 text-emerald-200",
  bulky: "border-amber-500/40 bg-amber-500/15 text-amber-200",
  balanced: "border-slate-600/60 bg-slate-800/70 text-slate-300",
};

const RARITY_STYLES: Record<string, string> = {
  Common: "border-slate-600/60 bg-slate-700/40 text-slate-200",
  Uncommon: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  Rare: "border-sky-500/40 bg-sky-500/15 text-sky-300",
  "Ultra-Rare": "border-amber-500/50 bg-amber-500/15 text-amber-300",
  Legendary: "border-fuchsia-500/50 bg-fuchsia-500/15 text-fuchsia-300",
  Mythical: "border-rose-500/50 bg-rose-500/15 text-rose-300",
  Unknown: "border-slate-700 bg-slate-800/60 text-slate-400",
};

/** How long the mouse must rest on a card before its details load. */
const PREFETCH_DELAY_MS = 120;

interface SpawnCardProps {
  entry: SpawnEntry;
  evolutionChain: EvolutionNode | null;
  onOpenEvolution: (root: EvolutionNode, currentName: string) => void;
  onTypeClick: (type: PokemonType) => void;
  onOpenForms: (dexId: number) => void;
  onOpenDetail: (dexId: number) => void;
  t: Translations;
}

export const SpawnCard: React.FC<SpawnCardProps> = ({
  entry,
  evolutionChain,
  onOpenEvolution,
  onTypeClick,
  onOpenForms,
  onOpenDetail,
  t,
}) => {
  const prefetchTimer = useRef<number>();
  const cancelPrefetch = () => window.clearTimeout(prefetchTimer.current);
  const schedulePrefetch = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !entry.dexId) return;
    const { dexId } = entry;
    cancelPrefetch();
    prefetchTimer.current = window.setTimeout(
      () => prefetchPokemonDetails(dexId),
      PREFETCH_DELAY_MS,
    );
  };

  const rarityClass = RARITY_STYLES[entry.rarity] || RARITY_STYLES.Unknown;
  const canEvolve = hasEvolution(evolutionChain);
  const bst = entry.baseStats ? getBaseStatTotal(entry.baseStats) : null;
  const statRole = entry.baseStats ? getStatRole(entry.baseStats) : null;
  const specialForms = getSpecialForms(entry.dexId);
  const categories = getPokemonCategories(entry.name, entry.dexId);

  return (
    // The details button stretches over the card; other controls sit above it (z-10).
    <article
      onPointerEnter={schedulePrefetch}
      onPointerLeave={cancelPrefetch}
      className="relative flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 transition-all duration-150 hover:border-slate-700 hover:bg-slate-900"
    >
      {/* Top row: Sprite + Name + Rarity */}
      <div className="flex items-start gap-3">
        <div className="shrink-0 rounded-xl border border-slate-800 bg-slate-950/70 p-0.5">
          <PokemonSprite
            src={entry.sprite}
            alt={entry.name}
            className="h-[92px] w-[92px]"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                {entry.dexId && (
                  <span className="text-[11px] font-semibold text-slate-500">
                    #{String(entry.dexId).padStart(4, "0")}
                  </span>
                )}
                {categories.map((cat) => (
                  <span
                    key={cat}
                    className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${CATEGORY_STYLES[cat]}`}
                  >
                    {t.categoryNames[cat]}
                  </span>
                ))}
              </div>
              <h3 className="truncate text-base font-bold text-white leading-tight mt-0.5">
                {entry.name}
              </h3>
            </div>
            <span
              className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${rarityClass}`}
            >
              {t.rarityLabel(entry.rarity)}
            </span>
          </div>

          {/* Types */}
          {entry.types.length > 0 && (
            <div className="relative z-10 mt-2 flex w-fit flex-wrap gap-1.5">
              {entry.types.map((type) => (
                <TypeBadge
                  key={type}
                  type={type}
                  label={t.typeNames[type]}
                  onClick={onTypeClick}
                  title={`${t.filterType}: ${t.typeNames[type]}`}
                />
              ))}
            </div>
          )}

          {/* Quick Stat Summary: BST + Role */}
          {bst !== null && statRole && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center rounded-md border border-slate-700/80 bg-slate-950/80 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-200">
                {t.bstLabel} {bst}
              </span>
              <span
                className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${ROLE_STYLES[statRole]}`}
              >
                {t.statRoles[statRole]}
              </span>
            </div>
          )}

          {/* Special forms: links to the Special Forms page */}
          {specialForms && entry.dexId && (
            <button
              type="button"
              onClick={() => onOpenForms(entry.dexId!)}
              title={t.formsViewDetail}
              aria-label={`${t.formsViewDetail}: ${entry.name}`}
              className="relative z-10 mt-1.5 inline-flex flex-wrap items-center gap-1 rounded-md text-left hover:brightness-125 cursor-pointer"
            >
              <SpecialFormBadges entry={specialForms} />
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            </button>
          )}
        </div>
      </div>

      {/* Biomes */}
      <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-2">
        <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <MapPin className="h-3.5 w-3.5 text-emerald-400" />
          <span>{t.labelBiome}</span>
        </div>
        {entry.biomes.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {entry.biomes.map((biome) => (
              <span
                key={biome}
                className="rounded-md border border-slate-700/70 bg-slate-800/70 px-2 py-0.5 text-xs text-slate-200"
              >
                {biome}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-xs italic text-slate-400">
            {t.noNaturalSpawn}
          </span>
        )}
      </div>

      {/* Conditions & Special Forms */}
      {((entry.conditions && entry.conditions.length > 0) ||
        entry.condition ||
        entry.forms) && (
        <div className="flex flex-col gap-1.5 pt-0.5 text-xs">
          {((entry.conditions && entry.conditions.length > 0) ||
            entry.condition) && (
            <div className="flex items-start gap-2 text-slate-300">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400" />
              <div className="flex flex-col gap-1">
                {entry.conditions && entry.conditions.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {entry.conditions.map((cond) => (
                      <span
                        key={cond}
                        className="rounded-md border border-violet-500/35 bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-violet-200"
                      >
                        {t.conditionLabel(cond)}
                      </span>
                    ))}
                  </div>
                )}
                {entry.condition &&
                  (() => {
                    const normText = (s: string) =>
                      s.toLowerCase().replace(/[^a-z0-9]/g, "");
                    const condTokens = (entry.conditions || []).map(normText);
                    const rawNorm = normText(entry.condition);
                    const isDuplicate =
                      condTokens.length > 0 &&
                      (condTokens.join("") === rawNorm ||
                        condTokens.includes(rawNorm) ||
                        entry.condition
                          .split(/[,/]+/)
                          .map((p) => normText(p))
                          .filter(Boolean)
                          .every((p) => condTokens.includes(p)));
                    if (isDuplicate) return null;
                    return (
                      <span className="text-[11px] text-slate-400">
                        {entry.condition}
                      </span>
                    );
                  })()}
              </div>
            </div>
          )}
          {entry.forms && (
            <div className="flex items-start gap-2 text-amber-200/90">
              {entry.forms.includes(":") ? (
                <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
              ) : (
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
              )}
              <div>
                <span className="font-semibold text-amber-400/90">
                  {t.labelForm}:{" "}
                </span>
                <span>{entry.forms}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Evolution Chain Trigger */}
      <div className="mt-auto border-t border-slate-800/70 pt-2.5 flex items-center justify-between gap-2">
        {entry.dexId ? (
          <button
            type="button"
            onClick={() => onOpenDetail(entry.dexId!)}
            aria-label={`${t.detailOpen}: ${entry.name}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 py-1 text-[11px] font-semibold text-violet-200 cursor-pointer after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-violet-400"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>{t.detailOpen}</span>
          </button>
        ) : (
          <span />
        )}
        {canEvolve && evolutionChain ? (
          <button
            type="button"
            onClick={() => onOpenEvolution(evolutionChain, entry.name)}
            className="relative z-10 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 transition-colors hover:border-emerald-500/50 hover:bg-emerald-500/15 hover:text-emerald-200 cursor-pointer"
          >
            <GitBranch className="h-3.5 w-3.5" />
            <span>{t.viewEvolution}</span>
          </button>
        ) : (
          <span className="text-[11px] text-slate-500">{t.noEvolution}</span>
        )}
      </div>
    </article>
  );
};
