import React, { useMemo, useState } from 'react';
import { Castle, Flower2, Droplets, Moon, Mountain, MountainSnow, Shell, Sprout, Sun, TreePalm, Trees, Umbrella, Waves, type LucideIcon } from 'lucide-react';
import type { FishingData, FishingSelection, Language, SpawnEntry, SpawnFoodData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getStructureName } from '../../i18n/spawnPlaces';
import { DEFAULT_WATER, LEVELS, WATERS, getBiteSeconds, getCatchSeconds, getFish, getFishPlaces, getRod, type FishPlace, type Water } from '../../utils/fishing';
import { formatShare } from '../../utils/spawnFood';
import { Choice } from '../Choices';
import { ShowAllButton } from '../ShowAllButton';
import { FishCard } from './FishCard';
import { RodPicker } from './RodPicker';
import { Panel } from '../Panel';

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

  const biomeName = (i: number) => spawns.biomes[i].name;
  const nameOf = (p: FishPlace) =>
    p.place.structure !== undefined ? getStructureName(spawns.refs[p.place.structure].id, lang)
    : p.water === 'cave' && p === choices[0] ? x.mostBiomes
    : biomeName(p.biomes[0]);
  const title = water === 'cave' ? `${x.waters.cave} · ${nameOf(place)}` : nameOf(place);

  return (
    <>
      <Panel as="section" aria-labelledby="fishing-water">
        <h2 id="fishing-water" className="text-base font-bold text-white">
          {x.whereAreYou}
        </h2>
        <div role="group" aria-labelledby="fishing-water" className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-4 sm:gap-2 lg:grid-cols-6">
          {WATERS.map((w) => {
            const Icon = ICONS[w];
            const active = w === water;
            return (
              <Choice
                key={w}
                active={active}
                accent="sky"
                onClick={() => onChange({ ...selection, water: w === DEFAULT_WATER ? undefined : w, place: undefined })}
                className="flex flex-col items-center justify-center gap-1 px-1 py-2 text-center max-[359px]:text-xs sm:flex-row sm:gap-2 sm:text-sm"
              >
                <Icon aria-hidden className={`h-5 w-5 shrink-0 ${active ? '' : 'text-sky-300'}`} />
                {x.waters[w]}
              </Choice>
            );
          })}
        </div>
        {choices.length > 1 && (
          <div className="mt-4">
            <p aria-hidden className="mb-1.5 text-sm font-bold text-white">
              {x.which}
            </p>
            <div role="group" aria-label={x.which} className="flex flex-wrap gap-1.5">
              {choices.map((p) => (
                <Choice key={p.key} active={p === place} accent="sky" onClick={() => onChange({ ...selection, place: p === choices[0] ? undefined : p.key })}>
                  {nameOf(p)}
                </Choice>
              ))}
            </div>
          </div>
        )}
      </Panel>

      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-[4fr_8fr]">
        <RodPicker selection={selection} onChange={onChange} hints={{ lure: LEVELS.map((n) => x.seconds(getBiteSeconds(data, n))) }} t={t} />
        <Panel as="section" aria-labelledby="fishing-found" border="border border-sky-400/40">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="fishing-found" className="text-xl font-extrabold text-white">
                {title}
              </h2>
              {lang === 'th' && place.place.structure === undefined && nameOf(place) !== x.mostBiomes && spawns.biomes[place.biomes[0]].th && (
                <p className="text-sm text-slate-300">{spawns.biomes[place.biomes[0]].th}</p>
              )}
              {place.biomes.length > 1 && nameOf(place) !== x.mostBiomes && <p className="text-[13px] text-slate-300">{x.alsoIn(place.biomes.slice(1).map(biomeName).join(', '))}</p>}
              <p className="mt-0.5 text-sm text-slate-300" aria-live="polite">
                {x.found(fish.length, x.duration(getBiteSeconds(data, rod.lure)))}
              </p>
            </div>
            {place.night && (
              <div role="group" aria-label={x.time} className="flex gap-1.5">
                {[false, true].map((n) => {
                  const Icon = n ? Moon : Sun;
                  return (
                    <Choice key={String(n)} active={night === n} accent="sky" onClick={() => onChange({ ...selection, night: n || undefined })} className="flex items-center gap-1.5 px-3 py-1.5">
                      <Icon aria-hidden className="h-4 w-4 shrink-0" />
                      {n ? t.food.dayTimes.night : t.food.dayTimes.day}
                    </Choice>
                  );
                })}
              </div>
            )}
          </div>
          <p className="mt-2 text-[13px] text-slate-300">{x.cardHint}</p>
          <ul className="mt-3 grid auto-rows-fr grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 xl:grid-cols-4">
            {shown.map((f) => {
              const entry = byDex.get(f.dex);
              return (
                entry && (
                  <FishCard
                    key={`${f.dex}|${f.label ?? ''}`}
                    pokemon={entry}
                    types={spawns.forms[f.form].types}
                    form={f.label}
                    chance={formatShare(f.chance)}
                    wait={`~${x.duration(getCatchSeconds(data, f.chance, rod.lure))}`}
                    onClick={() => {
                      onChange({ view: 'pokemon', dexId: f.dex, form: f.label, lure: selection.lure, luck: selection.luck });
                      window.scrollTo({ top: 0 });
                    }}
                  />
                )
              );
            })}
          </ul>
          {fish.length > SHOWN && <ShowAllButton open={allFor === listKey} onToggle={() => setAllFor(allFor === listKey ? '' : listKey)} more={x.showAll(fish.length)} less={x.showLess} />}
          {empty > 0.01 && <p className="mt-3 text-[13px] text-slate-300">{x.empty(formatShare(empty))}</p>}
        </Panel>
      </div>
    </>
  );
};
