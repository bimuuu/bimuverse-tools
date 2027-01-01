import React, { useEffect } from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import type { PageTab } from '../types';
import { Logo } from '../components/Logo';
import { getAddress, guessPage } from '../utils/address';
import { getMenuPage } from '../utils/menu';
import { getPageLabels } from '../utils/pages';
import type { Texts } from '../utils/texts';

const ROW = 'flex min-h-16 w-full items-center gap-3 rounded-2xl border p-3 text-left text-base font-bold leading-tight';

/** For an address that the site does not have. Plain links, as the site itself is not running here. */
export const NotFoundPage: React.FC<Texts> = ({ lang, t }) => {
  const n = t.notFound;
  const guess = guessPage(window.location.pathname);
  useEffect(() => {
    document.title = `${n.title} · ${t.appTitle}`;
    document.documentElement.lang = lang;
  }, [lang, n, t]);

  const link = (tab: PageTab, label: string, className: string, params?: URLSearchParams) => {
    const { icon: Icon, activeClass } = getMenuPage(tab);
    return (
      <a href={getAddress(tab, lang, params)} className={`${ROW} ${className}`}>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-950 ${activeClass}`}>
          <Icon aria-hidden className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">{label}</span>
        <ArrowRight aria-hidden className="h-5 w-5 shrink-0" />
      </a>
    );
  };
  const plain = 'border-slate-700 bg-slate-900 text-white hover:border-slate-400 hover:bg-slate-800';
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-10">
      <div className="flex items-center gap-2.5">
        <Logo />
        <span className="text-base font-extrabold text-white">{t.appTitle}</span>
      </div>
      <Compass aria-hidden className="mt-8 h-14 w-14 text-amber-300" />
      <h1 className="mt-4 text-3xl font-extrabold leading-tight text-white">{n.title}</h1>
      <p className="mt-2 text-base leading-relaxed text-slate-300">{n.hint}</p>
      {guess && (
        <>
          <p className="mt-6 text-sm font-bold text-amber-200">{n.guess}</p>
          <div className="mt-2">{link(guess, getPageLabels(t)[guess], 'border-amber-300 bg-amber-300/10 text-white hover:bg-amber-300/20', new URLSearchParams(window.location.search))}</div>
        </>
      )}
      <div className="mt-6 flex flex-col gap-2">
        {guess !== 'spawns' && link('spawns', n.home, plain)}
        {guess !== 'help' && link('help', n.help, plain)}
      </div>
    </main>
  );
};
