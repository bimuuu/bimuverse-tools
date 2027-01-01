import React, { useRef } from "react";
import { BarChart3, type LucideIcon } from "lucide-react";
import type { PokemonType, SpawnEntry } from "../../types";
import type { Translations } from "../../i18n/translations";
import {
  getBaseStatTotal,
  getStatRole,
  type StatRoleKey,
} from "../../utils/statSummary";
import { getPokemonCategories } from "../../utils/pokemonCategories";
import { prefetchPokemonDetails } from "../../utils/pokemonDetails";
import { BigSprite } from "../BigSprite";
import { TYPE_LOOKS } from "../cardLooks";
import { CategoryPill } from "../category/CategoryPill";
import { getCategoryCard } from "../category/categoryLooks";
import { StarButton } from "../StarButton";
import { TypeBadge } from "../TypeBadge";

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
  /** Leaves out the stat summary, where stats are not what the page is about. */
  withoutStats?: boolean;
  /** Next to the stat summary. */
  children?: React.ReactNode;
  /** What the page is about: spawns, special forms… */
  body: React.ReactNode;
  /** Name of the details button when it does not open the stats. */
  openLabel?: string;
  openIcon?: LucideIcon;
  /** Bottom-right action, next to the details button. */
  action: React.ReactNode;
  /** Shortcuts to other pages, below everything else. */
  shortcuts?: React.ReactNode;
  t: Translations;
}

/** The Pokémon card shared by the spawn, special forms, legendary and raid pages. */
export const PokemonCard: React.FC<PokemonCardProps> = ({
  entry,
  onTypeClick,
  onOpenDetail,
  corner,
  withoutStats,
  children,
  t,
  body,
  openLabel = t.detailOpen,
  openIcon: OpenIcon = BarChart3,
  action,
  shortcuts,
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
  const look = TYPE_LOOKS[entry.types[0] ?? "normal"];
  const categories = getPokemonCategories(entry.name, entry.dexId);
  const special = getCategoryCard(categories);
  const Mark = special?.icon ?? look.icon;

  const card = (
    // The details button stretches over the card; other controls sit above it (z-10).
    <article
      onPointerEnter={schedulePrefetch}
      onPointerLeave={cancelPrefetch}
      className={`relative flex min-w-0 flex-col overflow-hidden bg-slate-900 ${special ? "flex-1 rounded-[14px]" : `rounded-2xl border-2 shadow-lg card-lift ${look.frame}`}`}
    >
      {/* The band has the colour of the first type, or of a rare kind, with a shine passing over it on hover. */}
      <div className={`relative flex items-center gap-3 overflow-hidden bg-gradient-to-r p-3 ${special ? special.card.band : look.band}`}>
        {special && (
          <span aria-hidden className="absolute inset-y-0 left-0 w-1/3 -translate-x-[150%] -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent motion-safe:group-hover/card:translate-x-[450%] motion-safe:group-hover/card:transition-transform motion-safe:group-hover/card:duration-700" />
        )}
        <Mark aria-hidden className={`absolute -bottom-6 -right-4 h-28 w-28 ${special ? `opacity-20 transition-opacity duration-300 group-hover/card:opacity-45 ${special.card.mark}` : `opacity-15 ${look.mark}`}`} />
        <div className={`card-picture relative shrink-0 rounded-xl p-1.5 ${special ? special.card.ring : "bg-slate-950/50"}`}>
          <BigSprite src={entry.sprite} className="h-20 w-20" />
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="flex min-h-6 flex-wrap items-center gap-1.5">
            {entry.dexId && <span className="text-xs font-bold text-slate-100">#{String(entry.dexId).padStart(4, "0")}</span>}
            {categories.map((cat) => (
              <CategoryPill key={cat} category={cat} t={t} />
            ))}
            {corner && <span className="ml-auto inline-flex">{corner}</span>}
          </div>
          <h3 className="mt-1 break-words text-lg font-extrabold leading-tight text-white">{entry.name}</h3>
          {entry.types.length > 0 && (
            <div className="relative z-10 mr-9 mt-1.5 flex w-fit flex-wrap gap-1.5">
              {entry.types.map((type) => (
                <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                  <TypeBadge type={type} label={t.typeNames[type]} onClick={onTypeClick} title={`${t.filterType}: ${t.typeNames[type]}`} />
                </span>
              ))}
            </div>
          )}
        </div>
        {entry.dexId && <StarButton small star={entry.dexId} name={entry.name} className="bottom-2.5 right-2.5" t={t} />}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-3">
        {!withoutStats && <div className="flex flex-wrap items-center gap-1.5">
          {bst !== null && statRole && (
            <>
              <span className="inline-flex items-center rounded-md border border-slate-700/80 bg-slate-950/80 px-1.5 py-0.5 text-[12px] font-bold tabular-nums text-slate-200">
                {t.bstLabel} {bst}
              </span>
              <span className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[12px] font-semibold ${ROLE_STYLES[statRole]}`}>
                {t.statRoles[statRole]}
              </span>
            </>
          )}
          {children}
        </div>}

        {body}

        <div className="mt-auto border-t border-slate-800/70 pt-2.5 flex items-center justify-between gap-2">
          {entry.dexId ? (
            <button
              type="button"
              onClick={() => onOpenDetail(entry.dexId!)}
              aria-label={`${openLabel}: ${entry.name}`}
              className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 py-1 text-[12px] font-semibold text-violet-200 cursor-pointer after:absolute after:inset-0 after:rounded-[14px] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-violet-400"
            >
              <OpenIcon className="h-3.5 w-3.5" />
              <span>{openLabel}</span>
            </button>
          ) : (
            <span />
          )}
          {action}
        </div>
        {shortcuts}
      </div>
    </article>
  );
  // Rare kinds sit in a glowing gradient border.
  return special ? (
    <div className={`group/card flex min-w-0 rounded-2xl bg-gradient-to-br p-[2px] card-lift [--card-lift:4px] ${special.card.border} ${special.card.glow}`}>{card}</div>
  ) : (
    card
  );
};
