import React from 'react';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { ShieldAlert } from 'lucide-react';
import { getAttackAdvice } from '../../utils/raid';
import { TYPE_LOOKS } from '../cardLooks';
import { TypeRow } from '../TypeRow';

/** Which attack types to bring against a boss with these types: the good ones big, the poor ones small. */
export const AttackAdvice: React.FC<{ types: PokemonType[]; /** The boss's only ability. */ ability?: { id: string; name: string }; /** Side by side on wide screens. */ wide?: boolean; t: Translations }> = ({ types, ability, wide, t }) => {
  const { strong, weak, stopped } = getAttackAdvice(types, ability?.id);
  return (
    <div className={`flex flex-col gap-3 ${wide ? 'md:flex-row md:gap-12' : ''}`}>
      <div>
        <p className="mb-2 text-base font-bold text-emerald-300">{t.raid.useTypes}</p>
        <div className="flex flex-wrap gap-2">
          {strong.map(({ type, multiplier }) => {
            const { icon: Icon, tile } = TYPE_LOOKS[type];
            return (
              <span key={type} className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-3.5 text-base font-extrabold text-slate-950 ${tile}`}>
                <Icon aria-hidden className="h-6 w-6 shrink-0" />
                {t.typeNames[type]}
                <span className="rounded-md bg-slate-950 px-1.5 text-sm text-white">×{multiplier}</span>
              </span>
            );
          })}
        </div>
        {strong.length === 0 && <p className="text-sm font-semibold text-slate-200">{t.raid.noStrongTypes}</p>}
        {ability && stopped.length > 0 && (
          <p className="mt-2.5 flex items-start gap-2 text-sm font-semibold leading-snug text-amber-100">
            <ShieldAlert aria-hidden className="h-5 w-5 shrink-0 text-amber-300" />
            {/* Wonder Guard stops nearly everything. */}
            {stopped.length > 3 ? t.raid.abilityOnly(ability.name) : t.raid.abilityStops(ability.name, stopped.map((type) => t.typeNames[type]).join(', '))}
          </p>
        )}
      </div>
      {weak.length > 0 && <TypeRow title={t.raid.avoidTypes} types={weak} t={t} />}
    </div>
  );
};
