import React from 'react';
import { Gauge, Shield, Swords } from 'lucide-react';
import type { BattleData } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { Counter } from '../../utils/counters';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { PartnerWarning } from '../builds/PartnerWarning';
import { TypeBadge } from '../TypeBadge';
import { describeCounter, VERDICT_BADGES } from './counterText';

interface CounterCardProps {
  counter: Counter;
  name: string;
  sprite: string;
  /** Where it comes from, at the bottom. */
  note?: string;
  onOpen: () => void;
  battle: BattleData;
  t: Translations;
}

/** A Pokémon to send, the move to use and how the fight goes. */
export const CounterCard: React.FC<CounterCardProps> = ({ counter, name, sprite, note, onOpen, battle, t }) => {
  const look = TYPE_LOOKS[counter.types[0] ?? 'normal'];
  const Mark = look.icon;
  const { verdict, move, beats, lasts, faster } = describeCounter(counter.matchups, battle, t);
  const line = 'flex items-start gap-2 text-sm leading-snug text-slate-100';
  return (
    <button type="button" onClick={onOpen} className={`relative flex h-full w-full flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 text-left shadow-lg card-lift cursor-pointer ${look.frame}`}>
      <span className={`relative flex w-full items-center gap-3 overflow-hidden bg-gradient-to-r p-3 ${look.band}`}>
        <Mark aria-hidden className={`absolute -bottom-6 -right-4 h-28 w-28 opacity-15 ${look.mark}`} />
        <span className="relative shrink-0 rounded-xl bg-slate-950/50 p-1.5">
          <BigSprite src={sprite} className="card-picture h-20 w-20" />
        </span>
        <span className="relative min-w-0 flex-1">
          <span className="block break-words text-lg font-extrabold leading-tight text-white">{name}</span>
          <span className="mt-1.5 flex flex-wrap gap-1.5">
            {counter.types.map((type) => (
              <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                <TypeBadge type={type} label={t.typeNames[type]} />
              </span>
            ))}
          </span>
          <span className={`mt-1.5 inline-block rounded-lg px-2 py-0.5 text-xs font-bold ${VERDICT_BADGES[verdict]}`}>{t.builds.verdicts[verdict]}</span>
        </span>
      </span>
      <span className="flex w-full flex-1 flex-col gap-2 p-3">
        {move ? (
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-300">
            {t.builds.use} <strong className="text-base font-extrabold leading-tight text-white">{move.name}</strong>
            <PartnerWarning move={counter.matchups[0].best?.id} foe={counter.matchups[0].foe} t={t} />
          </span>
        ) : (
          <span className="text-sm text-slate-300">{t.builds.nothingWorks}</span>
        )}
        <span className={line}>
          <Swords aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          {beats}
        </span>
        <span className={line}>
          <Shield aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
          {lasts}
        </span>
        <span className={line}>
          <Gauge aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${faster ? 'text-yellow-300' : 'text-slate-400'}`} />
          {faster ? t.builds.faster : t.builds.slower}
        </span>
        {note && <span className="mt-auto border-t border-slate-800 pt-2 text-xs text-slate-400">{note}</span>}
      </span>
    </button>
  );
};
