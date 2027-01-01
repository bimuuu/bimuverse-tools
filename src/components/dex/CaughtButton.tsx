import React from 'react';
import { Check } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { setCaught, useCaught } from '../../utils/caught';

interface CaughtButtonProps {
  dexId: number;
  /** Name of the Pokémon, for screen readers. */
  name: string;
  /** Instead of just saving it. */
  onToggle?: (on: boolean) => void;
  className?: string;
  t: Translations;
}

/** Ticks a Pokémon in the player's Pokédex. */
export const CaughtButton: React.FC<CaughtButtonProps> = ({ dexId, name, onToggle = (on) => setCaught([dexId], on), className = 'rounded-xl px-3', t }) => {
  const on = useCaught().includes(dexId);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`${t.dex.caught}: ${name}`}
      onClick={() => onToggle(!on)}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 text-sm font-bold cursor-pointer ${on ? 'bg-emerald-300 text-slate-950 hover:bg-emerald-200' : 'bg-slate-950/80 text-white hover:bg-slate-800'} ${className}`}
    >
      {on ? <Check aria-hidden className="h-4.5 w-4.5 shrink-0" /> : <span aria-hidden className="h-4 w-4 shrink-0 rounded border-2 border-slate-300" />}
      {t.dex.caught}
    </button>
  );
};
