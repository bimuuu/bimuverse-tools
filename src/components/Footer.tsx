import React from 'react';
import { CircleHelp, Database, MessageSquare, UserRound, type LucideIcon } from 'lucide-react';
import type { PageTab } from '../types';
import type { Translations } from '../i18n/translations';
import { preloadPage } from '../pages/lazyPages';
import { FEEDBACK_URL, MODPACK } from '../utils/sources';
import { Logo } from './Logo';

const LINK = 'inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-sm font-bold leading-tight text-white hover:border-slate-400 hover:bg-slate-800 cursor-pointer';

/** What the site is, where else to go, and which modpack it follows. The menus stay in sight, so their pages are not repeated here. */
export const Footer: React.FC<{ onOpenPage: (tab: PageTab) => void; t: Translations }> = ({ onOpenPage, t }) => {
  const pages: [PageTab, LucideIcon, string, string][] = [
    ['plans', UserRound, 'text-violet-300', t.navPlans],
    ['help', CircleHelp, 'text-yellow-300', t.navHelp],
    ['about', Database, 'text-sky-300', t.aboutLabel],
  ];
  return (
    // The space below is for the round buttons that float over the corners.
    <footer className="border-t border-slate-800 bg-slate-950 pb-20 sm:pb-22">
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <Logo className="h-11 w-11" />
            <div className="min-w-0">
              <p className="text-lg font-extrabold leading-tight text-white">{t.appTitle}</p>
              <p className="mt-0.5 text-sm leading-snug text-slate-300">{t.footer.tagline}</p>
            </div>
          </div>
          <nav aria-label={t.footer.links} className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {pages.map(([tab, Icon, color, label]) => (
              <button key={tab} type="button" onPointerEnter={() => preloadPage(tab)} onFocus={() => preloadPage(tab)} onClick={() => onOpenPage(tab)} className={LINK}>
                <Icon aria-hidden className={`h-5 w-5 shrink-0 ${color}`} />
                {label}
              </button>
            ))}
            <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
              <MessageSquare aria-hidden className="h-5 w-5 shrink-0 text-emerald-300" />
              {t.feedbackShort}
            </a>
          </nav>
        </div>
        <div className="mt-6 flex flex-col gap-1 border-t border-slate-800 pt-4 text-sm leading-relaxed text-slate-300 lg:flex-row lg:justify-between lg:gap-6">
          <p className="font-semibold">{t.about.basedOn(MODPACK.version, MODPACK.minecraft)}</p>
          <p>{t.about.fanMade}</p>
        </div>
      </div>
    </footer>
  );
};
