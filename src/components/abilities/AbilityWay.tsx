import React, { useContext } from 'react';
import { ArrowLeftRight, Check, CookingPot, Egg, Fish, Gem, Sparkles, WandSparkles, type LucideIcon } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { CAPSULE, ENIGMA, PATCH, SAUCE, type AbilityWayId } from '../../utils/abilities';
import { OpenItemContext } from '../../utils/openItem';

const ICONS: Record<AbilityWayId, LucideIcon> = { always: Check, share: Check, capsule: ArrowLeftRight, meal: CookingPot, patch: WandSparkles, raid: Gem, breed: Egg, fish: Fish, form: Sparkles };
const ITEMS: Partial<Record<AbilityWayId, string>> = { capsule: CAPSULE, patch: PATCH, meal: SAUCE, fish: ENIGMA };

interface AbilityWayProps {
  way: AbilityWayId;
  chance?: string;
  text: string;
  easiest?: boolean;
  /** Opens the page the way is about, apart from its item. */
  onOpen?: () => void;
  t: Translations;
}

const BUTTON = 'mt-2 inline-flex min-h-10 items-center rounded-lg border border-slate-600 bg-slate-800 px-3 text-xs font-semibold text-white hover:border-orange-300/70 hover:bg-slate-700 cursor-pointer sm:min-h-9';

/** One way to get an ability, with what to do and where to go for it. */
export const AbilityWay: React.FC<AbilityWayProps> = ({ way, chance, text, easiest, onOpen, t }) => {
  const x = t.abilitiesPage;
  const openItem = useContext(OpenItemContext);
  const Icon = ICONS[way];
  const item = ITEMS[way];
  return (
    <div className={`flex gap-3 rounded-xl border p-3 ${easiest ? 'border-orange-300/60 bg-orange-300/10' : 'border-slate-700/70 bg-slate-950/50'}`}>
      <span aria-hidden className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${easiest ? 'bg-orange-300 text-slate-950' : 'bg-slate-800 text-orange-200'}`}>
        <Icon className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] font-bold text-white">
          {x.ways[way]}
          {easiest && <span className="rounded bg-orange-300 px-1.5 text-xs font-bold text-slate-950">{t.movesPage.easiest}</span>}
          {chance && <span className="ml-auto text-sm font-extrabold tabular-nums text-orange-200">{chance}</span>}
        </p>
        <p className="mt-0.5 text-sm leading-relaxed text-slate-200">{text}</p>
        {(item || onOpen) && (
          <button type="button" onClick={item ? () => openItem(item) : onOpen} className={BUTTON}>
            {x.links[way as keyof typeof x.links]}
          </button>
        )}
      </div>
    </div>
  );
};
