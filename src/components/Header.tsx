import React from 'react';
import { Compass, Swords, Grid3X3 } from 'lucide-react';
import type { Language, PageTab } from '../types';
import type { Translations } from '../i18n/translations';

interface HeaderProps {
  activeTab: PageTab;
  onTabChange: (tab: PageTab) => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
  t: Translations;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  lang,
  onLangChange,
  t,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange('spawns')}
          className="flex items-center gap-2.5 text-left cursor-pointer group"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-950/60 transition-transform group-hover:scale-105">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h6m6 0h6" />
              <circle cx="12" cy="12" r="2.5" fill="currentColor" />
            </svg>
          </div>
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-white">
              {t.appTitle}
            </span>
            <span className="hidden text-[11px] font-medium text-emerald-400/90 sm:block">
              V1 MVP
            </span>
          </div>
        </button>

        {/* Primary 3-Page Nav */}
        <nav className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1">
          <button
            type="button"
            onClick={() => onTabChange('spawns')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'spawns'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Compass className="h-4 w-4" />
            <span>{t.navSpawns}</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('trainers')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'trainers'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Swords className="h-4 w-4" />
            <span>{t.navTrainers}</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('type-chart')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'type-chart'
                ? 'bg-sky-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Grid3X3 className="h-4 w-4" />
            <span>{t.navTypeChart}</span>
          </button>
        </nav>

        {/* TH | EN Toggle */}
        <div
          className="flex items-center rounded-xl border border-slate-800 bg-slate-900/90 p-1"
          role="group"
          aria-label="Language switcher"
        >
          <button
            type="button"
            onClick={() => onLangChange('th')}
            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
              lang === 'th'
                ? 'bg-slate-700 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            TH
          </button>
          <button
            type="button"
            onClick={() => onLangChange('en')}
            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
              lang === 'en'
                ? 'bg-slate-700 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            EN
          </button>
        </div>
      </div>
    </header>
  );
};
