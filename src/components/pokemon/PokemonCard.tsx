import React, { useRef } from "react";
import { BarChart3, type LucideIcon } from "lucide-react";
import type { PokemonType, SpawnEntry } from "../../types";
import type { Translations } from "../../i18n/translations";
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

/** How long the mouse must rest on a card before its details load. */
const PREFETCH_DELAY_MS = 120;

interface PokemonCardProps {
  entry: SpawnEntry;
  onTypeClick: (type: PokemonType) => void;
  onOpenDetail: (dexId: number) => void;
  /** Top-right corner, e.g. rarity. */
  corner?: React.ReactNode;
  /** Extra line under the stat summary. */
  children?: React.ReactNode;
  /** What the page is about: spawns, special forms… */
  body: React.ReactNode;
  /** Name of the details button when it does not open the stats. */
  openLabel?: string;
  openIcon?: LucideIcon;
  /** Bottom-right action, next to the details button. */
  action: React.ReactNode;
  t: Translations;
}

/** The Pokémon card shared by the spawn and special forms pages. */
export const PokemonCard: React.FC<PokemonCardProps> = ({
  entry,
  onTypeClick,
  onOpenDetail,
  corner,
  children,
  t,
  body,
  openLabel = t.detailOpen,
  openIcon: OpenIcon = BarChart3,
  action,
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

  const bst = entry.baseStats ? getBaseStatTotal(entry.baseStats) : null;
  const statRole = entry.baseStats ? getStatRole(entry.baseStats) : null;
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
                  <span className="text-[12px] font-semibold text-slate-500">
                    #{String(entry.dexId).padStart(4, "0")}
                  </span>
                )}
                {categories.map((cat) => (
                  <span
                    key={cat}
                    className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[12px] font-semibold leading-none ${CATEGORY_STYLES[cat]}`}
                  >
                    {t.categoryNames[cat]}
                  </span>
                ))}
              </div>
              <h3 className="truncate text-base font-bold text-white leading-tight mt-0.5">
                {entry.name}
              </h3>
            </div>
            {corner}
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
              <span className="inline-flex items-center rounded-md border border-slate-700/80 bg-slate-950/80 px-1.5 py-0.5 text-[12px] font-bold tabular-nums text-slate-200">
                {t.bstLabel} {bst}
              </span>
              <span
                className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[12px] font-semibold ${ROLE_STYLES[statRole]}`}
              >
                {t.statRoles[statRole]}
              </span>
            </div>
          )}

          {children}
        </div>
      </div>

      {body}

      <div className="mt-auto border-t border-slate-800/70 pt-2.5 flex items-center justify-between gap-2">
        {entry.dexId ? (
          <button
            type="button"
            onClick={() => onOpenDetail(entry.dexId!)}
            aria-label={`${openLabel}: ${entry.name}`}
            className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 py-1 text-[12px] font-semibold text-violet-200 cursor-pointer after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-violet-400"
          >
            <OpenIcon className="h-3.5 w-3.5" />
            <span>{openLabel}</span>
          </button>
        ) : (
          <span />
        )}
        {action}
      </div>
    </article>
  );
};
