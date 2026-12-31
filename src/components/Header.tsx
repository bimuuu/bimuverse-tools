import React, { useEffect, useRef, useState } from "react";
import {
  Cherry,
  ChevronDown,
  Coins,
  Compass,
  Crown,
  Dumbbell,
  Egg,
  Flag,
  Gem,
  GitBranch,
  Grid3X3,
  Info,
  MessageSquare,
  Package,
  PackageSearch,
  Sparkles,
  Star,
  Swords,
  Target,
  Utensils,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import type { Language, NavGroup, PageTab } from "../types";
import type { Translations } from "../i18n/translations";
import { preloadPage } from "../pages/lazyPages";
import { getPageLabels } from "../utils/pages";
import { FEEDBACK_URL } from "../utils/sources";

interface HeaderProps {
  activeTab: PageTab;
  onTabChange: (tab: PageTab) => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
  t: Translations;
}

interface Page {
  id: PageTab;
  icon: LucideIcon;
  activeClass: string;
}

/** Columns of a menu and how many each page takes, so that every row is full. */
const menuGrid = (count: number) => (count === 4 ? "grid-cols-2" : count === 7 ? "grid-cols-12" : "grid-cols-6");
const menuCell = (count: number, i: number) =>
  count === 4 ? "" : count === 7 ? (i < 4 ? "col-span-3" : "col-span-4") : count === 5 && i > 2 ? "col-span-3" : "col-span-2";

const GROUPS: { id: NavGroup; pages: Page[] }[] = [
  {
    id: "pokemon",
    pages: [
      { id: "spawns", icon: Compass, activeClass: "bg-emerald-500" },
      { id: "forms", icon: Sparkles, activeClass: "bg-violet-400" },
      { id: "catching", icon: Target, activeClass: "bg-red-400" },
      { id: "legendary", icon: Crown, activeClass: "bg-fuchsia-400" },
      { id: "shiny", icon: Star, activeClass: "bg-yellow-300" },
      { id: "breeding", icon: Egg, activeClass: "bg-orange-400" },
      { id: "evolution", icon: GitBranch, activeClass: "bg-cyan-400" },
    ],
  },
  {
    id: "battle",
    pages: [
      { id: "journey", icon: Flag, activeClass: "bg-indigo-400" },
      { id: "builds", icon: Wand2, activeClass: "bg-teal-400" },
      { id: "training", icon: Dumbbell, activeClass: "bg-purple-400" },
      { id: "trainers", icon: Swords, activeClass: "bg-amber-500" },
      { id: "raid", icon: Gem, activeClass: "bg-rose-400" },
      { id: "type-chart", icon: Grid3X3, activeClass: "bg-sky-500" },
    ],
  },
  {
    id: "items",
    pages: [
      { id: "drops", icon: Package, activeClass: "bg-lime-400" },
      { id: "food", icon: Utensils, activeClass: "bg-pink-400" },
      { id: "items", icon: PackageSearch, activeClass: "bg-amber-300" },
      { id: "berries", icon: Cherry, activeClass: "bg-blue-400" },
      { id: "money", icon: Coins, activeClass: "bg-emerald-400" },
    ],
  },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  lang,
  onLangChange,
  t,
}) => {
  const labels = getPageLabels(t);

  const [open, setOpen] = useState<NavGroup | null>(null);
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const closeOutside = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-2 gap-y-3 px-4 py-3 sm:px-6 lg:grid lg:grid-cols-3 lg:gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => {
            setOpen(null);
            onTabChange("spawns");
          }}
          className="flex items-center gap-2 text-left cursor-pointer group lg:justify-self-start"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-950/60 transition-transform group-hover:scale-105">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h6m6 0h6" />
              <circle cx="12" cy="12" r="2.5" fill="currentColor" />
            </svg>
          </div>
          <div className="leading-tight">
            <span className="block w-min text-sm font-extrabold leading-tight tracking-tight text-white sm:w-auto sm:text-base">
              {t.appTitle}
            </span>
          </div>
        </button>

        {/* Three menus: a full-width row on small screens; from lg they span the
            middle column of the card grid. The open menu is as wide as the row. */}
        <nav
          ref={navRef}
          onKeyDown={(e) => {
            if (e.key !== "Escape" || !open) return;
            navRef.current
              ?.querySelector<HTMLElement>('[aria-expanded="true"]')
              ?.focus();
            setOpen(null);
          }}
          onBlur={(e) => {
            // Tabbing past the last page closes the menu.
            if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
              setOpen(null);
          }}
          className="relative order-last grid w-full grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1 lg:order-none"
        >
          {GROUPS.map(({ id, pages }) => {
            const current = pages.find((p) => p.id === activeTab);
            const isOpen = open === id;
            const Icon = current?.icon;
            return (
              <React.Fragment key={id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : id)}
                  className={`flex h-10 items-center justify-center gap-1.5 rounded-lg px-1.5 text-[13px] lg:gap-1 lg:px-1 xl:gap-1.5 xl:px-1.5 font-semibold transition-colors cursor-pointer ${
                    current
                      ? `${current.activeClass} text-slate-950 shadow-sm`
                      : isOpen
                        ? "bg-slate-800 text-white"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  {Icon && <Icon className="hidden h-4 w-4 shrink-0 sm:block lg:hidden xl:block" />}
                  <span className="min-w-0 text-left leading-tight">
                    {current && (
                      <span className="block text-[10px] font-medium leading-none opacity-80">
                        {t.navGroups[id]}
                      </span>
                    )}
                    <span className="block truncate">
                      {current ? labels[current.id] : t.navGroups[id]}
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {isOpen && (
                  <div className={`absolute inset-x-0 top-full z-50 mt-1.5 grid ${menuGrid(pages.length)} gap-1 rounded-xl border border-slate-700 bg-slate-900 p-1 shadow-2xl shadow-black/60`}>
                    {pages.map(({ id: page, icon: PageIcon, activeClass }, i) => (
                      <button
                        key={page}
                        type="button"
                        aria-current={activeTab === page ? "page" : undefined}
                        onPointerEnter={() => preloadPage(page)}
                        onFocus={() => preloadPage(page)}
                        onClick={() => {
                          setOpen(null);
                          onTabChange(page);
                        }}
                        className={`${menuCell(pages.length, i)} flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-center text-[13px] font-semibold leading-tight cursor-pointer ${
                          activeTab === page
                            ? `${activeClass} text-slate-950`
                            : "text-slate-200 hover:bg-slate-800 hover:text-white"
                        }`}
                      >
                        <PageIcon className="h-4 w-4 shrink-0" />
                        {labels[page]}
                      </button>
                    ))}
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Feedback, data sources and language */}
        <div className="flex items-center gap-1.5 lg:justify-self-end">
          <a
            href={FEEDBACK_URL}
            target="_blank"
            rel="noopener noreferrer"
            title={t.feedbackLabel}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-2.5 text-xs font-semibold text-emerald-100 transition-colors hover:bg-emerald-500/25"
          >
            <MessageSquare className="hidden h-4 w-4 shrink-0 sm:block" />
            <span className="xl:hidden">{t.feedbackShort}</span>
            <span className="hidden xl:inline">{t.feedbackLabel}</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setOpen(null);
              onTabChange("about");
            }}
            title={t.aboutLabel}
            aria-label={t.aboutLabel}
            aria-current={activeTab === "about" ? "page" : undefined}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer xl:w-auto xl:px-2.5 ${
              activeTab === "about"
                ? "border-slate-200 bg-slate-200 text-slate-950"
                : "border-slate-800 bg-slate-900/90 text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Info className="h-4 w-4 shrink-0" />
            <span className="hidden xl:inline">{t.aboutLabel}</span>
          </button>
          <div
            className="flex items-center rounded-xl border border-slate-800 bg-slate-900/90 p-1"
            role="group"
            aria-label="Language switcher"
          >
            {(["th", "en"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onLangChange(code)}
                className={`rounded-lg px-2 py-1 text-xs font-bold uppercase sm:px-2.5 transition-all cursor-pointer ${
                  lang === code
                    ? "bg-slate-700 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};
