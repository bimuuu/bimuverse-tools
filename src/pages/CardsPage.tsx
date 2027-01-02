import React, { useEffect, useMemo, useRef } from 'react';
import { BookOpen, Puzzle, Search } from 'lucide-react';
import type { Language } from '../types';
import type { Translations } from '../i18n/translations';
import { CARD_GUIDES, CARD_ITEMS, CARD_SOURCES } from '../utils/cards';
import { useFilter } from '../utils/pageFilters';
import { useItems } from '../utils/pokemonDetails';
import { Choice } from '../components/Choices';
import { CardGuide } from '../components/cards/CardGuide';
import { PackContents } from '../components/cards/PackContents';
import { SourceCard } from '../components/cards/SourceCard';
import type { WayTexts } from '../components/items/WayDetails';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { PageNotes } from '../components/PageNotes';

const VIEWS = ['use'] as const;

/** The Cobblemon Cards add-on: the chance of cards and packs, and what to do with them. */
export const CardsPage: React.FC<{ lang: Language; t: Translations }> = ({ lang, t }) => {
  const c = t.cards;
  const [view, setView] = useFilter('cards', 'view', VIEWS);
  const { data, failed, retry } = useItems(view === 'use');
  const texts = useMemo<WayTexts | null>(
    () => data && { data: { ...data, items: { ...CARD_ITEMS, ...data.items } }, pokemonOf: () => undefined, lang, t },
    [data, lang, t],
  );

  const toMake = useRef(false);
  useEffect(() => {
    if (!toMake.current || !texts) return;
    document.getElementById('card-make')?.scrollIntoView({ block: 'start' });
    toMake.current = false;
  }, [view, texts]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={c.title} subtitle={c.subtitle} className="mb-4" />
      <p className="mb-4 flex items-center gap-3 rounded-xl bg-amber-300 px-4 py-3 text-sm font-semibold leading-snug text-slate-950">
        <Puzzle aria-hidden className="h-6 w-6 shrink-0" />
        <span>
          <strong className="block text-base font-extrabold">{c.addon}</strong>
          {c.addonText}
        </span>
      </p>
      <div role="group" aria-label={c.show} className="grid grid-cols-2 gap-2 sm:max-w-lg">
        {(['', ...VIEWS] as const).map((id) => {
          const Icon = id ? BookOpen : Search;
          return (
            <Choice key={id} active={view === id} accent="violet" onClick={() => setView(id)} className="flex min-h-14 items-center justify-center gap-2.5 px-2 text-base">
              <Icon aria-hidden className="h-5 w-5 shrink-0" />
              {c.views[id || 'find']}
            </Choice>
          );
        })}
      </div>

      {!view ? (
        <>
          <ul className="my-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {CARD_SOURCES.map((source, index) => (
              <SourceCard key={source} source={source} className={index === 0 ? 'sm:col-span-2' : index < 3 ? 'lg:col-span-2' : 'lg:col-span-3'} t={t} />
            ))}
          </ul>
          <PackContents
            onOpenMake={() => {
              toMake.current = true;
              setView('use');
            }}
            t={t}
          />
        </>
      ) : failed ? (
        <LoadError onRetry={retry} className="mt-4" t={t} />
      ) : !texts ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-2 md:[&>:last-child]:col-span-2">
          {CARD_GUIDES.map((guide) => (
            <CardGuide key={guide} guide={guide} texts={texts} />
          ))}
        </ul>
      )}
      <PageNotes notes={c.notes[view || 'find']} className="mt-6" t={t} />
    </section>
  );
};
