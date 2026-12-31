import React from 'react';
import type { PokemonType } from '../types';
import type { Translations } from '../i18n/translations';
import { TYPE_LOOKS } from './cardLooks';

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
