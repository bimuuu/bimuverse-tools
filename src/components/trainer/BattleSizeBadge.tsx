import React from 'react';
import type { TrainerEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getBattleSize } from '../../utils/trainers';

interface BattleSizeBadgeProps {
  trainer: Pick<TrainerEntry, 'id' | 'mode'>;
  t: Translations;
}

/** Tells that a trainer sends out two or three at once. Nothing for the usual one against one. */
export const BattleSizeBadge: React.FC<BattleSizeBadgeProps> = ({ trainer, t }) => {
  const size = getBattleSize(trainer);
  return size === 1 ? null : (
    <span className="shrink-0 whitespace-nowrap rounded-md bg-violet-300 px-1.5 py-0.5 text-xs font-extrabold leading-tight text-slate-950">{t.battleSize(size)}</span>
  );
};
