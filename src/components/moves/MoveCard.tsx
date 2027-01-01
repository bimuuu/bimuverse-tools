import React from 'react';
import type { Language, MoveEntry, MoveInfo } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getThaiEffect } from '../../utils/battleTerms';
import { AreaCard } from '../AreaCard';
import { TYPE_LOOKS } from '../cardLooks';
import { getMoveEffects, MoveEffects } from './MoveEffects';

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
        <MoveEffects move={move} info={info} t={t} />
      </span>
      {getMoveEffects(move).length === 0 && <span className="line-clamp-3 text-sm leading-relaxed text-slate-200">{(lang === 'th' && getThaiEffect('move', id)) || info.desc}</span>}
      <span className="mt-auto text-[13px] font-semibold text-green-200">{x.learners(move.count)}</span>
    </AreaCard>
  );
};
