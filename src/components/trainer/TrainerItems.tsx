import React from 'react';
import { Backpack } from 'lucide-react';
import type { TrainerEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { ItemIcon } from '../items/ItemIcon';

interface TrainerItemsProps {
  trainer: Pick<TrainerEntry, 'fullRestores' | 'itemUses'>;
  /** How to keep them from healing. */
  tip?: boolean;
  className?: string;
  t: Translations;
}

/** What the trainer can heal with, and how many items the player may use in the same battle. */
export const TrainerItems: React.FC<TrainerItemsProps> = ({ trainer, tip, className = '', t }) => {
  const box = 'flex items-center gap-2.5 rounded-xl bg-slate-800/70 px-3 py-2 text-sm font-bold leading-snug text-white';
  return (
    <div className={className}>
      <ul className="grid gap-2 sm:grid-cols-2">
        <li className={box}>
          <ItemIcon id="cobblemon:full_restore" className="h-8 w-8" />
          {t.trainerHeals(trainer.fullRestores)}
        </li>
        <li className={box}>
          <Backpack aria-hidden className="mx-1 h-6 w-6 shrink-0 text-amber-300" />
          {t.ownItemUses(trainer.itemUses)}
        </li>
      </ul>
      {tip && <p className="mt-1.5 text-sm leading-snug text-slate-300">{t.trainerHealsTip}</p>}
    </div>
  );
};
