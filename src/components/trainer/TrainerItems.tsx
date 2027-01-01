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
  /** A button about the trainer, for their box. */
  action?: React.ReactNode;
  className?: string;
  lang: Language;
  t: Translations;
}

const BOX = 'flex flex-col gap-2.5 rounded-xl bg-slate-800/70 p-3 lg:flex-row lg:items-center lg:justify-between';
const TEXT = 'flex items-center gap-2.5 text-sm font-bold leading-snug text-white';
/** For a button in one of the boxes: under the text, or beside it where there is room. */
export const BOX_BUTTON = 'mt-auto inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-sm cursor-pointer lg:my-auto lg:w-auto lg:min-w-48';

/** One box for what the trainer can heal with, one for what the player can use, each with its own button. */
export const TrainerItems: React.FC<TrainerItemsProps> = ({ trainer, tip, action, className = '', lang, t }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={`grid gap-2 sm:grid-cols-2 ${className}`}>
      <div className={BOX}>
        <div className={TEXT}>
          <ItemIcon id="cobblemon:full_restore" className="h-8 w-8" />
          <div className="min-w-0">
            <p>{t.trainerHeals(trainer.fullRestores)}</p>
            {tip && <p className="mt-0.5 font-normal text-slate-300">{t.trainerHealsTip}</p>}
          </div>
        </div>
        {action}
      </div>
      <div className={BOX}>
        <p className={TEXT}>
          <Backpack aria-hidden className="mx-1 h-6 w-6 shrink-0 text-amber-300" />
          {t.ownItemUses(trainer.itemUses)}
        </p>
        {trainer.team.length > 0 && (
          <button type="button" onClick={() => setOpen(true)} className={`${BOX_BUTTON} bg-amber-300 font-extrabold text-slate-950 transition-colors hover:bg-amber-200`}>
            <ShoppingBasket aria-hidden className="h-4.5 w-4.5 shrink-0" />
            {t.battleItems.open}
          </button>
        )}
      </div>
      {open && <BattleItemsModal trainer={trainer} onClose={() => setOpen(false)} lang={lang} t={t} />}
    </div>
  );
};
