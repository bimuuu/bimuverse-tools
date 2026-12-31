import React, { useContext } from 'react';
import { Check, Map as MapIcon, Wand2 } from 'lucide-react';
import type { BattleData, BuildsData, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { Attack } from '../../utils/buildAdvisor';
import type { Counter } from '../../utils/counters';
import { HuntContext } from '../../utils/openItem';
import { BigSprite } from '../BigSprite';
import { BuildCard } from '../builds/BuildCard';
import { TYPE_LOOKS } from '../cardLooks';
import { TypeBadge } from '../TypeBadge';
import { VERDICT_BADGES } from './counterText';

interface CounterDetailProps {
  counter: Counter;
  name: string;
  sprite: string;
  foeName: string;
  level: number;
  /** It is already in the visitor's team, so there is no need to go and catch it. */
  owned: boolean;
  onOpenBuilds: () => void;
  battle: BattleData;
  builds: BuildsData;
  lang: Language;
  t: Translations;
}

/** The fight against each set of the foe, and the set to use for it. */
export const CounterDetail: React.FC<CounterDetailProps> = ({ counter, name, sprite, foeName, level, owned, onOpenBuilds, battle, builds, lang, t }) => {
  const x = t.counters;
  const hunt = useContext(HuntContext);
  const wish = { dexId: counter.dexId, form: counter.form };
  const inPlan = hunt.has(wish);
  const look = TYPE_LOOKS[counter.types[0] ?? 'normal'];
  const Mark = look.icon;
  const attack = (label: string, move: Attack | null, none: string) =>
    move && move.damage.max > 0 ? (
      <p>
        {label}: <strong className="font-bold text-white">{move.name ?? battle.moves[move.id].name}</strong> {t.builds.ofHp(Math.round(move.damage.min), Math.round(move.damage.max))}
      </p>
    ) : (
      <p>{none}</p>
    );
  const action = 'inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border-2 px-3 text-sm font-bold cursor-pointer sm:flex-none sm:px-5';

  return (
    <article className="flex flex-col gap-4">
      <header className={`relative -mx-4 -mt-4 flex items-center gap-4 overflow-hidden bg-gradient-to-r px-4 pb-4 pr-14 pt-5 sm:-mx-5 sm:-mt-5 sm:px-5 sm:pr-16 ${look.band}`}>
        <Mark aria-hidden className={`absolute -bottom-10 right-2 h-40 w-40 opacity-15 ${look.mark}`} />
        <div className="relative shrink-0 rounded-2xl bg-slate-950/50 p-2">
          <BigSprite src={sprite} className="h-24 w-24" />
        </div>
        <div className="relative min-w-0">
          <h2 className="break-words text-2xl font-extrabold leading-tight text-white">{name}</h2>
          <p className="mt-0.5 text-sm font-semibold text-slate-100">{x.against(foeName)}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {counter.types.map((type) => (
              <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                <TypeBadge type={type} label={t.typeNames[type]} />
              </span>
            ))}
          </div>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onOpenBuilds} className={`${action} border-teal-300 bg-teal-300 text-slate-950 hover:bg-teal-200`}>
          <Wand2 aria-hidden className="h-4 w-4 shrink-0" />
          {t.navBuilds}
        </button>
        {!owned && (
          <button
            type="button"
            aria-pressed={inPlan}
            disabled={hunt.full && !inPlan}
            onClick={() => hunt.toggle(wish)}
            className={`${action} disabled:cursor-default disabled:opacity-50 ${inPlan ? 'border-lime-400 bg-lime-400 text-slate-950 hover:bg-lime-300' : 'border-lime-400/60 bg-lime-400/10 text-lime-100 hover:bg-lime-400/25'}`}
          >
            {inPlan ? <Check aria-hidden className="h-4 w-4 shrink-0" /> : <MapIcon aria-hidden className="h-4 w-4 shrink-0" />}
            {inPlan ? t.hunt.inPlan : hunt.full ? t.hunt.fullShort : t.navHunt}
          </button>
        )}
      </div>

      <section>
        <h3 className="mb-2 text-base font-bold text-white">{x.fightTitle}</h3>
        <ul className={`grid gap-2 ${counter.matchups.length > 1 ? 'md:grid-cols-2' : ''}`}>
          {counter.matchups.map(({ foe, verdict, best, worst, opener }) => (
            <li key={foe.slot} className="rounded-xl border border-slate-700 bg-slate-950/50 p-3 text-sm leading-relaxed text-slate-300">
              <div className="mb-1 flex items-center justify-between gap-2">
                <h4 className="font-bold text-white">{counter.matchups.length > 1 ? x.ifSet(t.builds.roles[foe.mon.role] ?? foe.mon.role) : foeName}</h4>
                <span className={`shrink-0 rounded-lg px-2 py-0.5 text-xs font-bold ${VERDICT_BADGES[verdict]}`}>{t.builds.verdicts[verdict]}</span>
              </div>
              {attack(t.builds.use, best, t.builds.nothingWorks)}
              {attack(t.builds.foeBest, opener ?? worst, t.builds.foeNothing)}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="mb-3 text-base font-bold text-white">{x.setTitle}</h3>
        <BuildCard build={counter.build} level={level} battle={battle} data={builds} lang={lang} t={t} />
      </section>
    </article>
  );
};
