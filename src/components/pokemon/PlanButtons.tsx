import React, { useContext } from 'react';
import { Check, Map as MapIcon, Wand2 } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { HuntContext } from '../../utils/openItem';

const BUTTON = 'relative z-10 inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl border-2 px-2 text-sm font-bold leading-tight cursor-pointer disabled:cursor-default disabled:opacity-50';

interface PlanButtonsProps {
  dexId: number;
  name: string;
  onOpenBuilds: (dexId: number) => void;
  /** Puts it in the hunt plan or takes it out. */
  onHunt: (dexId: number) => void;
  t: Translations;
}

/** Shortcuts of a Pokémon to its sets and into the hunt plan. */
export const PlanButtons: React.FC<PlanButtonsProps> = ({ dexId, name, onOpenBuilds, onHunt, t }) => {
  const hunt = useContext(HuntContext);
  const inPlan = hunt.has({ dexId });
  return (
    <div className="grid grid-cols-2 gap-2">
      <button type="button" onClick={() => onOpenBuilds(dexId)} aria-label={`${t.navBuilds}: ${name}`} className={`${BUTTON} border-teal-400/60 bg-teal-400/10 text-teal-100 hover:bg-teal-400/25`}>
        <Wand2 aria-hidden className="h-4 w-4 shrink-0" />
        {t.navBuilds}
      </button>
      <button
        type="button"
        aria-pressed={inPlan}
        aria-label={`${t.navHunt}: ${name}`}
        title={hunt.full && !inPlan ? t.hunt.fullShort : undefined}
        disabled={hunt.full && !inPlan}
        onClick={() => onHunt(dexId)}
        className={`${BUTTON} ${inPlan ? 'border-lime-400 bg-lime-400 text-slate-950 hover:bg-lime-300' : 'border-lime-400/60 bg-lime-400/10 text-lime-100 hover:bg-lime-400/25'}`}
      >
        {inPlan ? <Check aria-hidden className="h-4 w-4 shrink-0" /> : <MapIcon aria-hidden className="h-4 w-4 shrink-0" />}
        {inPlan ? t.hunt.inPlan : hunt.full ? t.hunt.fullShort : t.navHunt}
      </button>
    </div>
  );
};
