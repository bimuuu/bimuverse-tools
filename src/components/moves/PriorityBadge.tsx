import React from 'react';
import { ChevronsDown, ChevronsUp } from 'lucide-react';
import type { Translations } from '../../i18n/translations';

/** Marks a move that goes before or after the others whatever the speed. Nothing for normal moves. */
export const PriorityBadge: React.FC<{ priority?: number; t: Translations }> = ({ priority, t }) => {
  if (!priority) return null;
  const first = priority > 0;
  const Icon = first ? ChevronsUp : ChevronsDown;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-bold ${first ? 'bg-yellow-300 text-slate-950' : 'bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/60'}`}>
      <Icon aria-hidden className="h-3.5 w-3.5 shrink-0" />
      {t.movePriority(priority)}
    </span>
  );
};
