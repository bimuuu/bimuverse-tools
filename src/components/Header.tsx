import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, CircleHelp, MessageSquare, Search, UserRound } from "lucide-react";
import type { Language, NavGroup, PageTab } from "../types";
import type { Translations } from "../i18n/translations";
import { preloadPage } from "../pages/lazyPages";
import { MENU } from "../utils/menu";
import { getPageLabels } from "../utils/pages";
import { FEEDBACK_URL } from "../utils/sources";
import { loadTexts } from "../utils/texts";

interface HeaderProps {
  activeTab: PageTab;
  onTabChange: (tab: PageTab) => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
  onSearch: () => void;
  /** Starts loading the search before the click. */
  onSearchSoon: () => void;
  t: Translations;
}

/** Columns of a menu and how many each page takes, so that every row is full. */
const menuGrid = (count: number) => (count === 4 ? "grid-cols-2" : count === 8 ? "grid-cols-4" : count === 7 ? "grid-cols-12" : "grid-cols-6");
const menuCell = (count: number, i: number) =>
  count === 4 || count === 8 ? "" : count === 7 ? (i < 4 ? "col-span-3" : "col-span-4") : count % 3 === 2 && i > count - 3 ? "col-span-3" : "col-span-2";

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  lang,
  onLangChange,
  onSearch,
  onSearchSoon,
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
        {/* Brand and search */}
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none lg:gap-3">
        <button
          type="button"
          aria-label={t.appTitle}
          onClick={() => {
            setOpen(null);
            onTabChange("spawns");
          }}
          className="flex items-center gap-2 text-left cursor-pointer group shrink-0"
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
          <div className="hidden leading-tight sm:block">
            <span className="block text-base font-extrabold leading-tight tracking-tight text-white">
              {t.appTitle}
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(null);
            onSearch();
          }}
          onPointerEnter={onSearchSoon}
          onFocus={onSearchSoon}
          title={t.search.title}
          aria-label={t.search.title}
          className="flex h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-500 bg-slate-800 px-2.5 text-[13px] font-semibold text-white transition-colors sm:justify-start hover:border-emerald-400 hover:bg-slate-700 cursor-pointer sm:w-32 sm:flex-none lg:w-auto lg:max-w-56 lg:flex-1"
        >
          <Search className="h-4 w-4 shrink-0 text-emerald-300" />
          <span className="truncate max-[439px]:hidden">{t.search.button}</span>
        </button>
        </div>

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
          {MENU.map(({ id, pages }) => {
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
                      <span className="block text-xs font-medium leading-none opacity-80">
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

        {/* The player's own page, feedback, help and language */}
        <div className="flex items-center gap-1.5 lg:justify-self-end">
          <button
            type="button"
            onPointerEnter={() => preloadPage("plans")}
            onFocus={() => preloadPage("plans")}
            onClick={() => {
              setOpen(null);
              onTabChange("plans");
            }}
            title={t.navPlans}
            aria-label={t.navPlans}
            aria-current={activeTab === "plans" ? "page" : undefined}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-2.5 text-[13px] font-bold transition-colors cursor-pointer ${
              activeTab === "plans"
                ? "border-white bg-white text-slate-950"
                : "border-violet-300 bg-violet-300 text-slate-950 hover:bg-violet-200"
            }`}
          >
            <UserRound className="h-4 w-4 shrink-0" />
            <span className="max-[359px]:hidden">{t.navPlans}</span>
          </button>
          <a
            href={FEEDBACK_URL}
            target="_blank"
            rel="noopener noreferrer"
            title={t.feedbackLabel}
            aria-label={t.feedbackLabel}
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/50 bg-emerald-500/15 md:inline-flex text-emerald-100 transition-colors hover:bg-emerald-500/25"
          >
            <MessageSquare className="h-4 w-4 shrink-0" />
          </a>
          <button
            type="button"
            onClick={() => {
              setOpen(null);
              onTabChange("help");
            }}
            title={t.navHelp}
            aria-label={t.navHelp}
            aria-current={activeTab === "help" ? "page" : undefined}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer xl:w-auto xl:px-2.5 ${
              activeTab === "help"
                ? "border-yellow-300 bg-yellow-300 text-slate-950"
                : "border-yellow-300/50 bg-yellow-300/10 text-yellow-200 hover:bg-yellow-300/20"
            }`}
          >
            <CircleHelp className="h-4.5 w-4.5 shrink-0" />
            <span className="hidden xl:inline">{t.navHelp}</span>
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
                onPointerEnter={() => void loadTexts(code).catch(() => undefined)}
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
