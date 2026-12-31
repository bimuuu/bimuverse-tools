import React from 'react';
import type { MoveCategory, MoveInfo } from '../../types';
import type { Translations } from '../../i18n/translations';
import { TypeBadge } from '../TypeBadge';

const CATEGORY_COLORS: Record<MoveCategory, string> = { physical: 'text-orange-300', special: 'text-sky-300', status: 'text-slate-300' };

/** Power, accuracy and PP in three boxes of the same place on every card, so that moves can be compared down a list. */
export const MoveBoxes: React.FC<{ info: MoveInfo; t: Translations }> = ({ info, t }) => {
  const harmless = info.category === 'status';
  const boxes: [string, React.ReactNode][] = [
    [t.movePower, info.power ?? '–'],
    [t.moveAccuracy, info.accuracy ? `${info.accuracy}%` : harmless ? '–' : t.movesPage.neverMisses],
    ['PP', info.pp],
  ];
  return (
    <span className="grid w-full grid-cols-3 gap-1.5">
      {boxes.map(([label, value]) => (
        <span key={label} className="flex min-w-0 flex-col items-center justify-center rounded-lg bg-slate-950/60 px-1 py-1.5 text-center">
          <span className="text-[11px] font-medium leading-none text-slate-400">{label}</span>
          <span className={`mt-1 font-extrabold leading-tight tabular-nums ${value === '–' ? 'text-slate-500' : 'text-white'} ${value === t.movesPage.neverMisses ? 'text-xs leading-5' : 'text-base leading-5'}`}>{value}</span>
        </span>
      ))}
    </span>
  );
};

/** Type and category of a move. */
export const MoveKind: React.FC<{ info: MoveInfo; t: Translations }> = ({ info, t }) => (
  <span className="flex flex-wrap items-center gap-1.5 text-xs">
    <TypeBadge type={info.type} label={t.typeNames[info.type]} />
    <span className={`font-semibold ${CATEGORY_COLORS[info.category]}`}>{t.moveCategories[info.category]}</span>
  </span>
);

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
