import React, { useContext, useMemo, useState } from 'react';
import { ArrowUpRight, Gem, MapPin, PackageSearch, ThumbsUp, Trophy } from 'lucide-react';
import type { SpawnEntry } from '../../types';
import { LEVELS, getBaitPicks, getCatchSeconds, getChanceWith, getFishSpots, getRod, type BaitPick, type FishSpot } from '../../utils/fishing';
import { OpenItemContext } from '../../utils/openItem';
import { formatShare, formatTimes, getTargets, type SpawnTarget } from '../../utils/spawnFood';
import { PokemonPicker } from '../builds/PokemonPicker';
import { describeSpot } from '../food/SpotCard';
import { ItemIcon } from '../items/ItemIcon';
import { ACCENTS } from '../accents';
import { TYPE_LOOKS } from '../cardLooks';
import { ShowAllButton } from '../ShowAllButton';
import { FormPicker, getFormText } from '../pokemon/FormPicker';
import { FishCard } from './FishCard';
import { PokemonBanner } from '../pokemon/PokemonBanner';
import type { FishingViewProps } from './PlaceView';
import { RodPicker } from './RodPicker';
import { ClearButton } from '../ClearButton';
import { Panel } from '../Panel';
import { EmptyBox } from '../EmptyBox';

interface PokemonViewProps extends FishingViewProps {
  onOpenSpawn: (name: string) => void;
}

const PICK_LOOKS = {
  easy: { ...TYPE_LOOKS.water, icon: ThumbsUp },
  best: { ...TYPE_LOOKS.grass, icon: Trophy },
  rare: { ...TYPE_LOOKS.electric, icon: Gem },
};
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
      <Panel raised>
        <div className="flex items-end gap-2 sm:gap-3">
          <div className="min-w-0 flex-1 sm:max-w-80">
            <PokemonPicker spawns={fished} label={x.pick} selected={pokemon} onSelect={select} t={t} />
          </div>
          {selection.dexId && (
            <ClearButton onClick={() => onChange({ view: 'pokemon', lure: selection.lure, luck: selection.luck })} className="shrink-0">
              {t.clearChoice}
            </ClearButton>
          )}
        </div>
        <FormPicker
          options={targets.map((f) => ({ id: f.key, text: getFormText(f.label, t), types: f.info.types }))}
          value={target?.key ?? ''}
          onChange={(key) => onChange({ ...selection, form: key || undefined, spot: undefined })}
          accent="sky"
          className="mt-3"
          t={t}
        />
      </Panel>

      {pokemon && target ? (
        <Answer key={`${pokemon.dexId}|${target.key}`} {...props} pokemon={pokemon} target={target} />
      ) : pokemon ? (
        <EmptyBox title={x.notFished(pokemon.name)} className="mt-4">
          <button type="button" onClick={() => onOpenSpawn(pokemon.name)} className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-3 text-sm font-semibold text-emerald-100 hover:bg-emerald-500/25 cursor-pointer">
            {x.seeSpawns}
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </EmptyBox>
      ) : (
        <section aria-labelledby="fishing-all" className="mt-4">
          <h2 id="fishing-all" className="mb-3 text-base font-bold text-white">
            {x.allFish(fished.length)}
          </h2>
          <ul className="grid auto-rows-fr grid-cols-2 gap-2 min-[400px]:grid-cols-3 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
            {(all ? fished : fished.slice(0, SHOWN_FISH)).map((s) => (
              <FishCard key={s.id} pokemon={s} onClick={() => select(s.dexId!)} />
            ))}
          </ul>
          <ShowAllButton open={all} onToggle={() => setAll(!all)} more={x.showAll(fished.length)} less={x.showLess} />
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
  const biomeName = (i: number) => spawns.biomes[i].name;
  const nameOf = (s: FishSpot) => (s.biomes.length > 8 ? (s.place.sky ? x.manyBiomes(s.biomes.length) : x.anyCave) : biomeName(s.biomes[0]));
  // What is said elsewhere on the page is left out here.
  const describe = (s: FishSpot) => describeSpot(spawns, { ...s, place: { ...s.place, lure: 0 } }, lang, t).slice(1);

  return (
    <>
      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-[7fr_5fr]">
        <Panel as="section" aria-label={pokemon.name} border="border-2 border-sky-400/50">
          <PokemonBanner name={pokemon.name} form={target.label} sprite={pokemon.sprite} types={target.info.types} className="-mx-4 -mt-4 rounded-t-[14px]" t={t} />
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="min-w-0">
              <p className="text-sm font-bold text-sky-200">{x.fishAt}</p>
              <p className="flex items-start gap-1.5 text-2xl font-extrabold leading-tight text-white">
                <MapPin className="mt-0.5 h-6 w-6 shrink-0 text-sky-300" />
                {nameOf(spot)}
              </p>
              {lang === 'th' && nameOf(spot) === biomeName(spot.biomes[0]) && spawns.biomes[spot.biomes[0]].th && <p className="text-sm text-slate-300">{spawns.biomes[spot.biomes[0]].th}</p>}
              {spot.biomes.length > 1 && (
                <details className="mt-1 text-sm text-slate-200">
                  <summary className="inline-flex min-h-10 cursor-pointer items-center text-sky-200 hover:text-sky-100 sm:min-h-0">{x.sameIn(spot.biomes.length)}</summary>
                  <p className="mt-1 leading-relaxed">{spot.biomes.map(biomeName).join(', ')}</p>
                </details>
              )}
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {describe(spot).map(({ text, special }) => (
                  <li key={text} className={`rounded-md px-2 py-1 text-[13px] font-semibold ${special ? 'bg-amber-300 text-slate-950' : 'bg-slate-700 text-white'}`}>
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex min-w-0 flex-wrap gap-2" aria-live="polite">
              <div className="flex-1 rounded-xl bg-slate-950/60 px-3 py-2.5 sm:px-4">
                <p className="text-[13px] font-semibold text-slate-200">{x.chance}</p>
                <p className="text-3xl font-extrabold tabular-nums text-sky-200">{formatShare(spot.chance)}</p>
              </div>
              <div className="flex-1 whitespace-nowrap rounded-xl bg-slate-950/60 px-3 py-2.5 sm:px-4">
                <p className="text-[13px] font-semibold text-slate-200">{x.waiting}</p>
                <p className="text-3xl font-extrabold tabular-nums text-white">{show(seconds(spot.chance))}</p>
              </div>
            </div>
          </div>
        </Panel>
        <RodPicker selection={selection} onChange={(next) => onChange({ ...next, spot: spot.key })} hints={{ lure: withLure.map(show), luck: withLuck.map(show) }} best={withLure.indexOf(Math.min(...withLure))} t={t} />
      </div>

      {picks.length > 0 && (
        <section aria-labelledby="fishing-bait" className="mt-6">
          <h2 id="fishing-bait" className="mb-3 text-lg font-bold text-white">
            {x.baitTitle}
          </h2>
          <div className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(17rem,1fr))] sm:gap-4">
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
                className={`flex items-center justify-between gap-3 rounded-xl border-2 px-3 py-2.5 text-left cursor-pointer ${s === spot ? ACCENTS.sky.soft : 'border-slate-700 bg-slate-800/60 hover:border-slate-400'}`}
              >
                <span className="min-w-0">
                  <span className="block break-words text-base font-bold leading-tight text-white">
                    {nameOf(s)}
                    {s.biomes.length > 1 && s.biomes.length <= 8 && <span className="font-semibold text-slate-300"> +{s.biomes.length - 1}</span>}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-slate-300">{describe(s).map((d) => d.text).join(' · ')}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-lg font-extrabold leading-tight tabular-nums text-sky-200">{formatShare(s.chance)}</span>
                  <span className="block text-[13px] text-slate-300">{show(seconds(s.chance))}</span>
                </span>
              </button>
            ))}
          </div>
          {spots.length > SHOWN_SPOTS && <ShowAllButton open={all} onToggle={() => setAll(!all)} more={x.showAll(spots.length)} less={x.showLess} />}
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
  const { icon: Icon, frame, band, mark } = PICK_LOOKS[pick.kind];
  const row = (id: string, label: string) => (
    <button key={id} type="button" onClick={() => openItem(id)} className="flex min-h-14 w-full items-center gap-3 rounded-xl border-2 border-slate-700 bg-slate-800/60 px-2.5 py-1.5 text-left text-base font-bold leading-tight text-white hover:border-amber-300 cursor-pointer">
      <ItemIcon id={id} className="h-10 w-10" />
      <span className="min-w-0 flex-1">{label}</span>
      <PackageSearch aria-label={t.items.open} className="h-5 w-5 shrink-0 text-amber-200" />
    </button>
  );
  return (
    <article className={`flex flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 ${frame.split(' ')[0]}`}>
      <div className={`relative flex items-center justify-between gap-3 overflow-hidden bg-gradient-to-r p-3.5 ${band}`}>
        <Icon aria-hidden className={`absolute -bottom-6 -right-3 h-24 w-24 opacity-15 ${mark}`} />
        <h3 className="relative min-w-0 text-lg font-extrabold leading-tight text-white">{x.picks[pick.kind]}</h3>
        <p className="relative shrink-0 rounded-xl bg-slate-950/85 px-3 py-2 text-center">
          <span className="block text-2xl font-extrabold leading-none tabular-nums text-white">{formatShare(pick.chance)}</span>
          <span className="mt-1 block text-[13px] font-bold text-emerald-300">
            ×{formatTimes(pick.chance / base)} · {time}
          </span>
        </p>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        {pick.mix.map(([id, n]) => row(id, n > 1 ? `${name(id)} ×${n}` : name(id)))}
        <p className="pt-1 text-sm leading-relaxed text-slate-200">{direct ? x.direct : x.cook(poke.name)}</p>
        {!direct && row(poke.id, poke.name)}
      </div>
    </article>
  );
};
