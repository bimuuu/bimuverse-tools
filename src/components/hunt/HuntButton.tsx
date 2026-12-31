import React, { useContext } from 'react';
import { Check, Map as MapIcon } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import type { HuntWish } from '../../utils/hunt';
import { HuntContext } from '../../utils/openItem';

interface HuntButtonProps {
  wish: HuntWish;
  /** Name of the Pokémon, for screen readers. */
  name: string;
  /** Words of the button while the Pokémon is not in the plan. */
  label?: string;
  /** Called after it was put in the plan or taken out. */
  onToggled?: () => void;
  /** Place and padding; the colours are its own. */
  className?: string;
  t: Translations;
}

/** Puts a Pokémon in the hunt plan or takes it out: the same button on every page. */
export const HuntButton: React.FC<HuntButtonProps> = ({ wish, name, label, onToggled, className = 'px-2', t }) => {
  const hunt = useContext(HuntContext);
  const inPlan = hunt.has(wish);
  const full = hunt.full && !inPlan;
  const text = label ?? t.navHunt;
  const Icon = inPlan ? Check : MapIcon;
  return (
    <button
      type="button"
      aria-pressed={inPlan}
      aria-label={`${text}: ${name}`}
      title={full ? t.hunt.fullShort : undefined}
      disabled={full}
      onClick={() => {
        hunt.toggle(wish);
        onToggled?.();
      }}
      className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl border-2 text-sm font-bold leading-tight cursor-pointer disabled:cursor-default disabled:opacity-50 ${
        inPlan ? 'border-lime-400 bg-lime-400 text-slate-950 hover:bg-lime-300' : 'border-lime-400/60 bg-lime-400/10 text-lime-100 enabled:hover:bg-lime-400/25'
      } ${className}`}
    >
      <Icon aria-hidden className="h-4 w-4 shrink-0" />
      {inPlan ? t.hunt.inPlan : full ? t.hunt.fullShort : text}
    </button>
  );
};
