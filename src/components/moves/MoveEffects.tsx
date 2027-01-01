import React from 'react';
import type { MoveEntry, MoveInfo } from '../../types';
import type { Translations } from '../../i18n/translations';
import { MOVE_GOALS } from '../../utils/moves';
import { MOVE_GOAL_LOOKS } from '../cardLooks';
import { PriorityBadge } from './PriorityBadge';

/** What a move does in a few words; going first is told by the badge of the priority. */
export const getMoveEffects = (move: MoveEntry) => MOVE_GOALS.filter((goal) => goal !== 'first' && move.goals?.[goal]);

/** The priority and the effects of a move as badges, with the chance when it is not certain. */
export const MoveEffects: React.FC<{ move: MoveEntry; info: MoveInfo; t: Translations }> = ({ move, info, t }) => (
  <>
    <PriorityBadge priority={info.priority} t={t} />
    {getMoveEffects(move).map((goal) => {
      const { icon: Icon, tile } = MOVE_GOAL_LOOKS[goal];
      const chance = move.goals![goal]!;
      return (
        <span key={goal} className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[13px] font-bold text-slate-950 ${tile}`}>
          <Icon aria-hidden className="h-4 w-4 shrink-0" />
          {t.movesPage.goals[goal]}
          {chance < 100 && ` ${Math.round(chance)}%`}
        </span>
      );
    })}
  </>
);
