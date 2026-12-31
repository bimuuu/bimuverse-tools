import React, { useContext, useMemo } from 'react';
import { Fish, MapPin, Worm } from 'lucide-react';
import type { FishingSelection, FishingView, Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { useFishing, useSpawnFood } from '../utils/pokemonDetails';
import { OpenItemContext } from '../utils/openItem';
import { PageNotes } from '../components/PageNotes';
import { BaitView } from '../components/fishing/BaitView';
import { PlaceView } from '../components/fishing/PlaceView';
import { PokemonView } from '../components/fishing/PokemonView';
import { ItemIcon } from '../components/items/ItemIcon';

interface FishingPageProps {
  spawns: SpawnEntry[];
  selection: FishingSelection;
  onChange: (selection: FishingSelection) => void;
  onOpenSpawn: (name: string) => void;
  lang: Language;
  t: Translations;
}

const VIEWS: [FishingView, typeof Fish][] = [
  ['place', MapPin],
  ['pokemon', Fish],
  ['bait', Worm],
];

export const FishingPage: React.FC<FishingPageProps> = ({ spawns, selection, onChange, onOpenSpawn, lang, t }) => {
  const x = t.fishing;
  const fishing = useFishing();
  const food = useSpawnFood();
  const openItem = useContext(OpenItemContext);
  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId!, s])), [spawns]);
  const view = selection.view ?? 'place';
  const data = fishing.data;
  const failed = fishing.failed || food.failed;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{x.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{x.subtitle}</p>
      </div>

      <div role="group" aria-label={x.title} className="mb-4 grid grid-cols-3 gap-2 sm:gap-4">
        {VIEWS.map(([id, Icon]) => {
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ ...selection, view: id === 'place' ? undefined : id })}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl border-2 px-2 py-2.5 text-center transition-colors cursor-pointer sm:flex-row sm:justify-start sm:gap-3 sm:px-4 sm:py-3.5 sm:text-left ${
                active ? 'border-sky-400 bg-sky-400 text-slate-950 shadow-lg shadow-sky-500/20' : 'border-slate-600 bg-slate-800/80 text-white hover:border-sky-400 hover:bg-slate-800'
              }`}
            >
              <Icon className={`h-6 w-6 shrink-0 sm:h-7 sm:w-7 ${active ? '' : 'text-sky-300'}`} />
              <span className="min-w-0">
                <span className="block text-[13px] font-extrabold leading-tight sm:text-lg">{x.views[id]}</span>
                <span className={`hidden text-sm lg:block ${active ? 'text-slate-900' : 'text-slate-300'}`}>{x.viewHints[id]}</span>
              </span>
            </button>
          );
        })}
      </div>

      {failed ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button
            type="button"
            onClick={() => [fishing, food].forEach((s) => s.failed && s.retry())}
            className="min-h-10 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer sm:min-h-0"
          >
            {t.retry}
          </button>
        </div>
      ) : !data || !food.data ? (
        <div role="status" aria-label={t.detailsLoading} className="h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <>
          {view === 'place' ? (
            <PlaceView data={data} spawns={food.data} byDex={byDex} selection={selection} onChange={onChange} lang={lang} t={t} />
          ) : view === 'pokemon' ? (
            <PokemonView data={data} spawns={food.data} byDex={byDex} selection={selection} onChange={onChange} onOpenSpawn={onOpenSpawn} lang={lang} t={t} />
          ) : (
            <BaitView data={data} spawns={food.data} selection={selection} onChange={onChange} lang={lang} t={t} />
          )}

          <section aria-labelledby="fishing-start" className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="fishing-start" className="text-base font-bold text-white">
                {x.startTitle}
              </h2>
              <button type="button" onClick={() => openItem(data.rod.id)} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/60 px-3 text-sm font-semibold text-amber-200 hover:border-amber-300/60 cursor-pointer">
                <ItemIcon id={data.rod.id} className="h-6 w-6" />
                {x.getRod}
              </button>
            </div>
            <ol className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {x.steps((data.rod.price ?? 0).toLocaleString('en-US')).map(([title, text], i) => (
                <li key={title} className="flex gap-3 rounded-xl border border-slate-700/70 bg-slate-950/50 p-3">
                  <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-400 text-sm font-extrabold text-slate-950">
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <strong className="block text-sm text-white">{title}</strong>
                    <span className="mt-0.5 block text-sm leading-relaxed text-slate-300">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
          <PageNotes notes={x.notes(Math.round((1 - data.pokemon) * 100))} className="mt-4" t={t} />
        </>
      )}
    </section>
  );
};
