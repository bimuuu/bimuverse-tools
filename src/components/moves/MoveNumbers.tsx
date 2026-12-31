import React from 'react';
import type { MoveCategory, MoveInfo } from '../../types';
import type { Translations } from '../../i18n/translations';
import { TypeBadge } from '../TypeBadge';

const CATEGORY_COLORS: Record<MoveCategory, string> = { physical: 'text-orange-300', special: 'text-sky-300', status: 'text-slate-300' };

/** Type, category, power and accuracy of a move in one line. */
export const MoveNumbers: React.FC<{ info: MoveInfo; className?: string; t: Translations }> = ({ info, className = '', t }) => (
  <span className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-400 ${className}`}>
    <span className="flex items-center gap-1.5">
      <TypeBadge type={info.type} label={t.typeNames[info.type]} />
      <span className={`font-semibold ${CATEGORY_COLORS[info.category]}`}>{t.moveCategories[info.category]}</span>
    </span>
    {info.power !== undefined && (
      <span>
        {t.movePower} <strong className="text-sm tabular-nums text-white">{info.power}</strong>
      </span>
    )}
    {(info.accuracy || info.category !== 'status') && (
      <span>
        {t.moveAccuracy} <strong className="text-sm tabular-nums text-white">{info.accuracy ? `${info.accuracy}%` : t.movesPage.neverMisses}</strong>
      </span>
    )}
    <span>
      PP <strong className="text-sm tabular-nums text-white">{info.pp}</strong>
    </span>
  </span>
);
