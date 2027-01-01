import React from 'react';
import type { Language, MoveEntry, MoveInfo } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getThaiEffect } from '../../utils/battleTerms';
import { MOVE_GOALS } from '../../utils/moves';
import { AreaCard } from '../AreaCard';
import { MOVE_GOAL_LOOKS, TYPE_LOOKS } from '../cardLooks';
import { PriorityBadge } from './PriorityBadge';

interface MoveCardProps {
  id: string;
  move: MoveEntry;
  info: MoveInfo;
  /** Names it in Thai as well. */
  withThai: boolean;
  onClick: () => void;
  lang: Language;
  t: Translations;
}

/** A move in the colour of its type: its numbers and what it does in a few words. */
export const MoveCard: React.FC<MoveCardProps> = ({ id, move, info, withThai, onClick, lang, t }) => {
  const x = t.movesPage;
  const look = TYPE_LOOKS[info.type];
  // Going first is told by the badge of the priority.
  const goals = MOVE_GOALS.filter((goal) => goal !== 'first' && move.goals?.[goal]);
  const facts: [label: string, value: string][] = [];
  if (info.accuracy || info.category !== 'status') facts.push([t.moveAccuracy, info.accuracy ? `${info.accuracy}%` : x.neverMisses]);
  facts.push(['PP', String(info.pp)]);

  return (
    <AreaCard
      look={look}
      icon={look.icon}
      title={info.name}
      subtitle={[withThai && move.th, t.typeNames[info.type], t.moveCategories[info.category]].filter(Boolean).join(' · ')}
      corner={
        info.power !== undefined && (
          <span className="block rounded-xl bg-slate-950/80 px-3 py-1.5 text-center">
            <span className="block text-2xl font-extrabold leading-none tabular-nums text-white">{info.power}</span>
            <span className="mt-0.5 block text-xs font-semibold text-slate-200">{t.movePower}</span>
          </span>
        )
      }
      onClick={onClick}
    >
      <span className="flex flex-wrap items-center gap-1.5">
        {facts.map(([label, value]) => (
          <span key={label} className="rounded-lg bg-slate-800 px-2.5 py-1 text-[13px] text-slate-200">
            {label} <strong className="tabular-nums text-white">{value}</strong>
          </span>
        ))}
        <PriorityBadge priority={info.priority} t={t} />
        {goals.map((goal) => {
          const { icon: Icon, tile } = MOVE_GOAL_LOOKS[goal];
          const chance = move.goals![goal]!;
          return (
            <span key={goal} className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[13px] font-bold text-slate-950 ${tile}`}>
              <Icon aria-hidden className="h-4 w-4 shrink-0" />
              {x.goals[goal]}
              {chance < 100 && ` ${Math.round(chance)}%`}
            </span>
          );
        })}
      </span>
      {goals.length === 0 && <span className="line-clamp-3 text-sm leading-relaxed text-slate-200">{(lang === 'th' && getThaiEffect('move', id)) || info.desc}</span>}
      <span className="mt-auto text-[13px] font-semibold text-green-200">{x.learners(move.count)}</span>
    </AreaCard>
  );
};
