import React from 'react';
import { Flame, RotateCcw } from 'lucide-react';
import type { HeldCard } from '../../types';
import type { Translations } from '../../i18n/translations';

/** Whether the item is still there after a battle. Shown only for items that work once. */
export const HeldBadge: React.FC<{ card: HeldCard; t: Translations }> = ({ card, t }) => {
  const x = t.held;
  if (!card.gone) return null;
  const lost = card.gone.length > 0;
  const Icon = lost ? Flame : RotateCcw;
  return (
    <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-bold ${lost ? 'bg-rose-400 text-slate-950' : 'bg-slate-800 text-slate-200'}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {lost ? x.lost : x.kept}
    </span>
  );
};
