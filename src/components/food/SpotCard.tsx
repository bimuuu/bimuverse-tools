import React, { useState } from 'react';
import type { Language, SpawnFoodData, SpawnPool } from '../../types';
import type { Translations } from '../../i18n/translations';
import { BLOCK_GROUPS, getStructureName } from '../../i18n/spawnPlaces';
import type { Spot } from '../../utils/spawnFood';
import { formatShare } from '../../utils/spawnFood';
import { BiomeTile, getBiomeLook } from '../biomes/biomeLooks';
import { Panel } from '../Panel';

export const placeName = (data: { refs: Pick<SpawnPool['refs'][number], 'id' | 'kind' | 'name' | 'th'>[] }, ref: number, lang: Language) => {
  const { id, kind, name, th } = data.refs[ref];
  if (kind === 'structure') return getStructureName(id, lang);
  const own = BLOCK_GROUPS[id];
  if (own) return own[lang === 'th' ? 1 : 0];
  return (lang === 'th' && th) || name || id.replace(/^.*[:/]/, '').replace(/_/g, ' ');
};

interface SpotFact {
  text: string;
  special?: boolean;
  time?: boolean;
}

/** Where to stand, in the order a player checks it. */
export function describeSpot(data: SpawnFoodData, spot: Spot, lang: Language, t: Translations): SpotFact[] {
  const { place } = spot;
  const f = t.food;
  const { dim } = data.biomes[place.biome];
  const base = data.refs[place.base].id;
  const list: SpotFact[] = [
    { text: place.fluid === 'lava' && place.position !== 'grounded' ? f.positionsInLava : f.positions[place.position] },
    { text: spot.anyTime ? f.anyTime : f.dayTimes[place.time], time: true },
  ];
  if (dim === 'overworld') list.push({ text: place.sky === 15 ? f.openSky : place.sky ? f.shade : f.underground });
  if (![70, 40, 30].includes(place.y)) list.push({ text: place.y === -30 ? f.deep : f.height(place.y) });
  if (place.weather !== 'clear') list.push({ text: f.weather[place.weather], special: true });
  if (place.structure !== undefined) list.push({ text: f.inStructure(placeName(data, place.structure, lang)), special: true });
  if (place.near !== undefined) list.push({ text: f.nearBlock(placeName(data, place.near, lang)), special: true });
  if (place.position === 'grounded' && base !== '#cobblemon:natural' && place.near !== place.base) list.push({ text: f.onBlock(placeName(data, place.base, lang)) });
  if (spot.moon) list.push({ text: f.moons[place.moon], special: true });
  if (place.slime) list.push({ text: f.slimeChunk, special: true });
  if (place.lure) list.push({ text: f.lure(place.lure), special: true });
  if (place.x !== 100) list.push({ text: `X < ${place.x + 1}` });
  return list;
}

interface SpotFactsProps {
  data: SpawnFoodData;
  spot: Spot;
  /** The time is told elsewhere. */
  withoutTime?: boolean;
  className?: string;
  lang: Language;
  t: Translations;
}

/** Rarity and conditions of a spot; those that take effort stand out. */
export const SpotFacts: React.FC<SpotFactsProps> = ({ data, spot, withoutTime, className = '', lang, t }) => (
  <ul className={`flex flex-wrap gap-1.5 ${className}`}>
    <li className="rounded-lg border border-slate-700 bg-slate-800/70 px-2 py-0.5 text-xs font-medium capitalize text-slate-300">{t.rarityLabel(spot.bucket)}</li>
    {describeSpot(data, spot, lang, t)
      .filter(({ time }) => !(time && withoutTime))
      .map(({ text, special: needed }) => (
        <li
          key={text}
          className={`rounded-lg border px-2 py-0.5 text-xs font-medium ${
            needed ? 'border-amber-500/40 bg-amber-500/10 text-amber-200' : 'border-slate-700 bg-slate-800/70 text-slate-300'
          }`}
        >
          {text}
        </li>
      ))}
  </ul>
);

const SHOWN = 4;

interface SpotCardProps {
  data: SpawnFoodData;
  spots: Spot[];
  spot: Spot;
  onSelect: (key: string) => void;
  lang: Language;
  t: Translations;
}

/** Where to look: the best places first, then what the chosen one asks for. */
export const SpotCard: React.FC<SpotCardProps> = ({ data, spots, spot, onSelect, lang, t }) => {
  const f = t.food;
  const [all, setAll] = useState(false);
  const ordinary = spots.filter((s) => !s.special);
  const special = spots.filter((s) => s.special);
  const best = [...ordinary, ...special].slice(0, SHOWN);
  // A place opened from a link may be further down.
  const first = best.includes(spot) ? best : [...best.slice(0, SHOWN - 1), spot];
  const groups: [string, Spot[]][] = all ? [[f.ordinarySpots, ordinary], [f.specialSpots, special]] : [['', first]];
  return (
    <Panel as="section" aria-labelledby="food-place">
      <h2 id="food-place" className="text-lg font-bold text-white">
        {f.whereTitle}
      </h2>
      {groups.map(
        ([title, list]) =>
          list.length > 0 && (
            <React.Fragment key={title}>
              {title && <h3 className="mt-3 text-sm font-semibold text-slate-300">{title}</h3>}
              <div role="group" aria-label={title || f.whereTitle} className="mt-2 grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 lg:grid-cols-4">
                {list.map((s) => {
                  const { id, name, th } = data.biomes[s.place.biome];
                  const biome = getBiomeLook(id.split(':')[1]);
                  const active = s === spot;
                  return (
                    <button
                      key={s.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSelect(s.key)}
                      className={`flex min-h-14 min-w-0 items-center gap-2.5 rounded-xl border-2 px-2.5 py-2 text-left cursor-pointer ${
                        active ? 'border-pink-400 bg-pink-400/20' : 'border-slate-700 bg-slate-800/80 hover:border-pink-400/70'
                      }`}
                    >
                      <BiomeTile biome={biome} />
                      <span className="min-w-0 flex-1">
                        <span className="block break-words text-sm font-bold leading-tight text-white">{name}</span>
                        {lang === 'th' && th && <span className="block break-words text-xs text-slate-300">{th}</span>}
                        {s.special && <span className="block text-xs font-medium text-amber-200">{f.needsMore}</span>}
                      </span>
                      <span className="shrink-0 text-sm font-extrabold tabular-nums text-white">{formatShare(s.chance)}</span>
                    </button>
                  );
                })}
              </div>
            </React.Fragment>
          ),
      )}
      {spots.length > SHOWN && (
        <button type="button" onClick={() => setAll(!all)} className="mt-2 min-h-10 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm font-semibold text-slate-200 hover:border-pink-400/60 hover:text-white cursor-pointer">
          {all ? f.fewerPlaces : f.allPlaces(spots.length)}
        </button>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-slate-950/50 px-3 py-2.5">
        <p className="flex items-baseline gap-2">
          <span className="text-sm text-slate-300">{f.without}</span>
          <span className="text-xl font-extrabold tabular-nums text-white">{formatShare(spot.chance)}</span>
        </p>
        <SpotFacts data={data} spot={spot} lang={lang} t={t} />
      </div>
    </Panel>
  );
};
