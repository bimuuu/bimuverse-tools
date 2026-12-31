import React from 'react';
import { Route } from 'lucide-react';
import type { SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { hasLegendaryGuide } from '../../utils/legendary';

/** Way out of an empty page for a Pokémon that has a guide on the Legendary page; nothing for the others. */
export const LegendaryLink: React.FC<{ pokemon: SpawnEntry; onOpen: (dexId: number) => void; t: Translations }> = ({ pokemon, onOpen, t }) =>
  hasLegendaryGuide(pokemon) && (
    <button
      type="button"
      onClick={() => onOpen(pokemon.dexId!)}
      className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-fuchsia-400/50 bg-fuchsia-400/15 px-4 text-sm font-semibold text-fuchsia-100 hover:bg-fuchsia-400/25 cursor-pointer"
    >
      <Route aria-hidden className="h-4 w-4 shrink-0" />
      {t.legendary.open}
    </button>
  );
