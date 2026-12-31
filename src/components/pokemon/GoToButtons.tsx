import React from 'react';
import { MapPin, Wand2 } from 'lucide-react';
import type { Translations } from '../../i18n/translations';

const BUTTON = 'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold cursor-pointer';

/** From a Pokémon in a list to its sets and to where it spawns. */
export const GoToButtons: React.FC<{ onOpenBuilds: () => void; onOpenSpawn: () => void; t: Translations }> = ({ onOpenBuilds, onOpenSpawn, t }) => (
  <div className="grid grid-cols-2 gap-1.5">
    <button type="button" onClick={onOpenBuilds} className={`${BUTTON} border-teal-500/50 bg-teal-500/15 text-teal-100 hover:bg-teal-500/25`}>
      <Wand2 aria-hidden className="h-4 w-4 shrink-0" />
      {t.search.actions.builds}
    </button>
    <button type="button" onClick={onOpenSpawn} className={`${BUTTON} border-emerald-500/50 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/25`}>
      <MapPin aria-hidden className="h-4 w-4 shrink-0" />
      {t.search.actions.spawns}
    </button>
  </div>
);
