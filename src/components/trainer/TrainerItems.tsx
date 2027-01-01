import React, { useState } from 'react';
import { Backpack, ShoppingBasket } from 'lucide-react';
import type { Language, TrainerEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { ItemIcon } from '../items/ItemIcon';
import { BattleItemsModal } from './BattleItemsModal';

interface TrainerItemsProps {
  trainer: Pick<TrainerEntry, 'name' | 'fullRestores' | 'itemUses' | 'team'>;
  /** How to keep them from healing. */
  tip?: boolean;
  className?: string;
  lang: Language;
  t: Translations;
}

/** What the trainer can heal with, and how many items the player may use in the same battle. */
export const TrainerItems: React.FC<TrainerItemsProps> = ({ trainer, tip, className = '', lang, t }) => {
  const [open, setOpen] = useState(false);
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
      {trainer.team.length > 0 && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-amber-300 px-4 text-sm font-extrabold text-slate-950 transition-colors hover:bg-amber-200 cursor-pointer sm:w-auto"
        >
          <ShoppingBasket aria-hidden className="h-4.5 w-4.5 shrink-0" />
          {t.battleItems.open}
        </button>
      )}
      {open && <BattleItemsModal trainer={trainer} onClose={() => setOpen(false)} lang={lang} t={t} />}
    </div>
  );
};
