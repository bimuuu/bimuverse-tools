import React, { useContext, useState } from 'react';
import { Compass, Target, Users } from 'lucide-react';
import type { RideData, RideStat, Riding } from '../../types';
import type { Translations } from '../../i18n/translations';
import { OpenCatchingContext } from '../../utils/openItem';
import { getRange, getRoom, getWays, RIDE_STATS, type RideRow } from '../../utils/ride';
import { BigSprite } from '../BigSprite';
import { RARITY_STYLES, TYPE_LOOKS } from '../cardLooks';
import { TypeBadge } from '../TypeBadge';
import { JuiceMaker } from './JuiceMaker';
import { STAT_LOOKS, WAY_LOOKS } from './rideLooks';

interface RideDetailProps {
  row: RideRow;
  data: RideData;
  onOpenSpawn: (name: string) => void;
  t: Translations;
}

const LINK = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-3 text-sm font-semibold text-white hover:border-slate-400 hover:bg-slate-700 cursor-pointer';

/** One Pokémon: its values for each way, in each form, and how to raise them. */
export const RideDetail: React.FC<RideDetailProps> = ({ row, data, onOpenSpawn, t }) => {
  const x = t.ridePage;
  const { entry } = row;
  const openCatching = useContext(OpenCatchingContext);
  const own = data.pokemon[entry.dexId!];
  const forms = own.forms ?? [];
  const [label, setLabel] = useState(row.form?.label ?? '');
  const form = forms.find((f) => f.label === label);
  const riding: Riding | null = form ? (form.ways ? { seats: form.seats!, ways: form.ways } : null) : own.ways ? { seats: own.seats!, ways: own.ways } : null;
  const types = form?.types ?? entry.types;
  const { icon: Icon, frame, band, mark } = TYPE_LOOKS[types[0] ?? 'normal'];

  return (
    <article className="flex flex-col gap-4">
      <header className={`relative flex items-center gap-4 overflow-hidden rounded-2xl border-2 bg-gradient-to-r p-3 pr-14 ${band} ${frame}`}>
        <Icon aria-hidden className={`absolute -bottom-8 -right-4 h-36 w-36 opacity-15 ${mark}`} />
        <BigSprite src={form?.sprite ?? entry.sprite} className="relative h-24 w-24 shrink-0 sm:h-32 sm:w-32" />
        <div className="relative min-w-0">
          <h2 className="break-words text-2xl font-extrabold leading-tight text-white">{entry.name}</h2>
          {form && <p className="text-sm font-semibold text-slate-100">{form.label}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {types.map((type) => (
              <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                <TypeBadge type={type} label={t.typeNames[type]} />
              </span>
            ))}
            <span className="inline-flex rounded-md bg-slate-950/70"><span className={`rounded-md border px-2 py-0.5 text-xs font-bold ${RARITY_STYLES[entry.rarity] ?? RARITY_STYLES.Unknown}`}>{t.rarityLabel(entry.rarity)}</span></span>
          </div>
        </div>
      </header>

      {forms.length > 0 && (
        <div role="group" aria-label={x.forms} className="flex flex-wrap gap-2">
          {['', ...forms.map((f) => f.label)].map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={label === name}
              onClick={() => setLabel(name)}
              className={`min-h-11 rounded-xl border-2 px-3 text-sm font-bold cursor-pointer ${label === name ? 'border-violet-300 bg-violet-300 text-slate-950' : 'border-slate-700 bg-slate-800 text-white hover:border-violet-300/70'}`}
            >
              {name || x.normal}
            </button>
          ))}
        </div>
      )}

      {riding ? (
        <>
          <p className="flex items-center gap-2 text-base font-bold text-white">
            <Users className="h-5 w-5 text-amber-300" />
            {x.seatCount(riding.seats)}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {getWays(riding).map((way) => {
              const { icon: WayIcon, text, box } = WAY_LOOKS[way];
              const style = x.styles[riding.ways[way]![0]];
              const [start, most] = getRange(riding, way, 'speed');
              return (
                <section key={way} className={`rounded-2xl border-2 p-3 sm:last:odd:col-span-2 ${box}`}>
                  <h3 className="flex items-center gap-2 text-base font-extrabold text-white">
                    <WayIcon className={`h-6 w-6 ${text}`} />
                    {x.ways[way]}
                    {style && <span className={`text-sm font-semibold ${text}`}>{style}</span>}
                  </h3>
                  <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
                    <span className="text-sm font-semibold text-slate-200">{x.stats.speed}</span>
                    <span className="text-4xl font-extrabold leading-none tabular-nums text-white">{start}</span>
                    {most > start && <span className="text-sm font-bold tabular-nums text-amber-200">{x.upTo(most)}</span>}
                  </p>
                  <dl className="mt-3 grid grid-cols-3 gap-2">
                    {RIDE_STATS.filter((stat) => stat !== 'speed').map((stat) => {
                      const { icon: StatIcon, text: color } = STAT_LOOKS[stat];
                      const [from, to] = getRange(riding, way, stat);
                      return (
                        <div key={stat} className="flex min-w-0 flex-col items-center rounded-xl bg-slate-950/60 px-1 py-2 text-center">
                          <dt className="flex flex-1 flex-col items-center gap-1 text-xs font-semibold leading-tight text-slate-300">
                            <StatIcon className={`h-4 w-4 ${color}`} />
                            {x.stats[stat]}
                          </dt>
                          <dd className="mt-1 text-lg font-extrabold leading-tight tabular-nums text-white">
                            {from}
                            {to > from && <span className="block text-xs font-bold text-amber-200">{x.upTo(to)}</span>}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </section>
              );
            })}
          </div>
          <section>
            <h3 className="text-base font-bold text-white">{x.juiceTitle}</h3>
            <p className="mb-2.5 mt-0.5 text-sm text-slate-300">{x.juiceHint}</p>
            <JuiceMaker data={data} rooms={Object.fromEntries(RIDE_STATS.map((stat) => [stat, getRoom(riding, stat)])) as Record<RideStat, number>} t={t} />
          </section>
        </>
      ) : (
        <p className="rounded-xl border-2 border-rose-400/60 bg-rose-500/10 p-3 text-sm font-semibold text-rose-100">{x.cannot}</p>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={() => onOpenSpawn(entry.name)} className={LINK}>
          <Compass className="h-4 w-4 text-emerald-300" />
          {x.toSpawns}
        </button>
        <button type="button" onClick={() => openCatching(entry.dexId!)} className={LINK}>
          <Target className="h-4 w-4 text-red-300" />
          {x.toCatching}
        </button>
      </div>
    </article>
  );
};
