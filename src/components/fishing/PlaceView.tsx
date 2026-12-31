import React, { useMemo, useState } from 'react';
import { Castle, Flower2, Droplets, Mountain, MountainSnow, Shell, Sprout, Sun, TreePalm, Trees, Umbrella, Waves, type LucideIcon } from 'lucide-react';
import type { FishingData, FishingSelection, Language, SpawnEntry, SpawnFoodData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getStructureName } from '../../i18n/spawnPlaces';
import { DEFAULT_WATER, LEVELS, WATERS, getBiteSeconds, getCatchSeconds, getFish, getFishPlaces, getRod, type FishPlace, type Water } from '../../utils/fishing';
import { formatShare } from '../../utils/spawnFood';
import { PokemonSprite } from '../TypeBadge';
import { RodPicker } from './RodPicker';

export interface FishingViewProps {
  data: FishingData;
  spawns: SpawnFoodData;
  byDex: ReadonlyMap<number, SpawnEntry>;
  selection: FishingSelection;
  onChange: (selection: FishingSelection) => void;
  lang: Language;
  t: Translations;
}

const ICONS: Record<Water, LucideIcon> = {
  river: Droplets, ocean: Waves, coast: Shell, swamp: Sprout, jungle: TreePalm, forest: Trees,
  plains: Flower2, dry: Sun, cold: MountainSnow, mushroom: Umbrella, cave: Mountain, structure: Castle,
};
const SHOWN = 12;

export const PlaceView: React.FC<FishingViewProps> = ({ data, spawns, byDex, selection, onChange, lang, t }) => {
  const x = t.fishing;
  const [allFor, setAllFor] = useState('');
  const places = useMemo(() => getFishPlaces(spawns), [spawns]);
  const water = WATERS.find((w) => w === selection.water) ?? DEFAULT_WATER;
  const choices = places.filter((p) => p.water === water);
  const place = choices.find((p) => p.key === selection.place) ?? choices[0];
  const rod = getRod(selection);
  const night = place.night && Boolean(selection.night);
  const fish = useMemo(() => getFish(spawns, place.place, { lure: rod.lure, luck: rod.luck }, night), [spawns, place, rod.lure, rod.luck, night]);
  const empty = 1 - fish.reduce((sum, f) => sum + f.chance, 0);
  const listKey = `${place.key}|${water}`;
  const shown = allFor === listKey ? fish : fish.slice(0, SHOWN);

  const biomeName = (i: number) => (lang === 'th' && spawns.biomes[i].th) || spawns.biomes[i].name;
  const nameOf = (p: FishPlace) =>
    p.place.structure !== undefined ? getStructureName(spawns.refs[p.place.structure].id, lang)
    : p.water === 'cave' && p === choices[0] ? x.mostBiomes
    : biomeName(p.biomes[0]);
  const title = water === 'cave' ? `${x.waters.cave} · ${nameOf(place)}` : nameOf(place);

  return (
    <>
      <section aria-labelledby="fishing-water" className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <h2 id="fishing-water" className="text-base font-bold text-white">
          {x.whereAreYou}
        </h2>
        <div role="group" aria-labelledby="fishing-water" className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-4 sm:gap-2 lg:grid-cols-6">
          {WATERS.map((w) => {
            const Icon = ICONS[w];
            const active = w === water;
            return (
              <button
                key={w}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...selection, water: w === DEFAULT_WATER ? undefined : w, place: undefined })}
                className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl border-2 px-1.5 py-2 text-center text-xs font-bold leading-tight transition-colors cursor-pointer sm:flex-row sm:gap-2 sm:text-sm ${
                  active ? 'border-sky-400 bg-sky-400 text-slate-950' : 'border-slate-700 bg-slate-950/60 text-white hover:border-sky-400'
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 ${active ? '' : 'text-sky-300'}`} />
                {x.waters[w]}
              </button>
            );
          })}
        </div>
        {choices.length > 1 && (
          <div role="group" aria-label={x.which} className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-800 pt-3">
            <span className="mr-1 text-xs text-slate-400">{x.which}</span>
            {choices.map((p) => (
              <button
                key={p.key}
                type="button"
                aria-pressed={p === place}
                onClick={() => onChange({ ...selection, place: p === choices[0] ? undefined : p.key })}
                className={`min-h-10 rounded-lg border px-3 text-xs font-semibold cursor-pointer sm:min-h-9 ${
                  p === place ? 'border-sky-400 bg-sky-400/20 text-sky-100' : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                {nameOf(p)}
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-[4fr_8fr]">
        <RodPicker selection={selection} onChange={onChange} hints={{ lure: LEVELS.map((n) => x.seconds(getBiteSeconds(data, n))) }} t={t} />
        <section aria-labelledby="fishing-found" className="rounded-2xl border border-sky-400/40 bg-slate-900/75 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="fishing-found" className="text-lg font-extrabold text-white">
                {title}
              </h2>
              {place.biomes.length > 1 && nameOf(place) !== x.mostBiomes && <p className="text-xs text-slate-400">{x.alsoIn(place.biomes.slice(1).map(biomeName).join(', '))}</p>}
              <p className="mt-0.5 text-sm text-slate-300" aria-live="polite">
                {x.found(fish.length, x.duration(getBiteSeconds(data, rod.lure)))}
              </p>
            </div>
            {place.night && (
              <div role="group" aria-label={x.time} className="flex rounded-xl border border-slate-700 bg-slate-950/60 p-1">
                {[false, true].map((n) => (
                  <button
                    key={String(n)}
                    type="button"
                    aria-pressed={night === n}
                    onClick={() => onChange({ ...selection, night: n || undefined })}
                    className={`min-h-9 rounded-lg px-3 text-xs font-bold cursor-pointer ${night === n ? 'bg-sky-400 text-slate-950' : 'text-slate-300 hover:text-white'}`}
                  >
                    {n ? t.food.dayTimes.night : t.food.dayTimes.day}
                  </button>
                ))}
              </div>
            )}
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 xl:grid-cols-3">
            {shown.map((f) => {
              const entry = byDex.get(f.dex);
              return (
                entry && (
                  <li key={`${f.dex}|${f.label ?? ''}`}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange({ view: 'pokemon', dexId: f.dex, form: f.label, lure: selection.lure, luck: selection.luck });
                        window.scrollTo({ top: 0 });
                      }}
                      className="flex h-full w-full items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/50 px-2 py-1.5 text-left hover:border-sky-400/70 cursor-pointer"
                    >
                      <PokemonSprite src={entry.sprite} alt="" className="h-11 w-11 shrink-0" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-white">{entry.name}</span>
                        {f.label && <span className="block truncate text-[11px] text-slate-400">{f.label.replace(/-/g, ' ')}</span>}
                        <span className="block text-[11px] text-slate-400">~{x.duration(getCatchSeconds(data, f.chance, rod.lure))}</span>
                      </span>
                      <span className="shrink-0 text-base font-extrabold tabular-nums text-sky-200">{formatShare(f.chance)}</span>
                    </button>
                  </li>
                )
              );
            })}
          </ul>
          {fish.length > SHOWN && (
            <button
              type="button"
              onClick={() => setAllFor(allFor === listKey ? '' : listKey)}
              className="mt-3 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 text-sm font-semibold text-slate-200 hover:border-sky-400/60 hover:text-white cursor-pointer"
            >
              {allFor === listKey ? x.showLess : x.showAll(fish.length)}
            </button>
          )}
          {empty > 0.01 && <p className="mt-3 text-xs text-slate-400">{x.empty(formatShare(empty))}</p>}
        </section>
      </div>
    </>
  );
};
