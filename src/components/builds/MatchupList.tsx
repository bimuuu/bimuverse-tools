import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { BattleData } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { Matchup, Verdict } from '../../utils/buildAdvisor';
import { PokemonSprite, TypeBadge } from '../TypeBadge';

const VERDICT_STYLES: Record<Verdict, string> = {
  good: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200',
  even: 'border-amber-500/50 bg-amber-500/15 text-amber-200',
  avoid: 'border-rose-500/50 bg-rose-500/15 text-rose-200',
};
const VERDICTS: Verdict[] = ['good', 'even', 'avoid'];

/** The team member to send against a foe. */
export interface Sender {
  name: string;
  sprite: string;
  /** Other members that also do well. */
  others: string[];
}

interface MatchupListProps {
  matchups: Matchup[];
  /** One per matchup when the list is about a whole team. */
  senders?: Sender[];
  trainerName: string;
  battle: BattleData;
  t: Translations;
}

export const MatchupList: React.FC<MatchupListProps> = ({
  matchups,
  senders,
  trainerName,
  battle,
  t,
}) => {
  const [open, setOpen] = useState<number | null>(null);
  const unhandled = senders ? matchups.filter((m) => m.verdict === 'avoid').map((m) => m.foe.species) : [];

  const moveLine = (move: Matchup['best']) => {
    if (!move) return null;
    const { min, max } = move.damage;
    const hits = Math.ceil(100 / ((min + max) / 2));
    return (
      <>
        <span className="font-semibold text-white">{battle.moves[move.id].name}</span>{' '}
        <span>{t.builds.ofHp(Math.round(min), Math.round(max))}</span>
        {max > 0 && <span className="text-slate-400"> · {t.builds.hitsToKo(hits)}</span>}
      </>
    );
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-white">{senders ? t.builds.teamMatchups(trainerName) : t.builds.matchups(trainerName)}</h2>
          <p className="text-xs text-slate-400">{t.builds.matchupsHint}</p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
          {VERDICTS.map((v) => (
            <span key={v} className={`rounded-lg border px-2 py-0.5 ${VERDICT_STYLES[v]}`}>
              {t.builds.verdicts[v]} {matchups.filter((m) => m.verdict === v).length}
            </span>
          ))}
        </div>
      </div>
      {unhandled.length > 0 && (
        <p className="mb-3 rounded-lg border border-rose-500/30 bg-rose-950/20 px-3 py-2 text-xs leading-relaxed text-rose-200">
          {t.builds.unhandled(unhandled.join(', '))}
        </p>
      )}
      <ul className="grid grid-cols-1 items-start gap-2 lg:grid-cols-2">
        {matchups.map(({ foe, formLabel, types, verdict, faster, best, worst }, idx) => {
          const usable = best && best.damage.max > 0 ? best : null;
          const threat = worst && worst.damage.max > 0 ? worst : null;
          const expanded = open === idx;
          const sender = senders?.[idx];
          return (
            <li key={`${foe.species}-${idx}`} className="rounded-xl border border-slate-800 bg-slate-950/50">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : idx)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-slate-800/50 cursor-pointer"
              >
                <PokemonSprite src={foe.sprite} alt="" className="h-11 w-11 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-white">
                    {foe.species}
                    {formLabel && <span className="text-violet-200"> ({formLabel})</span>}{' '}
                    <span className="text-xs font-normal text-slate-400">Lv.{foe.level}</span>
                  </span>
                  <span className="block text-xs leading-relaxed text-slate-300">
                    {sender && (
                      <>
                        <img src={sender.sprite} alt="" className="-my-1 mr-0.5 inline-block h-6 w-6 object-contain" />
                        {t.builds.send} <span className="font-semibold text-white">{sender.name}</span> ·{' '}
                      </>
                    )}
                    {usable ? (
                      <>
                        {t.builds.use} <span className="font-semibold text-teal-200">{battle.moves[usable.id].name}</span>
                      </>
                    ) : (
                      t.builds.nothingWorks
                    )}
                  </span>
                </span>
                <span className={`shrink-0 rounded-lg border px-2 py-0.5 text-xs font-semibold ${VERDICT_STYLES[verdict]}`}>
                  {t.builds.verdicts[verdict]}
                </span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 ${expanded ? 'rotate-180' : ''}`} />
              </button>
              {expanded && (
                <div className="flex flex-col gap-1 border-t border-slate-800 px-3 py-2 text-xs leading-relaxed text-slate-300">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {types.map((type) => (
                      <TypeBadge key={type} type={type} label={t.typeNames[type]} />
                    ))}
                    <span className={faster ? 'text-emerald-300' : 'text-rose-300'}>
                      {faster ? t.builds.faster : t.builds.slower}
                    </span>
                  </div>
                  <p>{usable ? <>{t.builds.use}: {moveLine(usable)}</> : t.builds.nothingWorks}</p>
                  {sender && sender.others.length > 0 && <p>{t.builds.othersToo(sender.others.join(', '))}</p>}
                  <p>{threat ? <>{t.builds.foeBest}: {moveLine(threat)}</> : t.builds.foeNothing}</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};
