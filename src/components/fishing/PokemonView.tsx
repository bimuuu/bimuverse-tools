import React, { useContext, useMemo, useState } from 'react';
import { ArrowUpRight, MapPin, PackageSearch, RotateCcw } from 'lucide-react';
import type { SpawnEntry } from '../../types';
import { LEVELS, getBaitPicks, getCatchSeconds, getChanceWith, getFishSpots, getRod, type BaitPick, type FishSpot } from '../../utils/fishing';
import { OpenItemContext } from '../../utils/openItem';
import { formatShare, formatTimes, getTargets, type SpawnTarget } from '../../utils/spawnFood';
import { PokemonPicker } from '../builds/PokemonPicker';
import { describeSpot } from '../food/SpotCard';
import { ItemIcon } from '../items/ItemIcon';
import { PokemonSprite, TypeBadge } from '../TypeBadge';
import type { FishingViewProps } from './PlaceView';
import { RodPicker } from './RodPicker';

interface PokemonViewProps extends FishingViewProps {
  onOpenSpawn: (name: string) => void;
}

const SHOWN_FISH = 24;
const SHOWN_SPOTS = 6;

export const PokemonView: React.FC<PokemonViewProps> = (props) => {
  const { data, spawns, byDex, selection, onChange, onOpenSpawn, t } = props;
  const x = t.fishing;
  const [all, setAll] = useState(false);
  const fished = useMemo(() => data.fished.flatMap((dex) => byDex.get(dex) ?? []), [data, byDex]);
  const pokemon = selection.dexId ? byDex.get(selection.dexId) : undefined;
  const select = (dexId: number) => {
    onChange({ view: 'pokemon', dexId, lure: selection.lure, luck: selection.luck });
    window.scrollTo({ top: 0 });
  };
  const targets = useMemo(() => (selection.dexId && data.fished.includes(selection.dexId) ? getTargets(spawns, selection.dexId).filter((x) => LEVELS.some((lure) => getFishSpots(spawns, x, { lure, luck: 0 }).length)) : []), [data, spawns, selection.dexId]);
  const target = targets.find((x) => x.key === (selection.form ?? '')) ?? targets[0];

  return (
    <>
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg sm:flex-row sm:items-end">
        <div className="w-full sm:w-80">
          <PokemonPicker spawns={fished} label={x.pick} selected={pokemon} onSelect={select} t={t} />
        </div>
        {targets.length > 1 && (
          <div role="group" aria-label={t.battleFormLabel} className="flex flex-wrap gap-1.5">
            {targets.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={f === target}
                onClick={() => onChange({ ...selection, form: f.key || undefined, spot: undefined })}
                className={`min-h-10 rounded-lg border px-3 text-xs font-semibold cursor-pointer sm:min-h-9 ${
                  f === target ? 'border-sky-400 bg-sky-400/20 text-sky-100' : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                {f.label?.replace(/-/g, ' ') ?? t.normalForm}
              </button>
            ))}
          </div>
        )}
        {selection.dexId && (
          <button
            type="button"
            onClick={() => onChange({ view: 'pokemon', lure: selection.lure, luck: selection.luck })}
            className="inline-flex min-h-10 w-fit items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer sm:ml-auto sm:min-h-9"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {x.clear}
          </button>
        )}
      </div>

      {pokemon && target ? (
        <Answer key={`${pokemon.dexId}|${target.key}`} {...props} pokemon={pokemon} target={target} />
      ) : pokemon ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-8 text-center">
          <p className="text-base font-bold text-slate-200">{x.notFished(pokemon.name)}</p>
          <button type="button" onClick={() => onOpenSpawn(pokemon.name)} className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-3 text-sm font-semibold text-emerald-100 hover:bg-emerald-500/25 cursor-pointer">
            {x.seeSpawns}
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <section aria-labelledby="fishing-all" className="mt-4">
          <h2 id="fishing-all" className="mb-3 text-base font-bold text-white">
            {x.allFish(fished.length)}
          </h2>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-8">
            {(all ? fished : fished.slice(0, SHOWN_FISH)).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => select(s.dexId!)}
                className="flex flex-col items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/75 px-1 py-2 hover:border-sky-400/70 cursor-pointer"
              >
                <PokemonSprite src={s.sprite} alt="" className="h-12 w-12" />
                <span className="w-full truncate text-center text-xs font-semibold text-slate-200">{s.name}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setAll(!all)} className="mt-3 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 text-sm font-semibold text-slate-200 hover:border-sky-400/60 hover:text-white cursor-pointer">
            {all ? x.showLess : x.showAll(fished.length)}
          </button>
        </section>
      )}
    </>
  );
};

const Answer: React.FC<PokemonViewProps & { pokemon: SpawnEntry; target: SpawnTarget }> = ({ data, spawns, pokemon, target, selection, onChange, onOpenSpawn, lang, t }) => {
  const x = t.fishing;
  const [all, setAll] = useState(false);
  const { lure, luck } = getRod(selection);
  const spots = useMemo(() => getFishSpots(spawns, target, { lure, luck }), [spawns, target, lure, luck]);
  const spot = spots.find((s) => s.key === selection.spot) ?? spots.find((s) => !s.special) ?? spots[0];
  const picks = useMemo(() => (spot ? getBaitPicks(spawns, data, target, spot.place, luck) : []), [spawns, data, target, spot, luck]);
  // Without the Lure it asks for, only the rod can be changed.
  const needed = useMemo(() => (spots.length ? 0 : LEVELS.find((n) => getFishSpots(spawns, target, { lure: n, luck: 0 }).length) ?? 0), [spots, spawns, target]);

  if (!spot)
    return (
      <div className="mt-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-center">
        <p className="text-base font-bold text-amber-100">{x.needsLure(pokemon.name, needed)}</p>
        <button type="button" onClick={() => onChange({ ...selection, lure: needed })} className="mt-3 min-h-10 rounded-xl bg-sky-400 px-4 text-sm font-bold text-slate-950 hover:bg-sky-300 cursor-pointer">
          {x.useLure(needed)}
        </button>
      </div>
    );

  const seconds = (chance: number, level = lure) => (chance ? getCatchSeconds(data, chance, level) : Infinity);
  const withLure = LEVELS.map((n) => seconds(getChanceWith(spawns, target, spot.place, { lure: n, luck }), n));
  const withLuck = LEVELS.map((n) => seconds(getChanceWith(spawns, target, spot.place, { lure, luck: n })));
  const show = (s: number) => (Number.isFinite(s) ? `~${x.duration(s)}` : x.never);
  const biomeName = (i: number) => (lang === 'th' && spawns.biomes[i].th) || spawns.biomes[i].name;
  const nameOf = (s: FishSpot) => (s.biomes.length > 8 ? (s.place.sky ? x.manyBiomes(s.biomes.length) : x.anyCave) : biomeName(s.biomes[0]));
  // What is said elsewhere on the page is left out here.
  const describe = (s: FishSpot) => describeSpot(spawns, { ...s, place: { ...s.place, lure: 0 } }, lang, t).slice(1);

  return (
    <>
      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-[7fr_5fr]">
        <section aria-label={pokemon.name} className="rounded-2xl border-2 border-sky-400/50 bg-slate-900/75 p-4">
          <div className="flex items-center gap-3">
            <PokemonSprite src={pokemon.sprite} alt="" className="h-16 w-16 shrink-0" />
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold leading-tight text-white">
                {pokemon.name}
                {target.label && <span className="text-slate-400"> ({target.label.replace(/-/g, ' ')})</span>}
              </h2>
              <div className="mt-1 flex flex-wrap gap-1">
                {target.info.types.map((type) => (
                  <TypeBadge key={type} type={type} label={t.typeNames[type]} />
                ))}
              </div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-sky-200">{x.fishAt}</p>
              <p className="flex items-start gap-1.5 text-xl font-extrabold leading-tight text-white">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sky-300" />
                {nameOf(spot)}
              </p>
              {spot.biomes.length > 1 && (
                <details className="mt-1 text-xs text-slate-300">
                  <summary className="inline-flex min-h-10 cursor-pointer items-center text-sky-200 hover:text-sky-100 sm:min-h-0">{x.sameIn(spot.biomes.length)}</summary>
                  <p className="mt-1 leading-relaxed">{spot.biomes.map(biomeName).join(', ')}</p>
                </details>
              )}
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {describe(spot).map(({ text, special }) => (
                  <li key={text} className={`rounded-lg border px-2 py-0.5 text-xs font-medium ${special ? 'border-amber-500/40 bg-amber-500/10 text-amber-200' : 'border-slate-700 bg-slate-800/70 text-slate-300'}`}>
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex min-w-0 flex-wrap gap-2" aria-live="polite">
              <div className="flex-1 rounded-xl bg-slate-950/60 px-3 py-2.5 sm:px-4">
                <p className="text-xs text-slate-400">{x.chance}</p>
                <p className="text-2xl font-extrabold tabular-nums text-sky-200">{formatShare(spot.chance)}</p>
              </div>
              <div className="flex-1 whitespace-nowrap rounded-xl bg-slate-950/60 px-3 py-2.5 sm:px-4">
                <p className="text-xs text-slate-400">{x.waiting}</p>
                <p className="text-2xl font-extrabold tabular-nums text-white">{show(seconds(spot.chance))}</p>
              </div>
            </div>
          </div>
        </section>
        <RodPicker selection={selection} onChange={(next) => onChange({ ...next, spot: spot.key })} hints={{ lure: withLure.map(show), luck: withLuck.map(show) }} best={withLure.indexOf(Math.min(...withLure))} t={t} />
      </div>

      {picks.length > 0 && (
        <section aria-labelledby="fishing-bait" className="mt-6">
          <h2 id="fishing-bait" className="mb-3 text-lg font-bold text-white">
            {x.baitTitle}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {picks.map((pick) => (
              <BaitCard key={pick.kind} pick={pick} base={spot.chance} name={(id) => data.baits.find((b) => b.id === id)!.name} time={show(pick.seconds)} poke={data.bait} t={t} />
            ))}
          </div>
        </section>
      )}

      {spots.length > 1 && (
        <section aria-labelledby="fishing-spots" className="mt-6">
          <h2 id="fishing-spots" className="mb-3 text-lg font-bold text-white">
            {x.otherPlaces}
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {(all ? spots : spots.slice(0, SHOWN_SPOTS)).map((s) => (
              <button
                key={s.key}
                type="button"
                aria-pressed={s === spot}
                onClick={() => {
                  onChange({ ...selection, spot: s.key });
                  window.scrollTo({ top: 0 });
                }}
                className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left cursor-pointer ${s === spot ? 'border-sky-400 bg-sky-400/10' : 'border-slate-800 bg-slate-900/75 hover:border-sky-400/60'}`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-white">
                    {nameOf(s)}
                    {s.biomes.length > 1 && s.biomes.length <= 8 && <span className="font-normal text-slate-400"> +{s.biomes.length - 1}</span>}
                  </span>
                  <span className="block text-xs leading-snug text-slate-400">{describe(s).map((d) => d.text).join(' · ')}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-base font-extrabold tabular-nums text-sky-200">{formatShare(s.chance)}</span>
                  <span className="block text-[11px] text-slate-400">{show(seconds(s.chance))}</span>
                </span>
              </button>
            ))}
          </div>
          {spots.length > SHOWN_SPOTS && (
            <button type="button" onClick={() => setAll(!all)} className="mt-3 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 text-sm font-semibold text-slate-200 hover:border-sky-400/60 hover:text-white cursor-pointer">
              {all ? x.showLess : x.showAll(spots.length)}
            </button>
          )}
        </section>
      )}

      <button type="button" onClick={() => onOpenSpawn(pokemon.name)} className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-emerald-200 underline-offset-2 hover:text-emerald-100 hover:underline cursor-pointer">
        {x.seeSpawns}
        <ArrowUpRight className="h-4 w-4" />
      </button>
    </>
  );
};

const BaitCard: React.FC<{ pick: BaitPick; base: number; name: (id: string) => string; time: string; poke: { id: string; name: string }; t: FishingViewProps['t'] }> = ({ pick, base, name, time, poke, t }) => {
  const x = t.fishing;
  const openItem = useContext(OpenItemContext);
  const direct = pick.mix.length === 1 && pick.mix[0][1] === 1;
  const row = (id: string, label: string) => (
    <button key={id} type="button" onClick={() => openItem(id)} className="flex min-h-10 w-full items-center gap-2 rounded-lg px-1 text-left text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer">
      <ItemIcon id={id} className="h-7 w-7" />
      <span className="min-w-0 flex-1">{label}</span>
      <PackageSearch aria-label={t.items.open} className="h-4 w-4 shrink-0 text-amber-200" />
    </button>
  );
  return (
    <article className={`flex flex-col gap-3 rounded-2xl border bg-slate-900/75 p-4 ${pick.kind === 'easy' ? 'border-sky-400/50' : 'border-slate-800'}`}>
      <div className="flex items-start justify-between gap-3">
        <span className={`rounded-lg px-2 py-0.5 text-xs font-bold ${pick.kind === 'easy' ? 'bg-sky-400 text-slate-950' : pick.kind === 'best' ? 'bg-emerald-400 text-slate-950' : 'border border-amber-500/40 bg-amber-500/10 text-amber-200'}`}>{x.picks[pick.kind]}</span>
        <span className="text-right">
          <span className="block text-2xl font-extrabold leading-none tabular-nums text-sky-200">{formatShare(pick.chance)}</span>
          <span className="mt-1 block text-xs font-semibold text-emerald-300">
            ×{formatTimes(pick.chance / base)} · {time}
          </span>
        </span>
      </div>
      <div>{pick.mix.map(([id, n]) => row(id, n > 1 ? `${name(id)} ×${n}` : name(id)))}</div>
      <div className="mt-auto border-t border-slate-800 pt-2 text-xs text-slate-300">
        {direct ? x.direct : x.cook(poke.name)}
        {!direct && row(poke.id, poke.name)}
      </div>
    </article>
  );
};
