import React, { useMemo, useState } from 'react';
import { Fish, Footprints, Route } from 'lucide-react';
import type { Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { useSpawnFood } from '../utils/pokemonDetails';
import { hasLegendaryGuide } from '../utils/legendary';
import { formatShare, getFoodAdvice, getSpots, getTargets, type FoodOption } from '../utils/spawnFood';
import { PageNotes } from '../components/PageNotes';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { ExampleCards } from '../components/pokemon/ExampleCards';
import { PokemonBanner } from '../components/pokemon/PokemonBanner';
import { FoodCard, FoodRow } from '../components/food/FoodCard';
import { SpotCard } from '../components/food/SpotCard';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';

export interface FoodSelection {
  dexId?: number;
  /** Form label; empty for the normal form. */
  form?: string;
  /** Chosen spot; the best ordinary one when empty. */
  spot?: string;
  fishing?: boolean;
}

interface FoodPageProps {
  spawns: SpawnEntry[];
  selection: FoodSelection;
  onChange: (selection: FoodSelection) => void;
  onOpenLegendary: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const EXAMPLES = [147, 133, 25, 448, 131, 443];
const SHOWN = 6;

const choice = (active: boolean) =>
  `inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold cursor-pointer sm:min-h-9 ${
    active ? 'border-pink-400 bg-pink-400 text-slate-950' : 'border-slate-700 bg-slate-950/60 text-slate-200 hover:border-pink-400/70 hover:text-white'
  }`;

export const FoodPage: React.FC<FoodPageProps> = ({ spawns, selection, onChange, onOpenLegendary, lang, t }) => {
  const f = t.food;
  const { data, failed, retry } = useSpawnFood();
  const [allFor, setAllFor] = useState('');
  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId, s])), [spawns]);
  const pokemon = selection.dexId ? byDex.get(selection.dexId) : undefined;
  const select = (dexId: number) => {
    onChange({ dexId });
    window.scrollTo({ top: 0 });
  };

  const targets = useMemo(() => (data && selection.dexId ? getTargets(data, selection.dexId) : []), [data, selection.dexId]);
  const target = targets.find((x) => x.key === (selection.form ?? '')) ?? targets[0];
  const wild = useMemo(() => (data && target ? getSpots(data, target, false) : []), [data, target]);
  const fished = useMemo(() => (data && target ? getSpots(data, target, true) : []), [data, target]);
  const fishing = wild.length === 0 || (Boolean(selection.fishing) && fished.length > 0);
  const spots = fishing ? fished : wild;
  const spot = spots.find((s) => s.key === selection.spot) ?? spots.find((s) => !s.special) ?? spots[0];
  const advice = useMemo(() => (data && target && spot ? getFoodAdvice(data, target, spot) : undefined), [data, target, spot]);

  const picks: { option: FoodOption; badges: string[] }[] = [];
  if (advice?.value && advice.value === advice.top) picks.push({ option: advice.value, badges: [f.bestValue, f.bestChance] });
  else {
    if (advice?.value) picks.push({ option: advice.value, badges: [f.bestValue] });
    if (advice?.top) picks.push({ option: advice.top, badges: [f.bestChance] });
  }
  // One dish wins both: show the runner-up beside it, the rare recipe first.
  if (picks.length === 1) {
    const second = advice!.options.find((o) => o.rare) ?? advice!.options.find((o) => o !== picks[0].option && o.dishes[0].item !== picks[0].option.dishes[0].item);
    if (second) picks.push({ option: second, badges: [second.rare ? f.withRare : f.runnerUp] });
  }
  // A dish that is better seasoned is listed once, with the plain chance on its card.
  const seasoned = new Set(advice?.options.filter((o) => o.plain !== undefined).map((o) => o.dishes[0].item));
  const others = (advice?.options ?? []).filter(
    (o) => !picks.some((p) => p.option === o) && !(o.dishes.length === 1 && !o.dishes[0].seasonings.length && seasoned.has(o.dishes[0].item)),
  );
  const listKey = `${target?.key}|${selection.dexId}|${spot?.key}|${fishing}`;
  const shown = allFor === listKey ? others : others.slice(0, SHOWN);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={f.title} subtitle={f.subtitle} />

      <Panel raised className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="w-full sm:w-80">
          <PokemonPicker spawns={spawns} label={f.pick} selected={pokemon} onSelect={select} t={t} />
        </div>
        {pokemon && (
          <ClearButton onClick={() => onChange({})} className="w-fit">{f.clear}</ClearButton>
        )}
      </Panel>

      {!pokemon ? (
        <ExampleCards title={f.empty} hint={f.emptyHint} ids={EXAMPLES} byDex={byDex} onSelect={select} t={t} />
      ) : failed ? (
        <LoadError onRetry={retry} className="mt-4" t={t} />
      ) : !data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 animate-pulse">
          <div className="h-28 rounded-2xl bg-slate-800/60" />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-52 rounded-2xl bg-slate-800/60" />
            <div className="h-52 rounded-2xl bg-slate-800/60" />
          </div>
        </div>
      ) : !target || !spot || !advice ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-12 text-center">
          <p className="text-base font-bold text-slate-200">{f.noSpawn(pokemon.name)}</p>
          {hasLegendaryGuide(pokemon) ? (
            <>
              <p className="mt-1 text-sm text-slate-400">{f.noSpawnHint}</p>
              <button
                type="button"
                onClick={() => onOpenLegendary(pokemon.dexId!)}
                className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-fuchsia-400/50 bg-fuchsia-400/15 px-4 text-sm font-semibold text-fuchsia-100 hover:bg-fuchsia-400/25 cursor-pointer"
              >
                <Route className="h-4 w-4" />
                {t.legendary.open}
              </button>
            </>
          ) : (
            <p className="mt-1 text-sm text-slate-400">{f.noSpawnOther}</p>
          )}
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          <Panel padding="" className="overflow-hidden">
            <PokemonBanner name={pokemon.name} form={target.label} sprite={pokemon.sprite} types={target.info.types} t={t} />
            {(targets.length > 1 || (wild.length > 0 && fished.length > 0)) && (
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 p-3 sm:px-4">
                {targets.length > 1 && (
                  <div role="group" aria-label={f.form} className="flex flex-wrap gap-1.5">
                    {targets.map((x) => (
                      <button key={x.key} type="button" aria-pressed={x === target} onClick={() => onChange({ dexId: selection.dexId, form: x.key })} className={choice(x === target)}>
                        {x.label?.replace(/-/g, ' ') ?? t.normalForm}
                      </button>
                    ))}
                  </div>
                )}
                {wild.length > 0 && fished.length > 0 && (
                  <div role="group" aria-label={f.findBy} className="flex flex-wrap gap-1.5">
                    {([false, true] as const).map((way) => (
                      <button key={String(way)} type="button" aria-pressed={way === fishing} onClick={() => onChange({ ...selection, spot: undefined, fishing: way })} className={choice(way === fishing)}>
                        {way ? <Fish className="h-4 w-4" /> : <Footprints className="h-4 w-4" />}
                        {way ? f.fishing : f.wild}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Panel>

          <SpotCard key={`${selection.dexId}|${target.key}|${fishing}`} data={data} spots={spots} spot={spot} onSelect={(key) => onChange({ ...selection, spot: key })} lang={lang} t={t} />

          <h2 className="-mb-1 mt-2 text-lg font-bold text-white">{f.foodTitle}</h2>

          {picks.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-10 text-center">
              <p className="text-base font-bold text-slate-200">{f.nothingHelps}</p>
              <p className="mt-1 text-sm text-slate-400">{f.nothingHelpsHint}</p>
            </div>
          )}
          {picks.length > 0 && (
            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
              {picks.map(({ option, badges }) => (
                <FoodCard key={`${listKey}|${option.key}`} data={data} option={option} base={spot.chance} badges={badges} lang={lang} t={t} />
              ))}
            </div>
          )}

          {others.length > 0 && (
            <section>
              <h2 className="mb-3 mt-2 text-lg font-bold text-white">{f.others}</h2>
              <ul className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
                {shown.map((option) => (
                  <FoodRow key={`${listKey}|${option.key}`} data={data} option={option} base={spot.chance} lang={lang} t={t} />
                ))}
              </ul>
              {shown.length < others.length && (
                <div className="mt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setAllFor(listKey)}
                    className="min-h-10 rounded-xl border border-slate-700 bg-slate-800/80 px-5 text-sm font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
                  >
                    {f.showAll(others.length)}
                  </button>
                </div>
              )}
            </section>
          )}

          <PageNotes notes={f.notes(data.rules, fishing ? undefined : formatShare(advice.mealCap))} t={t} />
        </div>
      )}
    </section>
  );
};
