import React from 'react';
import { Check, Gift, MapPin, RotateCcw, Swords, Users, Wand2 } from 'lucide-react';
import type { JourneyData, JourneyStop, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getStructureBiomes } from '../../utils/legendary';
import { ItemGuide } from '../legendary/ItemGuide';
import { Panel } from '../Panel';

interface StopCardProps {
  data: JourneyData;
  stop: JourneyStop;
  order: number;
  cap: number;
  level: number;
  state: 'next' | 'done' | 'later';
  /** Rewards were read for the modpack's own mode. */
  ownRewards: boolean;
  onBeaten: () => void;
  onOpenTeam: () => void;
  onOpenBuilds: () => void;
  lang: Language;
  t: Translations;
}

const Part: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
  <section className="flex flex-col gap-2 border-t border-slate-800 pt-4">
    <h3 className="flex items-center gap-2 text-sm font-bold text-slate-100">
      {icon}
      {title}
    </h3>
    {children}
  </section>
);

/** One gym leader, Elite Four member or champion: where, how strong and what for. */
export const StopCard: React.FC<StopCardProps> = ({ data, stop, order, cap, level, state, ownRewards, onBeaten, onOpenTeam, onOpenBuilds, lang, t }) => {
  const j = t.journey;
  const l = t.legendary;
  const place = data.structures[stop.place];
  const { dim } = place;
  const isGym = stop.role === 'gym';
  const inLeague = !isGym && order > 9;
  const rewards = [
    // The box is simply named "<region> Badges" in the game.
    ...stop.items.map((name) => (/ Badges$/.test(name) ? j.badgeBox(name) : name)),
    ...(stop.oneOf ? [j.oneOf(stop.oneOf)] : []),
    ...(stop.tms.length ? [j.tm(stop.tms)] : []),
    ...(stop.anyTm ? [j.anyTm] : []),
  ];
  return (
    <Panel as="article" border={state === 'next' ? 'border border-indigo-400/60' : undefined} className="flex flex-col gap-4 sm:p-5">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span
            className={`mb-1.5 inline-block rounded-lg px-2 py-0.5 text-xs font-semibold ${
              state === 'next' ? 'bg-indigo-400 text-slate-950' : state === 'done' ? 'bg-emerald-500/20 text-emerald-200' : 'bg-slate-800 text-slate-300'
            }`}
          >
            {j.states[state]}
          </span>
          <h2 className="text-xl font-extrabold text-white sm:text-2xl">{stop.name}</h2>
          <p className="mt-0.5 text-sm text-slate-400">
            {j.stop(order)} · {j.roles[stop.role]}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xs font-medium text-slate-400">{j.cap}</p>
          <p className="text-2xl font-extrabold leading-tight text-indigo-200 sm:text-3xl">Lv. {cap}</p>
          <p className="mt-0.5 text-xs text-slate-400">{j.teamLevel(level)}</p>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onBeaten}
          className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold cursor-pointer ${
            state === 'done' ? 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-indigo-400 text-slate-950 hover:bg-indigo-300'
          }`}
        >
          {state === 'done' ? <RotateCcw className="h-4 w-4" /> : <Check className="h-4 w-4" />}
          {state === 'done' ? j.undo : state === 'next' ? j.beat : j.beatUpTo}
        </button>
        <button
          type="button"
          onClick={onOpenTeam}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-amber-500/50 bg-amber-500/15 px-3.5 text-sm font-semibold text-amber-100 hover:bg-amber-500/25 cursor-pointer"
        >
          <Users className="h-4 w-4" />
          {j.team}
        </button>
        <button
          type="button"
          onClick={onOpenBuilds}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-teal-500/50 bg-teal-500/15 px-3.5 text-sm font-semibold text-teal-100 hover:bg-teal-500/25 cursor-pointer"
        >
          <Wand2 className="h-4 w-4" />
          {t.builds.openForTrainer}
        </button>
      </div>

      <Part icon={<MapPin className="h-4 w-4 shrink-0 text-emerald-400" />} title={isGym ? j.findGym : j.findLeague}>
        <div className="rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2">
          <p className="text-sm font-semibold text-slate-100">{isGym ? j.gymOf(stop.name) : place.name}</p>
          <p className="text-xs text-slate-400">
            {getStructureBiomes(data, stop.place, lang, t)} · {l.apart(place.apart.toLocaleString('en-US'))}
          </p>
        </div>
        {inLeague ? (
          <p className="text-sm text-slate-300">{j.sameLeague}</p>
        ) : (
          <>
            <p className="text-sm text-slate-300">
              {l.useTable(data.items[place.finder!].en, data.items[place.table!].en)}
              {dim !== 'overworld' && <span className="mt-1 block font-medium text-amber-200">{j.inDimension(l.dims[dim])}</span>}
            </p>
            <ItemGuide key={stop.place} items={[[place.finder!, 1], [place.table!, 1]]} data={data} known={[stop.place]} lang={lang} t={t} />
            <p className="text-xs text-slate-400">
              {j.mapGuide} {l.seeker(data.items[data.seeker].en)}
            </p>
          </>
        )}
      </Part>

      <Part icon={<Swords className="h-4 w-4 shrink-0 text-amber-300" />} title={j.before}>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-300">
          <li>{j.capRule(cap)}</li>
          {order > 1 && <li>{j.orderRule}</li>}
        </ul>
      </Part>

      {rewards.length > 0 && (
        <Part icon={<Gift className="h-4 w-4 shrink-0 text-pink-300" />} title={j.rewards}>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-300">
            {rewards.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          {!ownRewards && <p className="text-xs text-slate-400">{j.rewardsMode}</p>}
        </Part>
      )}
    </Panel>
  );
};
