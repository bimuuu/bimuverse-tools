import React, { useId } from 'react';
import type { Translations } from '../i18n/translations';
import { saveLevelMovesOnly, useLevelMovesOnly } from '../utils/moveChoice';
import type { Accent } from './accents';
import { Choice } from './Choices';

/** Which moves the player can use yet. Kept for every page that suggests a fight. */
export const MoveChoice: React.FC<{ accent: Accent; className?: string; t: Translations }> = ({ accent, className = '', t }) => {
  const id = useId();
  const levelMovesOnly = useLevelMovesOnly();
  return (
    <div role="group" aria-labelledby={id} className={className}>
      <p id={id} className="mb-1.5 text-sm font-bold text-white">
        {t.builds.movesLabel}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Choice accent={accent} active={!levelMovesOnly} onClick={() => saveLevelMovesOnly(false)} className="px-2 py-1.5">
          {t.builds.allMoves}
        </Choice>
        <Choice accent={accent} active={levelMovesOnly} onClick={() => saveLevelMovesOnly(true)} className="px-2 py-1.5">
          {t.builds.levelMovesOnly}
        </Choice>
      </div>
    </div>
  );
};
