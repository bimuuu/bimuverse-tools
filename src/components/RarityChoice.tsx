import React, { useId } from 'react';
import type { Translations } from '../i18n/translations';
import { saveRarityLimit } from '../utils/rarityChoice';
import { RARITY_LIMITS, type RarityLimit } from '../utils/teamAdvisor';
import type { Accent } from './accents';
import { Choice } from './Choices';

interface RarityChoiceProps {
  accent: Accent;
  limit: RarityLimit;
  /** Also told when the choice is saved. */
  onPick?: () => void;
  className?: string;
  t: Translations;
}

/** How rare a suggestion may be. Kept for every page that suggests Pokémon. */
export const RarityChoice: React.FC<RarityChoiceProps> = ({ accent, limit, onPick, className = '', t }) => {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={className}>
      <p id={id} className="mb-1.5 text-sm font-bold text-white">
        {t.filterRarity}
      </p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {RARITY_LIMITS.map((value) => (
          <Choice
            key={value}
            accent={accent}
            active={limit === value}
            onClick={() => {
              saveRarityLimit(value);
              onPick?.();
            }}
            className="px-2 py-1.5 max-sm:last:col-span-2"
          >
            {t.builds.rarityLimits[value]}
          </Choice>
        ))}
      </div>
    </div>
  );
};
