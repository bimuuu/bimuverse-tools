import React, { useMemo } from 'react';
import { MapPin, RotateCcw } from 'lucide-react';
import type { EvolutionSelection, EvolutionTarget, Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { BreedingItem } from '../components/breeding/BreedingItem';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { EvolutionStepCard, type StepTexts } from '../components/evolution/EvolutionStepCard';
import { PokemonSprite } from '../components/TypeBadge';
import { getEvolutionItems, getFamilySteps, getItemSteps } from '../utils/evolutionWays';
import { useEvolution } from '../utils/pokemonDetails';

interface EvolutionPageProps {
  spawns: SpawnEntry[];
  selection: EvolutionSelection;
  onChange: (selection: EvolutionSelection) => void;
  onOpenSpawn: (name: string) => void;
  lang: Language;
  t: Translations;
}

const EXAMPLES = [133, 25, 236, 93, 290, 664];
const GRID = 'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3';

export const EvolutionPage: React.FC<EvolutionPageProps> = ({ spawns, selection, onChange, onOpenSpawn, lang, t }) => {
  const e = t.evolution;
  const { data, failed, retry } = useEvolution();
  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId, s])), [spawns]);
  const byItem = selection.view === 'items';
  const pokemon = !byItem && selection.dexId ? byDex.get(selection.dexId) : undefined;
  // A shared link can name an item that does not exist.
  const item = byItem && selection.item && data?.items[selection.item] ? selection.item : undefined;

  const items = useMemo(() => (data && byItem ? getEvolutionItems(data) : []), [data, byItem]);
  const steps = useMemo(() => {
    if (!data) return [];
    if (item) return getItemSteps(data, item);
    return pokemon ? getFamilySteps(data, pokemon.dexId!) : [];
  }, [data, item, pokemon]);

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
  const select = (dexId: number) => change({ view: 'pokemon', dexId });

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{e.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{e.subtitle}</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg sm:flex-row sm:items-end">
        <div role="group" aria-label={e.title} className="grid w-full grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-950/60 p-1 sm:w-auto">
          {(['pokemon', 'items'] as const).map((view) => (
            <button
              key={view}
              type="button"
              aria-pressed={selection.view === view}
              onClick={() => onChange({ ...selection, view, item: undefined })}
              className={`min-h-9 rounded-lg px-3 text-sm font-semibold cursor-pointer ${
                selection.view === view ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {e.views[view]}
            </button>
          ))}
        </div>
        {!byItem && (
          <div className="w-full sm:w-80">
            <PokemonPicker spawns={spawns} label={e.pick} selected={pokemon} onSelect={select} t={t} />
          </div>
        )}
        {(pokemon || item) && (
          <button
            type="button"
            onClick={() => onChange({ view: selection.view })}
            className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {item ? e.allItems : t.breeding.clear}
          </button>
        )}
      </div>

      {failed ? (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button type="button" onClick={retry} className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer">
            {t.retry}
          </button>
        </div>
      ) : !byItem && !pokemon ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-8 text-center">
          <p className="text-base font-bold text-slate-200">{t.breeding.examples}</p>
          <p className="mt-1 text-sm text-slate-400">{t.breeding.examplesHint}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {EXAMPLES.flatMap((id) => byDex.get(id) ?? []).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => select(s.dexId!)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 py-1 pl-1.5 pr-3 text-sm font-semibold text-slate-200 hover:border-cyan-400/60 hover:bg-slate-800 cursor-pointer"
              >
                <PokemonSprite src={s.sprite} alt="" className="h-9 w-9" />
                {s.name}
              </button>
            ))}
          </div>
        </div>
      ) : !data || !texts ? (
        <div role="status" aria-label={t.detailsLoading} className={`mt-4 animate-pulse ${GRID}`}>
          <div className="h-64 rounded-2xl bg-slate-800/60" />
          <div className="h-64 rounded-2xl bg-slate-800/60" />
        </div>
      ) : byItem && !item ? (
        <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <h2 className="text-base font-bold text-white">{e.itemsTitle}</h2>
          <p className="mt-0.5 text-xs text-slate-400">{e.itemsHint}</p>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {items.map(({ id, uses }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => change({ view: 'items', item: id })}
                  className="flex h-full min-h-12 w-full items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2 text-left hover:border-cyan-400/60 hover:bg-slate-800/60 cursor-pointer"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-amber-200">{data.items[id].name}</span>
                    {lang === 'th' && data.items[id].th && <span className="block text-xs text-slate-400">{data.items[id].th}</span>}
                  </span>
                  <span className="shrink-0 text-xs text-slate-300">{e.uses(uses)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          {item && <BreedingItem data={data} id={item} text={e.usedBy(steps.length)} open nameOf={nameOf} lang={lang} t={t} />}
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
          {steps.length ? (
            <div className={GRID}>
              {steps.map((step) => (
                <EvolutionStepCard key={`${step.from.join('/')}>${step.to.join('/')}`} step={step} texts={texts} current={pokemon?.dexId ?? undefined} compact={Boolean(item)} onSelect={select} />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-10 text-center text-base font-bold text-slate-200">{t.noEvolution}</p>
          )}
        </div>
      )}

      <details className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-sm text-slate-300">
        <summary className="cursor-pointer font-semibold text-slate-200">{e.rulesTitle}</summary>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-400">
          {e.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </details>
    </section>
  );
};
