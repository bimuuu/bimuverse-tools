import React from 'react';
import { Wand2 } from 'lucide-react';
import type { BattleData, BuildsData, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { Attack } from '../../utils/buildAdvisor';
import type { Counter } from '../../utils/counters';
import { BuildCard } from '../builds/BuildCard';
import { PartnerWarning } from '../builds/PartnerWarning';
import { HuntButton } from '../hunt/HuntButton';
import { VERDICT_BADGES } from './counterText';
import { PokemonWindowHeader } from '../pokemon/PokemonWindowHeader';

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
  const wish = { dexId: counter.dexId, form: counter.form };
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
      <PokemonWindowHeader
        name={name}
        sprite={sprite}
        types={counter.types}
        note={x.against(foeName)}
        t={t}
      />

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onOpenBuilds} className={`${action} border-teal-300 bg-teal-300 text-slate-950 hover:bg-teal-200`}>
          <Wand2 aria-hidden className="h-4 w-4 shrink-0" />
          {t.navBuilds}
        </button>
        {!owned && (
          <HuntButton wish={wish} name={name} className="flex-1 px-3 sm:flex-none sm:px-5" t={t} />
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
              <PartnerWarning move={best?.id} foe={foe} t={t} />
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
