import React from 'react';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getAttackAdvice } from '../../utils/raid';
import { TYPE_LOOKS } from '../cardLooks';

/** Types as small plain labels, for what matters less. */
export const TypeRow: React.FC<{ title: string; types: PokemonType[]; t: Translations }> = ({ title, types, t }) => (
  <div>
    <p className="mb-1.5 text-sm font-semibold text-slate-300">{title}</p>
    <div className="flex flex-wrap gap-1.5">
      {types.map((type) => {
        const { icon: Icon, mark } = TYPE_LOOKS[type];
        return (
          <span key={type} className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[13px] font-semibold text-slate-100">
            <Icon aria-hidden className={`h-3.5 w-3.5 shrink-0 ${mark}`} />
            {t.typeNames[type]}
          </span>
        );
      })}
    </div>
  </div>
);

/** Which attack types to bring against a boss with these types: the good ones big, the poor ones small. */
export const AttackAdvice: React.FC<{ types: PokemonType[]; /** Side by side on wide screens. */ wide?: boolean; t: Translations }> = ({ types, wide, t }) => {
  const { strong, weak } = getAttackAdvice(types);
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
      </div>
      {weak.length > 0 && <TypeRow title={t.raid.avoidTypes} types={weak} t={t} />}
    </div>
  );
};
