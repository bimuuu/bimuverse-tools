import React, { useMemo, useState } from 'react';
import { RotateCcw, Route } from 'lucide-react';
import type { Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { useSpawnFood } from '../utils/pokemonDetails';
import { hasLegendaryGuide } from '../utils/legendary';
import { formatShare, getFoodAdvice, getSpots, getTargets, type FoodOption } from '../utils/spawnFood';
import { FilterSelect } from '../components/FilterSelect';
import { PokemonSprite } from '../components/TypeBadge';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { FoodCard } from '../components/food/FoodCard';
import { SpotCard } from '../components/food/SpotCard';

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

export const FoodPage: React.FC<FoodPageProps> = ({ spawns, selection, onChange, onOpenLegendary, lang, t }) => {
  const f = t.food;
  const { data, failed, retry } = useSpawnFood();
  const [allFor, setAllFor] = useState('');
  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId, s])), [spawns]);
  const pokemon = selection.dexId ? byDex.get(selection.dexId) : undefined;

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

  const biomeOptions = (special: boolean) =>
    spots
      .filter((s) => s.special === special)
      .map((s) => {
        const { name, th } = data!.biomes[s.place.biome];
        return { value: s.key, label: `${lang === 'th' && th ? th : name} · ${formatShare(s.chance)}`, group: special ? f.specialSpots : f.ordinarySpots };
      });

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{f.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{f.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <PokemonPicker spawns={spawns} label={f.pick} selected={pokemon} onSelect={(dexId) => onChange({ dexId })} t={t} />
          {data && target && (
            <>
              {targets.length > 1 && (
                <FilterSelect
                  id="food-form"
                  label={f.form}
                  value={target.key}
                  onChange={(form) => onChange({ dexId: selection.dexId, form })}
                  options={targets.map((x) => ({ value: x.key, label: x.label ?? t.normalForm }))}
                  accent="pink"
                />
              )}
              {wild.length > 0 && fished.length > 0 && (
                <FilterSelect
                  id="food-way"
                  label={f.findBy}
                  value={fishing ? 'fishing' : 'wild'}
                  onChange={(way) => onChange({ ...selection, spot: undefined, fishing: way === 'fishing' })}
                  options={[
                    { value: 'wild', label: f.wild },
                    { value: 'fishing', label: f.fishing },
                  ]}
                  accent="pink"
                />
              )}
              {spot && (
                <FilterSelect
                  id="food-spot"
                  label={f.place}
                  value={spot.key}
                  onChange={(key) => onChange({ ...selection, spot: key })}
                  options={[...biomeOptions(false), ...biomeOptions(true)]}
                  accent="pink"
                />
              )}
            </>
          )}
        </div>
        {pokemon && (
          <button
            type="button"
            onClick={() => onChange({})}
            className="mt-3 min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {f.clear}
          </button>
        )}
      </div>

      {!pokemon ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-12 text-center">
          <p className="text-base font-bold text-slate-200">{f.empty}</p>
          <p className="mt-1 text-sm text-slate-400">{f.emptyHint}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {EXAMPLES.map((id) => byDex.get(id)).map(
              (s) =>
                s && (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onChange({ dexId: s.dexId! })}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 py-1 pl-1.5 pr-3 text-sm font-semibold text-slate-200 hover:border-pink-400/60 hover:bg-slate-800 cursor-pointer"
                  >
                    <PokemonSprite src={s.sprite} alt="" className="h-9 w-9" />
                    {s.name}
                  </button>
                ),
            )}
          </div>
        </div>
      ) : failed ? (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button type="button" onClick={retry} className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer">
            {t.retry}
          </button>
        </div>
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
          <SpotCard data={data} pokemon={pokemon} target={target} spot={spot} lang={lang} t={t} />

          {picks.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-10 text-center">
              <p className="text-base font-bold text-slate-200">{f.nothingHelps}</p>
              <p className="mt-1 text-sm text-slate-400">{f.nothingHelpsHint}</p>
            </div>
          )}
          {picks.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {picks.map(({ option, badges }) => (
                <FoodCard key={`${listKey}|${option.key}`} data={data} option={option} base={spot.chance} badges={badges} open lang={lang} t={t} />
              ))}
            </div>
          )}

          {others.length > 0 && (
            <section>
              <h2 className="mb-3 mt-2 text-lg font-bold text-white">{f.others}</h2>
              <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map((option) => (
                  <FoodCard key={`${listKey}|${option.key}`} data={data} option={option} base={spot.chance} lang={lang} t={t} />
                ))}
              </div>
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

          <details className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-sm text-slate-300">
            <summary className="cursor-pointer font-semibold text-slate-200">{f.notesTitle}</summary>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-400">
              {f.notes(data.rules, fishing ? undefined : formatShare(advice.mealCap)).map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </details>
        </div>
      )}
    </section>
  );
};
