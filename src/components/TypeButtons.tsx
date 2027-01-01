import React from 'react';
import type { PokemonType } from '../types';
import type { Translations } from '../i18n/translations';
import { ALL_TYPES } from '../utils/typeEffectiveness';
import { TYPE_LOOKS } from './cardLooks';

interface TypeButtonsProps {
  /** Leaves out the others. */
  types?: readonly PokemonType[];
  selected: readonly PokemonType[];
  onToggle: (type: PokemonType) => void;
  /** Choices that would leave nothing. */
  isOff?: (type: PokemonType) => boolean;
  label: string;
  /** Number of columns, where there is less room than on a whole page or window. */
  className?: string;
  t: Translations;
}

export const TYPE_COLUMNS = 'grid-cols-4 min-[375px]:grid-cols-5 sm:grid-cols-9';

/** The 18 types as buttons, each with an icon in its own colour over the name. */
export const TypeButtons: React.FC<TypeButtonsProps> = ({ types = ALL_TYPES, selected, onToggle, isOff, label, className = TYPE_COLUMNS, t }) => (
  <div role="group" aria-label={label} className={`grid gap-1.5 ${className}`}>
    {types.map((type) => {
      const { icon: Icon, tile } = TYPE_LOOKS[type];
      const active = selected.includes(type);
      return (
        <button
          key={type}
          type="button"
          aria-pressed={active}
          disabled={isOff?.(type)}
          onClick={() => onToggle(type)}
          className={`flex min-h-13 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border-2 py-1 text-center text-xs font-bold leading-tight cursor-pointer disabled:cursor-default disabled:opacity-40 ${
            active ? `border-white text-slate-950 ${tile}` : 'border-slate-700 bg-slate-800/80 text-white enabled:hover:border-slate-400'
          }`}
        >
          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-950 ${active ? 'bg-slate-950/15' : tile}`}>
            <Icon aria-hidden className="h-4 w-4" />
          </span>
          <span className="min-w-0">{t.typeNames[type]}</span>
        </button>
      );
    })}
  </div>
);
