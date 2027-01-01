import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, Gem, MapPin, PawPrint } from 'lucide-react';
import type { EvolutionSelection, EvolutionTarget, Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { PageNotes } from '../components/PageNotes';
import { EvolutionItemBanner, EvolutionItemList } from '../components/evolution/EvolutionItems';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { ExampleCards } from '../components/pokemon/ExampleCards';
import { EvolutionLine } from '../components/evolution/EvolutionLine';
import { EvolutionStepCard, type StepTexts } from '../components/evolution/EvolutionStepCard';
import { getEvolutionItems, getFamilySteps, getItemSteps } from '../utils/evolutionWays';
import { useEvolution } from '../utils/pokemonDetails';
import { matchPokemon } from '../utils/searchName';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { SearchBox } from '../components/SearchBox';
import { useByDex } from '../utils/byDex';
import { EmptyBox } from '../components/EmptyBox';

interface EvolutionPageProps {
  spawns: SpawnEntry[];
  selection: EvolutionSelection;
  onChange: (selection: EvolutionSelection) => void;
  onOpenSpawn: (name: string) => void;
  lang: Language;
  t: Translations;
}

const VIEWS = [
  ['pokemon', PawPrint],
  ['items', Gem],
] as const;
const EXAMPLES = [133, 25, 236, 93, 290, 664];
const GRID = 'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3';

export const EvolutionPage: React.FC<EvolutionPageProps> = ({ spawns, selection, onChange, onOpenSpawn, lang, t }) => {
  const e = t.evolution;
  const { data, failed, retry } = useEvolution();
  const byDex = useByDex(spawns);
  const byItem = selection.view === 'items';
  const pokemon = !byItem && selection.dexId ? byDex.get(selection.dexId) : undefined;
  // A shared link can name an item that does not exist.
  const item = byItem && selection.item && data?.items[selection.item] ? selection.item : undefined;

  const [query, setQuery] = useState('');
  const listY = useRef(0);
  const items = useMemo(() => (data && byItem ? getEvolutionItems(data) : []), [data, byItem]);
  const steps = useMemo(() => {
    if (!data) return [];
    if (item) return getItemSteps(data, item);
    return pokemon ? getFamilySteps(data, pokemon.dexId!) : [];
  }, [data, item, pokemon]);

  const chosen = items.find(({ id }) => id === item);

  // An item is found by its own name or by a Pokémon that needs it, which then comes first on the card.
  const text = query.trim().toLowerCase();
  const isMatch = (dexId: number) => {
    const entry = byDex.get(dexId);
    return Boolean(entry && matchPokemon(entry, text) >= 0);
  };
  const found = !text
    ? items
    : items.flatMap((i) => {
        const { name, th } = data!.items[i.id];
        if (name.toLowerCase().includes(text) || th?.includes(text)) return [i];
        const own = i.steps.filter((s) => isMatch(s.from[0]) || isMatch(s.to[0]));
        return own.length ? [{ ...i, steps: [...own, ...i.steps.filter((s) => !own.includes(s))] }] : [];
      });
  const other = text && !found.length ? spawns.find((s) => s.dexId && matchPokemon(s, text) >= 0) : undefined;

  const nameOf = (dexId: number, form?: string) => {
    const name = byDex.get(dexId)?.name ?? '';
    return form ? `${name} (${form === 'F' ? '♀' : form.replace(/-/g, ' ')})` : name;
  };
  const formOf = ([dexId, form]: EvolutionTarget) => (form ? data?.forms[`${dexId}/${form}`] : undefined);
  const texts: StepTexts | null = data && {
    data,
    nameOf,
    spriteOf: (target) => formOf(target)?.sprite ?? byDex.get(target[0])?.sprite ?? '',
    typesOf: (target) => formOf(target)?.types ?? byDex.get(target[0])?.types ?? [],
    lang,
    t,
  };
  const change = (next: EvolutionSelection) => {
    onChange(next);
    window.scrollTo({ top: 0 });
  };
  const openItem = (id: string) => {
    listY.current = window.scrollY;
    change({ view: 'items', item: id });
  };
  // Back to where the list was left.
  const backToItems = () => {
    onChange({ view: 'items' });
    requestAnimationFrame(() => window.scrollTo({ top: listY.current }));
  };
  const select = (dexId: number) => change({ view: 'pokemon', dexId });

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={e.title} subtitle={e.subtitle} />

      <div role="group" aria-label={e.title} className="grid grid-cols-2 gap-2 sm:gap-4">
        {VIEWS.map(([view, Icon]) => {
          const active = selection.view === view;
          return (
            <button
              key={view}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ ...selection, view, item: undefined })}
              className={`flex min-h-14 items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 max-[359px]:gap-1.5 max-[359px]:px-2 text-left transition-colors cursor-pointer sm:gap-3 sm:px-4 ${
                active ? 'border-cyan-400 bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20' : 'border-slate-600 bg-slate-800/80 text-white hover:border-cyan-400'
              }`}
            >
              <Icon aria-hidden className={`h-6 w-6 shrink-0 sm:h-7 sm:w-7 ${active ? '' : 'text-cyan-300'}`} />
              <span className="min-w-0">
                <span className="block text-[15px] font-extrabold leading-tight sm:text-lg">{e.views[view]}</span>
                <span className={`hidden text-sm sm:block ${active ? 'text-slate-900' : 'text-slate-300'}`}>{e.viewHints[view]}</span>
              </span>
            </button>
          );
        })}
      </div>

      {!byItem ? (
        <Panel raised className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="w-full sm:w-96">
            <PokemonPicker spawns={spawns} label={e.pick} selected={pokemon} onSelect={select} t={t} />
          </div>
          {pokemon && (
            <ClearButton onClick={() => onChange({ view: 'pokemon' })} className="w-fit">
              {t.clearChoice}
            </ClearButton>
          )}
        </Panel>
      ) : item ? (
        <button
          type="button"
          onClick={backToItems}
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 text-sm font-bold text-white hover:border-cyan-400 cursor-pointer"
        >
          <ArrowLeft aria-hidden className="h-4 w-4 text-cyan-300" />
          {e.allItems}
        </button>
      ) : (
        <SearchBox value={query} onChange={setQuery} placeholder={e.itemSearch} accent="cyan" className="mt-4" t={t} />
      )}

      {failed ? (
        <LoadError onRetry={retry} className="mt-4" t={t} />
      ) : !byItem && !pokemon ? (
        <ExampleCards title={t.breeding.examples} hint={t.breeding.examplesHint} ids={EXAMPLES} byDex={byDex} onSelect={select} t={t} />
      ) : !data || !texts ? (
        <div role="status" aria-label={t.detailsLoading} className={`mt-4 animate-pulse ${GRID}`}>
          <div className="h-64 rounded-2xl bg-slate-800/60" />
          <div className="h-64 rounded-2xl bg-slate-800/60" />
        </div>
      ) : byItem && !item ? (
        found.length ? (
          <EvolutionItemList items={found} texts={texts} onSelect={openItem} />
        ) : (
          <EmptyBox title={e.noItems} className="mt-4">
            {other && (
              <button type="button" onClick={() => select(other.dexId!)} className="mt-3 min-h-11 rounded-xl bg-cyan-400 px-4 text-sm font-bold text-slate-950 hover:bg-cyan-300 cursor-pointer">
                {e.seeHow(other.name)}
              </button>
            )}
          </EmptyBox>
        )
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          {chosen && <EvolutionItemBanner key={chosen.id} item={chosen} data={data} texts={texts} lang={lang} t={t} />}
          {pokemon && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-white">{e.lineOf(pokemon.name)}</h2>
              <button
                type="button"
                onClick={() => onOpenSpawn(pokemon.name)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 text-xs font-semibold text-slate-200 hover:border-slate-500 hover:text-white cursor-pointer"
              >
                <MapPin className="h-3.5 w-3.5" />
                {t.breeding.seeSpawn}
              </button>
            </div>
          )}
          {pokemon && steps.length > 1 && <EvolutionLine steps={steps} texts={texts} current={pokemon.dexId!} onSelect={select} />}
          {steps.length ? (
            <div className={GRID}>
              {steps.map((step) => (
                <EvolutionStepCard key={`${step.from.join('/')}>${step.to.join('/')}`} step={step} texts={texts} current={pokemon?.dexId ?? undefined} compact={Boolean(item)} onSelect={select} />
              ))}
            </div>
          ) : (
            <EmptyBox title={t.noEvolution} />
          )}
        </div>
      )}

      <PageNotes notes={e.rules} className="mt-4" t={t} />
    </section>
  );
};
