import React from 'react';
import { TriangleAlert } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import type { Foe } from '../../utils/battleForms';
import { hitsPartner } from '../../utils/spreadMoves';

interface PartnerWarningProps {
  move: string | undefined;
  foe: Foe;
  t: Translations;
}

/** Under a move that also hits the player's other Pokémon in a battle with more than one out. */
export const PartnerWarning: React.FC<PartnerWarningProps> = ({ move, foe, t }) =>
  move && hitsPartner(move, foe) ? (
    <span className="mt-0.5 flex items-start gap-1 text-[13px] font-bold leading-snug text-amber-300">
      <TriangleAlert aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      {t.builds.hitsPartner}
    </span>
  ) : null;
