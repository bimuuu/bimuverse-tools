import React from 'react';
import { Check, ChevronRight, RotateCcw, ShieldAlert, Wand2 } from 'lucide-react';
import type { JourneyData, JourneyStop, Language, TrainerEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getRewardItem } from '../../utils/journey';
import { getStructureBiomes } from '../../utils/legendary';
import { getTeamWeaknessSummary } from '../../utils/typeEffectiveness';
import { BigSprite } from '../BigSprite';
import { ItemIcon } from '../items/ItemIcon';
import { ItemGuide } from '../legendary/ItemGuide';
import { TrainerBanner } from '../trainer/TrainerBanner';
import { getTrainerLook } from '../trainer/trainerLooks';
import { TypeBadge } from '../TypeBadge';

interface StopCardProps {
  data: JourneyData;
  stop: JourneyStop;
  /** The team in the chosen mode. */
  trainer: TrainerEntry;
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

const Part: React.FC<{ step: number; title: string; children: React.ReactNode }> = ({ step, title, children }) => (
  <section className="flex gap-3 border-t border-slate-800 pt-4">
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-400 text-base font-extrabold text-slate-950">{step}</span>
    <div className="flex min-w-0 flex-1 flex-col gap-2.5">
      <h3 className="flex min-h-8 items-center text-base font-extrabold text-white">{title}</h3>
      {children}
    </div>
  </section>
);

/** Something won, with its picture. */
const Reward: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <li className="flex items-center gap-2.5 rounded-xl bg-slate-800/80 px-2.5 py-2 text-sm font-semibold leading-tight text-white">
    <ItemIcon id={id} className="h-10 w-10" />
    <span className="min-w-0 break-words">{children}</span>
  </li>
);

/** One gym leader, Elite Four member or champion: where, how strong and what for. */
export const StopCard: React.FC<StopCardProps> = ({ data, stop, trainer, order, cap, level, state, ownRewards, onBeaten, onOpenTeam, onOpenBuilds, lang, t }) => {
  const j = t.journey;
  const l = t.legendary;
  const place = data.structures[stop.place];
  const { dim } = place;
  const isGym = stop.role === 'gym';
  const inLeague = !isGym && order > 9;
  const { region, team } = trainer;
  const bring = getTeamWeaknessSummary(team).slice(0, 4);
  const hasRewards = stop.items.length > 0 || stop.oneOf || stop.tms.length > 0 || stop.anyTm;
  return (
    <article className={`overflow-hidden rounded-2xl border-2 bg-slate-900 shadow-lg ${getTrainerLook(trainer).frame}`}>
      <TrainerBanner
        trainer={trainer}
        eyebrow={
          <span
            className={`mb-1 inline-block rounded-lg px-2 py-0.5 text-xs font-extrabold ${
              state === 'next' ? 'bg-indigo-300 text-slate-950' : state === 'done' ? 'bg-emerald-300 text-slate-950' : 'bg-slate-950/70 text-slate-100'
            }`}
          >
            {j.states[state]}
          </span>
        }
        facts={`${j.stop(order)} · ${j.roles[stop.role]}`}
        corner={
          <div className="rounded-xl bg-slate-950/70 px-2.5 py-1.5 text-center sm:px-3.5">
            <p className="text-xs font-medium text-slate-200">{j.cap}</p>
            <p className="text-xl font-extrabold leading-tight text-white sm:text-3xl">Lv. {cap}</p>
          </div>
        }
        t={t}
      />

      <div className="flex flex-col gap-4 p-3 sm:p-4">
        <button
          type="button"
          onClick={onBeaten}
          className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-base font-extrabold cursor-pointer ${
            state === 'done' ? 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-indigo-400 text-slate-950 hover:bg-indigo-300'
          }`}
        >
          {state === 'done' ? <RotateCcw className="h-5 w-5" /> : <Check strokeWidth={3} className="h-5 w-5" />}
          {state === 'done' ? j.undo : state === 'next' ? j.beat : j.beatUpTo}
        </button>

        <Part step={1} title={isGym ? j.findGym : j.findLeague}>
          <div className="rounded-xl bg-slate-800/80 px-3 py-2">
            <p className="text-sm font-bold text-white">{getStructureBiomes(data, stop.place, lang, t)}</p>
            <p className="text-xs text-slate-300">
              {isGym ? j.gymOf(stop.name) : place.name} · {l.apart(place.apart.toLocaleString('en-US'))}
            </p>
          </div>
          {inLeague ? (
            <p className="text-sm text-slate-300">{j.sameLeague}</p>
          ) : (
            <>
              {dim !== 'overworld' && <p className="text-sm font-bold text-amber-200">{j.inDimension(l.dims[dim])}</p>}
              <p className="text-sm text-slate-300">{l.useTable(data.items[place.finder!].en, data.items[place.table!].en)}</p>
              <ItemGuide key={stop.place} items={[[place.finder!, 1], [place.table!, 1]]} data={data} known={[stop.place]} lang={lang} t={t} />
              <p className="text-xs text-slate-400">
                {j.mapGuide} {l.seeker(data.items[data.seeker].en)}
              </p>
            </>
          )}
        </Part>

        <Part step={2} title={j.before}>
          {cap < 100 && (
            <p className="flex items-start gap-2 rounded-xl border border-amber-300/50 bg-amber-300/10 px-3 py-2 text-sm font-semibold text-amber-100">
              <ShieldAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
              {j.capRule(cap)}
            </p>
          )}
          {state === 'later' && order > 1 && <p className="text-sm text-slate-300">{j.orderRule}</p>}
          <button type="button" onClick={onOpenTeam} className="group rounded-xl bg-slate-800/80 p-2.5 text-left hover:bg-slate-800 cursor-pointer">
            <span className="mb-1 flex items-center justify-between gap-2 text-sm font-bold text-white">
              {j.teamLevel(level)}
              <span className="inline-flex shrink-0 items-center text-xs font-semibold text-indigo-200 group-hover:text-white">
                {j.team}
                <ChevronRight className="h-4 w-4" />
              </span>
            </span>
            <span className="grid grid-cols-3 gap-1 sm:grid-cols-6">
              {team.map((mon, idx) => (
                <span key={idx} className="flex min-w-0 flex-col items-center text-center">
                  <BigSprite src={mon.sprite} className="h-14 w-14" />
                  <span className="mt-1 w-full break-words text-xs font-semibold leading-tight text-slate-100">{mon.species}</span>
                </span>
              ))}
            </span>
          </button>
          {bring.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-white">
              <span className="mr-1">{t.teamWeaknessTitle}</span>
              {bring.map(({ type }) => (
                <TypeBadge key={type} type={type} label={t.typeNames[type]} size="md" />
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={onOpenBuilds}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-teal-300/60 bg-teal-300/10 px-3.5 text-sm font-bold text-teal-100 hover:bg-teal-300/20 cursor-pointer sm:self-start"
          >
            <Wand2 className="h-4 w-4 shrink-0" />
            {t.builds.openForTrainer}
          </button>
        </Part>

        {hasRewards && (
          <Part step={3} title={j.rewards}>
            <ul className="grid gap-2 sm:grid-cols-2">
              {stop.items.map((name) => (
                // The box is simply named "<region> Badges" in the game.
                <Reward key={name} id={getRewardItem(name, region)}>
                  {/ Badges$/.test(name) ? j.badgeBox(name) : name}
                </Reward>
              ))}
              {stop.oneOf && <Reward id={getRewardItem(stop.oneOf[0], region)}>{j.oneOf(stop.oneOf)}</Reward>}
              {stop.tms.length > 0 && <Reward id="tm:any">{j.tm(stop.tms)}</Reward>}
              {stop.anyTm && <Reward id="tm:any">{j.anyTm}</Reward>}
            </ul>
            {!ownRewards && <p className="text-xs text-slate-400">{j.rewardsMode}</p>}
          </Part>
        )}
      </div>
    </article>
  );
};
