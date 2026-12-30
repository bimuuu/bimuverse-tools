import React from "react";
import { Compass, Package, Sparkles, Swords, Utensils, Wand2, Grid3X3, type LucideIcon } from "lucide-react";
import type { Language, PageTab } from "../types";
import type { Translations } from "../i18n/translations";

interface HeaderProps {
  activeTab: PageTab;
  onTabChange: (tab: PageTab) => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
  t: Translations;
}

const TABS: { id: PageTab; icon: LucideIcon; activeClass: string }[] = [
  { id: "spawns", icon: Compass, activeClass: "bg-emerald-500" },
  { id: "forms", icon: Sparkles, activeClass: "bg-violet-400" },
  { id: "builds", icon: Wand2, activeClass: "bg-teal-400" },
  { id: "drops", icon: Package, activeClass: "bg-lime-400" },
  { id: "food", icon: Utensils, activeClass: "bg-pink-400" },
  { id: "trainers", icon: Swords, activeClass: "bg-amber-500" },
  { id: "type-chart", icon: Grid3X3, activeClass: "bg-sky-500" },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  lang,
  onLangChange,
  t,
}) => {
  const labels: Record<PageTab, string> = {
    spawns: t.navSpawns,
    forms: t.navForms,
    builds: t.navBuilds,
    drops: t.navDrops,
    food: t.navFood,
    trainers: t.navTrainers,
    "type-chart": t.navTypeChart,
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-4 xl:grid-cols-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange("spawns")}
          className="flex items-center gap-2.5 text-left cursor-pointer group lg:justify-self-start"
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
            <span className="block text-base font-extrabold tracking-tight text-white">
              {t.appTitle}
            </span>
          </div>
        </button>

        {/* Primary page nav: a full-width row of 7 on small screens, centred on
            desktop; from xl it spans the middle column of the card grid, too narrow
            there for icons */}
        <nav className="order-last grid w-full grid-cols-7 gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1 lg:order-none lg:flex lg:w-auto lg:items-center xl:w-full">
          {TABS.map(({ id, icon: Icon, activeClass }) => (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              aria-current={activeTab === id ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1.5 text-center text-[11px] font-semibold leading-tight transition-all cursor-pointer md:flex-row md:gap-1 md:text-[13px] lg:flex-auto lg:whitespace-nowrap lg:px-2 xl:min-h-8 xl:px-1 ${
                activeTab === id
                  ? `${activeClass} text-slate-950 shadow-sm`
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0 xl:hidden" />
              <span>{labels[id]}</span>
            </button>
          ))}
        </nav>

        {/* TH | EN Toggle */}
        <div
          className="flex items-center rounded-xl border border-slate-800 bg-slate-900/90 p-1 lg:justify-self-end"
          role="group"
          aria-label="Language switcher"
        >
          <button
            type="button"
            onClick={() => onLangChange("th")}
            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
              lang === "th"
                ? "bg-slate-700 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            TH
          </button>
          <button
            type="button"
            onClick={() => onLangChange("en")}
            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
              lang === "en"
                ? "bg-slate-700 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            EN
          </button>
        </div>
      </div>
    </header>
  );
};
