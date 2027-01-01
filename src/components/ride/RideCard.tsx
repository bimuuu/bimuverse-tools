import React from 'react';
import { Users } from 'lucide-react';
import type { RideWay } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getSpeed, getWays, type RideRow } from '../../utils/ride';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { StarredCard } from '../StarButton';
import { RarityBadge } from '../RarityBadge';
import { TypeBadge } from '../TypeBadge';
import { WAY_LOOKS } from './rideLooks';

interface RideCardProps {
  row: RideRow;
  /** Ways that were asked for. */
  wanted: RideWay[];
  /** Shown while searching in Thai. */
  thai: boolean;
  onClick: () => void;
  t: Translations;
}

/** A Pokémon to ride, in the colour of its type, with its speed for each way. */
export const RideCard: React.FC<RideCardProps> = ({ row: { entry, riding, form, types, sprite }, wanted, thai, onClick, t }) => {
  const x = t.ridePage;
  const { icon: Icon, frame, band, mark } = TYPE_LOOKS[types[0] ?? 'normal'];
  const ways = getWays(riding);
  return (
    <StarredCard star={entry.dexId!} name={entry.name} className="right-2 top-2" noteBelow t={t}>
      <button
        type="button"
        onClick={onClick}
        className={`relative flex min-w-0 flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 text-left shadow-lg cursor-pointer ${frame}`}
      >
        <span className={`relative flex w-full flex-1 flex-col items-center overflow-hidden bg-gradient-to-b px-2 pb-3 pt-2 text-center ${band}`}>
          <Icon aria-hidden className={`absolute -right-5 -top-5 h-28 w-28 opacity-15 ${mark}`} />
          <span className="relative mb-2 flex min-h-9 w-full flex-wrap items-center gap-1 pr-10">
            {riding.seats > 1 && (
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-300 px-1.5 py-0.5 text-xs font-bold text-slate-950">
                <Users aria-hidden className="h-3.5 w-3.5" />
                <span className="sr-only">{x.seats}</span>
                {riding.seats}
              </span>
            )}
            <RarityBadge rarity={entry.rarity} className="max-[359px]:*:px-1! max-[359px]:*:text-[10px]!" t={t} />
          </span>
          <BigSprite src={sprite} className="card-picture relative h-24 w-24 sm:h-28 sm:w-28" />
          <span className="relative mt-3 block w-full break-words text-base font-extrabold leading-tight text-white">{entry.name}</span>
          {(form || (thai && entry.th)) && <span className="relative mt-0.5 block text-xs font-medium text-slate-200">{form ? form.label : entry.th}</span>}
          <span className="relative mt-auto flex flex-wrap justify-center gap-1.5 pt-2">
            {types.map((type) => (
              <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                <TypeBadge type={type} label={t.typeNames[type]} />
              </span>
            ))}
          </span>
        </span>
        <span className="w-full p-2">
          <span className="block text-center text-xs font-semibold text-slate-300">{x.stats.speed}</span>
          <span className="mt-1 flex w-full gap-1.5">
            {ways.map((way) => {
              const { icon: WayIcon, tile, fill } = WAY_LOOKS[way];
              const plain = wanted.length > 0 && !wanted.includes(way);
              return (
                <span key={way} className={`flex min-w-0 flex-1 flex-col items-center rounded-xl px-0.5 py-1.5 ${plain ? 'bg-slate-800/60 opacity-70' : fill}`}>
                  <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-slate-950 ${tile}`}>
                    <WayIcon aria-hidden className="h-4 w-4" />
                  </span>
                  <span className="mt-1 text-xl font-extrabold leading-none tabular-nums text-white">{getSpeed(riding, way)}</span>
                  <span className="mt-1 text-xs font-semibold leading-tight text-slate-200">{x.ways[way]}</span>
                </span>
              );
            })}
          </span>
        </span>
      </button>
    </StarredCard>
  );
};
