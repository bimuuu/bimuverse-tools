import React, { useContext, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import type { RideData, RideStat } from '../../types';
import type { Translations } from '../../i18n/translations';
import { OpenBerryContext, OpenItemContext } from '../../utils/openItem';
import { RIDE_STATS } from '../../utils/ride';
import { ItemIcon } from '../items/ItemIcon';
import { STAT_LOOKS } from './rideLooks';

interface JuiceMakerProps {
  data: RideData;
  /** Points each stat can still gain, for one Pokémon. */
  rooms?: Record<RideStat, number>;
  t: Translations;
}

const signed = (n: number) => (n > 0 ? `+${n}` : `−${-n}`);

/** Pick a stat, get the Aprijuice that raises it and the berries that make it stronger. */
export const JuiceMaker: React.FC<JuiceMakerProps> = ({ data, rooms, t }) => {
  const x = t.ridePage;
  const openItem = useContext(OpenItemContext);
  const openBerry = useContext(OpenBerryContext);
  const [stat, setStat] = useState<RideStat | null>(rooms ? 'speed' : null);
  const recipe = stat && data.juices[stat];
  const room = stat && rooms?.[stat];

  return (
    <div>
      <div role="group" aria-label={x.juiceTitle} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {RIDE_STATS.map((id) => {
          const { icon: Icon, text } = STAT_LOOKS[id];
          const active = stat === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setStat(active && !rooms ? null : id)}
              className={`flex min-h-12 items-center gap-2 rounded-xl border-2 px-2.5 py-1.5 max-[359px]:gap-1 max-[359px]:px-1.5 max-[359px]:text-xs text-left text-sm font-bold leading-tight cursor-pointer ${
                active ? 'border-pink-300 bg-pink-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-pink-300/70'
              }`}
            >
              <Icon className={`h-5 w-5 shrink-0 ${active ? '' : text}`} />
              {x.stats[id]}
            </button>
          );
        })}
      </div>

      {recipe && stat && (
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-slate-700 bg-slate-950/50 p-3">
            <button type="button" onClick={() => openItem(recipe.juice)} className="group flex min-h-14 w-full items-center gap-3 text-left cursor-pointer">
              <ItemIcon id={recipe.juice} className="h-14 w-14" />
              <span className="min-w-0 flex-1 text-base font-extrabold text-white group-hover:underline">{data.items[recipe.juice].name}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
            </button>
            <p className="mt-2 text-sm font-semibold text-slate-200">{x.cook}</p>
            <ul className="mt-1.5 grid grid-cols-3 gap-2">
              {recipe.parts.map((id) => (
                <li key={id} className="min-w-0">
                  <button type="button" onClick={() => openItem(id)} className="flex h-full w-full flex-col items-center gap-1 rounded-xl bg-slate-800/80 px-1 py-2 text-center hover:bg-slate-700 cursor-pointer">
                    <ItemIcon id={id} className="h-10 w-10" />
                    <span className="w-full break-words text-xs font-bold leading-tight text-white">{data.items[id].name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-950/50 p-3">
            <p className="text-sm font-semibold text-slate-200">{x.season(data.seasonings, x.flavours[recipe.flavour])}</p>
            <ul className="mt-2 grid gap-2">
              {recipe.berries.map((berry) => {
                const points = berry.points[stat]!;
                const others = RIDE_STATS.filter((id) => id !== stat && berry.points[id]);
                return (
                  <li key={berry.id}>
                    <button type="button" onClick={() => openBerry(berry.id)} className="flex min-h-14 w-full items-center gap-2.5 rounded-xl bg-slate-800/80 px-2.5 py-1.5 text-left hover:bg-slate-700 cursor-pointer">
                      <ItemIcon id={berry.id} className="h-10 w-10" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold leading-tight text-white">{berry.name}</span>
                        <span className="block text-xs leading-snug text-slate-300">{berry.price ? x.buy(berry.price) : x.wild}</span>
                        {others.length > 0 && <span className="block text-xs leading-snug text-slate-400">{others.map((id) => `${x.stats[id]} ${signed(berry.points[id]!)}`).join(' · ')}</span>}
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block text-2xl font-extrabold leading-none tabular-nums text-pink-200">{signed(points)}</span>
                        {Boolean(room) && <span className="mt-1 block text-xs font-bold text-amber-200">{x.cups(Math.ceil(room! / points))}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          {room === 0 && <p className="text-sm font-semibold text-amber-200 md:col-span-2">{x.full}</p>}
        </div>
      )}
    </div>
  );
};
