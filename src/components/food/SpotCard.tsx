import React from 'react';
import type { Language, SpawnEntry, SpawnFoodData, SpawnPool } from '../../types';
import type { Translations } from '../../i18n/translations';
import { BLOCK_GROUPS, getStructureName } from '../../i18n/spawnPlaces';
import type { SpawnTarget, Spot } from '../../utils/spawnFood';
import { formatShare, oneIn } from '../../utils/spawnFood';
import { PokemonSprite, TypeBadge } from '../TypeBadge';

export const placeName = (data: SpawnPool, ref: number, lang: Language) => {
  const { id, kind, name, th } = data.refs[ref];
  if (kind === 'structure') return getStructureName(id, lang);
  const own = BLOCK_GROUPS[id];
  if (own) return own[lang === 'th' ? 1 : 0];
  return (lang === 'th' && th) || name || id.replace(/^.*[:/]/, '').replace(/_/g, ' ');
};

/** Where to stand, in the order a player checks it. */
export function describeSpot(data: SpawnFoodData, spot: Spot, lang: Language, t: Translations): { text: string; special?: boolean }[] {
  const { place } = spot;
  const f = t.food;
  const { dim } = data.biomes[place.biome];
  const base = data.refs[place.base].id;
  const list: { text: string; special?: boolean }[] = [
    { text: place.fluid === 'lava' && place.position !== 'grounded' ? f.positionsInLava : f.positions[place.position] },
    { text: spot.anyTime ? f.anyTime : f.dayTimes[place.time] },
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

export const SpotCard: React.FC<{
  data: SpawnFoodData;
  pokemon: SpawnEntry;
  target: SpawnTarget;
  spot: Spot;
  lang: Language;
  t: Translations;
}> = ({ data, pokemon, target, spot, lang, t }) => {
  const biome = data.biomes[spot.place.biome];
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <PokemonSprite src={pokemon.sprite} alt="" className="h-16 w-16 shrink-0" />
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold text-white">
            {pokemon.name}
            {target.label && <span className="text-slate-400"> ({target.label})</span>}
          </h2>
          <div className="mt-1 flex flex-wrap gap-1">
            {target.info.types.map((type) => (
              <TypeBadge key={type} type={type} label={t.typeNames[type]} />
            ))}
          </div>
        </div>
      </div>
      <div className="flex-[2]">
        <p className="text-sm font-semibold text-slate-200">
          {lang === 'th' && biome.th ? `${biome.th} (${biome.name})` : biome.name}
          <span className="ml-2 text-xs font-medium capitalize text-slate-400">{t.rarityLabel(spot.bucket)}</span>
        </p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {describeSpot(data, spot, lang, t).map(({ text, special }) => (
            <li
              key={text}
              className={`rounded-lg border px-2 py-0.5 text-xs font-medium ${
                special ? 'border-amber-500/40 bg-amber-500/10 text-amber-200' : 'border-slate-700 bg-slate-800/70 text-slate-300'
              }`}
            >
              {text}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 px-4 py-2.5 sm:text-right">
        <p className="text-xs text-slate-400">{t.food.without}</p>
        <p className="text-2xl font-extrabold text-white">{formatShare(spot.chance)}</p>
        <p className="text-xs text-slate-400">{t.food.oneIn(oneIn(spot.chance))}</p>
      </div>
    </section>
  );
};
