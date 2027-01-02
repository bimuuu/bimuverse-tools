import React from 'react';
import { Archive, CircleDot, Gem, Swords, WalletCards, type LucideIcon } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { CARD_CHANCES, cardItem, type CardSource } from '../../utils/cards';
import { TYPE_LOOKS, type CardLook } from '../cardLooks';
import { ItemIcon } from '../items/ItemIcon';

const LOOKS: Record<CardSource, CardLook & { icon: LucideIcon }> = {
  drop: { ...TYPE_LOOKS.grass, icon: CircleDot },
  trainer: { ...TYPE_LOOKS.fire, icon: Swords },
  chest: { ...TYPE_LOOKS.ground, icon: Archive },
  raid: { ...TYPE_LOOKS.fairy, icon: Gem },
  gacha: { ...TYPE_LOOKS.water, icon: CircleDot },
};

/** One way to get a card or a pack, with its chance as the first thing to see. */
export const SourceCard: React.FC<{ source: CardSource; className?: string; t: Translations }> = ({ source, className = '', t }) => {
  const c = t.cards;
  const { frame, band, tile, mark, icon: Icon } = LOOKS[source];
  const { name, text } = c.sources[source];
  const chance = CARD_CHANCES[source];
  return (
    <li className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-slate-900 shadow-lg ${frame} ${className}`}>
      <div className={`relative flex items-center gap-3 overflow-hidden bg-gradient-to-r p-4 ${band}`}>
        <Icon aria-hidden className={`absolute -bottom-5 -right-3 h-24 w-24 opacity-15 ${mark}`} />
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-slate-950 ${tile}`}>
          <Icon aria-hidden className="h-7 w-7" />
        </span>
        <h3 className="relative min-w-0 text-lg font-extrabold leading-tight text-white">{name}</h3>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center gap-3">
          {source === 'drop' ? <WalletCards aria-hidden className="h-10 w-10 shrink-0 text-emerald-300" /> : <ItemIcon id={cardItem('booster_pack')} className="h-10 w-10" />}
          {typeof chance === 'number' ? (
            <p className="min-w-0 leading-tight">
              <span className="block text-3xl font-extrabold tabular-nums text-white">{chance}%</span>
              <span className="text-sm text-slate-300">{c.oneIn(Math.round(100 / chance), source as 'drop' | 'trainer' | 'chest')}</span>
            </p>
          ) : (
            <p className="min-w-0 leading-tight">
              <span className="block text-3xl font-extrabold tabular-nums text-white">
                {chance[0]}–{chance[chance.length - 1]}%
              </span>
              <span className="text-sm text-slate-300">{c.steps[source as 'raid' | 'gacha']}</span>
            </p>
          )}
        </div>
        {typeof chance !== 'number' && (
          <ul className={`grid gap-1 text-center ${source === 'raid' ? 'grid-cols-4 lg:grid-cols-7' : 'grid-cols-3 lg:grid-cols-5'}`}>
            {chance.map((percent, index) => (
              <li key={index} className="min-w-0 rounded-lg bg-slate-800 px-0.5 py-1.5 leading-tight">
                <span className="block text-xs font-semibold text-slate-300">{source === 'raid' ? `${index + 1}★` : c.capsules[index]}</span>
                <span className="block text-sm font-extrabold tabular-nums text-white">{percent}%</span>
              </li>
            ))}
          </ul>
        )}
        <p className="text-sm leading-relaxed text-slate-200">{text}</p>
      </div>
    </li>
  );
};
