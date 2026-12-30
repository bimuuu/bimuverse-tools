import React from 'react';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getAttackAdvice } from '../../utils/raid';
import { TypeBadge } from '../TypeBadge';

/** Which attack types to bring against a boss with these types. */
export const AttackAdvice: React.FC<{ types: PokemonType[]; t: Translations }> = ({ types, t }) => {
  const { strong, weak } = getAttackAdvice(types);
  return (
    <div className="flex flex-col gap-2.5">
      <div>
        <p className="mb-1.5 text-sm font-semibold text-emerald-200">{t.raid.useTypes}</p>
        <div className="flex flex-wrap gap-1.5">
          {strong.map(({ type, multiplier }) => (
            <TypeBadge key={type} type={type} label={t.typeNames[type]} multiplier={multiplier as 2 | 4} size="md" />
          ))}
        </div>
      </div>
      {weak.length > 0 && (
        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-400">{t.raid.avoidTypes}</p>
          <div className="flex flex-wrap gap-1.5">
            {weak.map((type) => (
              <TypeBadge key={type} type={type} label={t.typeNames[type]} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
