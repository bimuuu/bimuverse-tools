import React from 'react';
import { ArrowRight, BarChart3, GitBranch, ShieldAlert, ThumbsUp, Wand2 } from 'lucide-react';
import type { SpawnEntry, StartData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { isHard, type StarterEntry } from '../../utils/start';
import { StarButton } from '../StarButton';
import { BigSprite } from '../BigSprite';
import { TrainerEmblem } from '../trainer/TrainerEmblem';
import { TypeBadge } from '../TypeBadge';
import { EaseBar } from './EaseBar';

interface StarterDetailProps {
  entry: StarterEntry;
  data: StartData;
  pokemonOf: (dex: number) => SpawnEntry;
  onOpenSpawn: (name: string) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenEvolution: (dexId: number) => void;
  t: Translations;
}

/** One starter: what it becomes, how it does in each of the first gyms, and who helps where it loses. */
export const StarterDetail: React.FC<StarterDetailProps> = ({ entry: { starter, group }, data, pokemonOf, onOpenSpawn, onOpenBuilds, onOpenEvolution, t }) => {
  const x = t.start;
  const mon = pokemonOf(starter.dex);
  const stages = starter.line.map(([dex, level, form]) => {
    const look = form ? data.forms[`${dex}/${form}`] : undefined;
    const { name, sprite, types } = pokemonOf(dex);
    return { dex, level, form, name: form ? `${name} (${form})` : name, sprite: look?.sprite ?? sprite, types: look?.types ?? types };
  });
  const hard = starter.gyms.flatMap((fight, i) => (isHard(fight, data.gyms[i].team) ? [data.gyms[i].name] : []));
  const last = stages[stages.length - 1];
  const links = [
    { icon: BarChart3, label: x.openSpawn, open: () => onOpenSpawn(mon.name) },
    { icon: Wand2, label: x.openBuilds, open: () => onOpenBuilds(last?.dex ?? starter.dex, last?.form) },
    { icon: GitBranch, label: x.openEvolution, open: () => onOpenEvolution(starter.dex) },
  ];

  return (
    <article className="flex flex-col gap-4 text-sm text-slate-200">
      <header className="relative flex items-center gap-4 pr-12">
        <StarButton star={starter.dex} name={mon.name} className="right-0 top-13" t={t} />
        <span className="shrink-0 rounded-2xl bg-slate-950/60 p-2">
          <BigSprite src={mon.sprite} className="h-24 w-24" />
        </span>
        <div className="min-w-0">
          <h2 className="text-2xl font-extrabold leading-tight text-white">{mon.name}</h2>
          <p className="text-sm text-slate-400">{x.region(data.groups.find((g) => g.id === group)!.name)}</p>
          <span className="mt-1.5 flex flex-wrap gap-1.5">
            {mon.types.map((type) => (
              <TypeBadge key={type} type={type} label={t.typeNames[type]} />
            ))}
          </span>
        </div>
      </header>
      <EaseBar gyms={starter.gyms} data={data} t={t} />
      <p className={`flex items-center gap-3 rounded-xl border p-3 text-base font-bold ${hard.length ? 'border-rose-400/50 bg-rose-400/10 text-rose-50' : 'border-lime-300/50 bg-lime-300/10 text-lime-50'}`}>
        {hard.length ? <ShieldAlert className="h-5 w-5 shrink-0 text-rose-300" /> : <ThumbsUp className="h-5 w-5 shrink-0 text-lime-300" />}
        {hard.length ? x.watch(hard.join(', ')) : x.watchNone}
      </p>

      <section>
        <h3 className="mb-2 text-base font-bold text-white">{x.line}</h3>
        {stages.length ? (
          <ol className="grid grid-cols-2 gap-2">
            {stages.map((stage) => (
              <li key={stage.dex} className="flex min-w-0 flex-col items-center gap-1.5 rounded-xl bg-slate-800/80 px-2 pb-3 pt-2 text-center">
                <BigSprite src={stage.sprite} className="h-24 w-24" />
                <span className="font-bold leading-tight text-white">{stage.name}</span>
                <span className="rounded-lg bg-amber-300 px-2 py-0.5 text-xs font-extrabold text-slate-950">{stage.level ? x.atLevel(stage.level) : x.byFriendship}</span>
                <span className="flex flex-wrap justify-center gap-1">
                  {stage.types.map((type) => (
                    <TypeBadge key={type} type={type} label={t.typeNames[type]} />
                  ))}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="rounded-xl bg-slate-800/80 p-3">{x.noLine}</p>
        )}
      </section>

      <section>
        <h3 className="text-base font-bold text-white">{x.gymsTitle}</h3>
        <p className="mb-2 mt-0.5 text-slate-400">{x.gymsHint}</p>
        <ol className="flex flex-col gap-2">
          {starter.gyms.map((fight, i) => {
            const [dex, beaten, move, stop] = fight;
            const { name, team } = data.gyms[i];
            const lost = isHard(fight, team);
            const helpers = lost
              ? data.early
                  .filter((e) => e.gyms[i][1] >= 3)
                  .sort((a, b) => b.gyms[i][1] - a.gyms[i][1])
                  .slice(0, 3)
              : [];
            return (
              <li key={name} className={`rounded-xl p-3 ${lost ? 'bg-rose-500/20' : 'bg-slate-800/80'}`}>
                <div className="flex items-center gap-3">
                  <TrainerEmblem spot={{ region: 'kanto', order: i + 1 }} className="h-11 w-11" />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-base font-extrabold leading-tight text-white">{name}</h4>
                    <p className="text-slate-300">{x.by(pokemonOf(dex).name, data.caps[i])}</p>
                  </div>
                  <span className={`shrink-0 text-xl font-extrabold tabular-nums ${lost ? 'text-rose-200' : 'text-white'}`}>
                    <span aria-hidden>
                      {beaten}/{team}
                    </span>
                    <span className="sr-only">{x.beats(name, beaten, team)}</span>
                  </span>
                </div>
                <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                  <div className="flex gap-1.5">
                    <dt className="text-slate-400">{x.move}</dt>
                    <dd className="font-semibold text-white">{move}</dd>
                  </div>
                  {stop && (
                    <div className="flex gap-1.5">
                      <dt className="text-slate-400">{x.stop}</dt>
                      <dd className="font-semibold text-white">{stop}</dd>
                    </div>
                  )}
                </dl>
                {helpers.length > 0 && (
                  <div className="mt-2.5 border-t border-rose-300/25 pt-2.5">
                    <p className="mb-1.5 font-semibold text-rose-50">{x.helpers}</p>
                    <ul className="flex flex-wrap gap-2">
                      {helpers.map((e) => {
                        const helper = pokemonOf(e.dex);
                        return (
                          <li key={e.dex}>
                            <button
                              type="button"
                              onClick={() => onOpenSpawn(helper.name)}
                              className="flex min-h-12 items-center gap-2 rounded-xl bg-slate-950/70 py-1 pl-1.5 pr-3 font-bold text-white hover:bg-slate-950 cursor-pointer"
                            >
                              <BigSprite src={helper.sprite} className="h-10 w-10" />
                              {helper.name}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section>
        <h3 className="mb-2 text-base font-bold text-white">{x.more}</h3>
        <div className="grid gap-2 sm:grid-cols-3">
          {links.map(({ icon: Icon, label, open }) => (
            <button
              key={label}
              type="button"
              onClick={open}
              className="flex min-h-12 items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 text-left font-semibold text-white hover:border-lime-300/70 cursor-pointer"
            >
              <Icon className="h-5 w-5 shrink-0 text-lime-300" />
              <span className="flex-1">{label}</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
            </button>
          ))}
        </div>
      </section>
    </article>
  );
};
