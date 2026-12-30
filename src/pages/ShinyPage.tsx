import React, { useMemo } from 'react';
import { RotateCcw, Star } from 'lucide-react';
import type { EvolutionDataset, Language, SpawnEntry, SummonAgain } from '../types';
import type { Translations } from '../i18n/translations';
import { AGAIN_STYLES, hasLegendaryGuide } from '../utils/legendary';
import { useLegendary, useShiny } from '../utils/pokemonDetails';
import { getShinyMethods } from '../utils/shiny';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { ShinyMethodCard } from '../components/shiny/ShinyMethodCard';
import { PokemonSprite, TypeBadge } from '../components/TypeBadge';

interface ShinyPageProps {
  spawns: SpawnEntry[];
  evolutionData: EvolutionDataset;
  selectedDexId: number | null;
  onSelect: (dexId: number | null) => void;
  onOpenLegendary: (dexId: number) => void;
  onOpenFood: (dexId: number) => void;
  onOpenBreeding: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const EXAMPLES = [133, 6, 448, 130, 142, 150];
const KINDS: SummonAgain[] = ['same', 'item', 'new'];

export const ShinyPage: React.FC<ShinyPageProps> = ({ spawns, evolutionData, selectedDexId, onSelect, onOpenLegendary, onOpenFood, onOpenBreeding, lang, t }) => {
  const s = t.shiny;
  const { data, failed, retry } = useShiny();
  const legendary = useLegendary();
  const byDex = useMemo(() => new Map(spawns.map((x) => [x.dexId, x])), [spawns]);
  const guides = useMemo(() => new Map((legendary.data?.list ?? []).map((e) => [e.dexId, e])), [legendary.data]);
  const pokemon = selectedDexId ? byDex.get(selectedDexId) : undefined;
  const methods = useMemo(
    () => (data && legendary.data && pokemon ? getShinyMethods(data, evolutionData, guides, pokemon.name, pokemon.dexId!) : []),
    [data, legendary.data, evolutionData, guides, pokemon],
  );
  const rate = data?.rate.toLocaleString('en') ?? '';
  const select = (dexId: number) => {
    onSelect(dexId);
    window.scrollTo({ top: 0 });
  };
  const chip = (x: SpawnEntry) => (
    <button
      key={x.id}
      type="button"
      onClick={() => select(x.dexId!)}
      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 py-1 pl-1.5 pr-3 text-sm font-semibold text-slate-200 hover:border-yellow-300/60 hover:bg-slate-800 cursor-pointer"
    >
      <PokemonSprite src={x.sprite} alt="" className="h-9 w-9" />
      {x.name}
    </button>
  );
  const card = (index: number) => {
    const method = methods[index];
    return (
      <ShinyMethodCard
        key={`${pokemon!.dexId}|${method.id}`}
        data={data!}
        method={method}
        gives={byDex.get(method.dexId)!}
        wanted={pokemon!}
        guide={guides.get(method.dexId)}
        legendary={legendary.data}
        best={index === 0}
        onOpenLegendary={onOpenLegendary}
        onOpenFood={onOpenFood}
        onOpenBreeding={onOpenBreeding}
        lang={lang}
        t={t}
      />
    );
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{s.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{s.subtitle}</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg sm:flex-row sm:items-end">
        <div className="w-full sm:w-80">
          <PokemonPicker spawns={spawns} label={s.pick} selected={pokemon} onSelect={onSelect} t={t} />
        </div>
        {pokemon && (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {s.clear}
          </button>
        )}
      </div>

      {failed || legendary.failed ? (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button
            type="button"
            onClick={() => {
              if (failed) retry();
              if (legendary.failed) legendary.retry();
            }}
            className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer"
          >
            {t.retry}
          </button>
        </div>
      ) : !data || !legendary.data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 animate-pulse">
          <div className="h-28 rounded-2xl bg-slate-800/60" />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="h-52 rounded-2xl bg-slate-800/60" />
            <div className="h-52 rounded-2xl bg-slate-800/60" />
          </div>
        </div>
      ) : !pokemon ? (
        <>
          <div className="mt-4 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-8 text-center">
            <p className="text-base font-bold text-slate-200">{s.examples}</p>
            <p className="mt-1 text-sm text-slate-400">{s.examplesHint}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">{EXAMPLES.flatMap((id) => byDex.get(id) ?? []).map(chip)}</div>
          </div>
          <h2 className="mt-8 text-lg font-bold text-white">{s.againTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">{s.againHint}</p>
          <div className="mt-4 flex flex-col gap-4">
            {KINDS.map((kind) => (
              <section key={kind} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
                <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className={`rounded-lg border px-2 py-0.5 text-sm font-semibold ${AGAIN_STYLES[kind]}`}>{s.again[kind].label}</span>
                  <span className="text-sm font-normal text-slate-300">{s.again[kind].text}</span>
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {legendary.data!.list.filter((e) => e.again?.kind === kind).map((e) => chip(byDex.get(e.dexId)!))}
                </div>
              </section>
            ))}
          </div>
        </>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          <section className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
            <PokemonSprite src={pokemon.sprite} alt="" className="h-16 w-16 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-white">{pokemon.name}</h2>
              <div className="mt-1 flex flex-wrap gap-1">
                {pokemon.types.map((type) => (
                  <TypeBadge key={type} type={type} label={t.typeNames[type]} />
                ))}
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                <Star className="h-3.5 w-3.5 shrink-0 text-yellow-300" />
                {s.normal(rate)}
              </p>
            </div>
          </section>

          {methods.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-10 text-center">
              <p className="text-base font-bold text-slate-200">{s.none(pokemon.name)}</p>
              <p className="mt-1 text-sm text-slate-400">{s.noneHint(rate)}</p>
              {hasLegendaryGuide(pokemon) && (
                <button
                  type="button"
                  onClick={() => onOpenLegendary(pokemon.dexId!)}
                  className="mt-4 inline-flex min-h-10 items-center rounded-xl border border-fuchsia-400/50 bg-fuchsia-400/15 px-4 text-sm font-semibold text-fuchsia-100 hover:bg-fuchsia-400/25 cursor-pointer"
                >
                  {t.legendary.open}
                </button>
              )}
            </div>
          ) : (
            <>
              {card(0)}
              {methods.length > 1 && (
                <section>
                  <h2 className="mb-3 mt-2 text-lg font-bold text-white">{s.others}</h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{methods.slice(1).map((_, i) => card(i + 1))}</div>
                </section>
              )}
            </>
          )}

          <details className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-sm text-slate-300">
            <summary className="cursor-pointer font-semibold text-slate-200">{s.notesTitle}</summary>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-400">
              {s.notes(rate).map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </details>
        </div>
      )}
    </section>
  );
};
