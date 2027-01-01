import React from 'react';
import { ArrowRight, Rocket } from 'lucide-react';
import type { PageTab } from '../../types';
import type { Translations } from '../../i18n/translations';
import { GUIDE_FIRST, GUIDE_LATER } from '../../utils/guide';
import { getMenuPage } from '../../utils/menu';
import { PageNotes } from '../PageNotes';
import { PageIcon } from '../search/SearchEntryLabel';

/** What someone new should read, in order, each with the one thing to know and the page that tells the rest. */
export const ReadingGuide: React.FC<{ onOpenPage: (tab: PageTab) => void; t: Translations }> = ({ onOpenPage, t }) => {
  const x = t.guide;
  return (
    <div className="mt-5 flex flex-col gap-7">
      <button type="button" onClick={() => onOpenPage('start')} className="flex w-full items-center gap-4 rounded-2xl bg-lime-300 p-4 text-left text-slate-950 shadow-lg hover:bg-lime-200 cursor-pointer">
        <Rocket aria-hidden className="h-9 w-9 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-extrabold leading-tight">{x.start[0]}</span>
          <span className="mt-0.5 block text-sm font-medium">{x.start[1]}</span>
        </span>
        <ArrowRight aria-hidden className="h-6 w-6 shrink-0" />
      </button>

      <section>
        <h2 className="text-xl font-extrabold text-white">{x.firstTitle}</h2>
        <p className="mb-3 mt-0.5 text-sm text-slate-300">{x.firstHint}</p>
        <ol className="grid gap-3 md:auto-rows-fr md:grid-cols-2">
          {GUIDE_FIRST.map((tab, index) => {
            const { icon: Icon, activeClass } = getMenuPage(tab);
            const [title, text] = x.first[tab];
            return (
              <li key={tab}>
                <button type="button" onClick={() => onOpenPage(tab)} className="flex h-full w-full items-center gap-3.5 rounded-2xl border border-slate-700 bg-slate-900 p-4 text-left shadow-lg hover:border-yellow-300 cursor-pointer">
                  <span className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-slate-950 ${activeClass}`}>
                    <Icon aria-hidden className="h-8 w-8" />
                    <span className="absolute -left-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm font-extrabold">{index + 1}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-extrabold leading-tight text-white">{title}</span>
                    <span className="mt-1 block text-sm leading-snug text-slate-200">{text}</span>
                  </span>
                  <ArrowRight aria-hidden className="h-5 w-5 shrink-0 text-slate-400" />
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <section>
        <h2 className="text-xl font-extrabold text-white">{x.laterTitle}</h2>
        <p className="mb-3 mt-0.5 text-sm text-slate-300">{x.laterHint}</p>
        <ul className="grid auto-rows-fr gap-2 sm:grid-cols-2">
          {GUIDE_LATER.map((tab) => (
            <li key={tab}>
              <button type="button" onClick={() => onOpenPage(tab)} className="flex h-full min-h-13 w-full items-center gap-3 rounded-xl bg-slate-800/80 px-3 py-2 text-left text-sm font-semibold text-white hover:bg-slate-700 cursor-pointer">
                <PageIcon tab={tab} />
                <span className="min-w-0 flex-1">{x.later[tab]}</span>
                <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-slate-400" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <PageNotes title={x.wordsTitle} notes={x.words} t={t} />
    </div>
  );
};
