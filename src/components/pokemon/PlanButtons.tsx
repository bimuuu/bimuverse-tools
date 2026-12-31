import React from 'react';
import { Wand2 } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { HuntButton } from '../hunt/HuntButton';

interface PlanButtonsProps {
  dexId: number;
  name: string;
  onOpenBuilds: (dexId: number) => void;
  /** Called after it was put in the hunt plan or taken out. */
  onHunted: () => void;
  t: Translations;
}

/** Shortcuts of a Pokémon to its sets and into the hunt plan. */
export const PlanButtons: React.FC<PlanButtonsProps> = ({ dexId, name, onOpenBuilds, onHunted, t }) => (
  <div className="grid grid-cols-2 gap-2">
    <button
      type="button"
      onClick={() => onOpenBuilds(dexId)}
      aria-label={`${t.navBuilds}: ${name}`}
      className="relative z-10 inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl border-2 border-teal-400/60 bg-teal-400/10 px-2 text-sm font-bold leading-tight text-teal-100 hover:bg-teal-400/25 cursor-pointer"
    >
      <Wand2 aria-hidden className="h-4 w-4 shrink-0" />
      {t.navBuilds}
    </button>
    <HuntButton wish={{ dexId }} name={name} onToggled={onHunted} className="relative z-10 px-2" t={t} />
  </div>
);
