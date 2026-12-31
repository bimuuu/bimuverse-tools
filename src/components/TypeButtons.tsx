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
  /** Icon over the name, for a narrow row on wide screens. */
  stacked?: boolean;
  /** Number of columns. */
  className: string;
  t: Translations;
}

/** The 18 types as buttons in their own colours. */
export const TypeButtons: React.FC<TypeButtonsProps> = ({ types = ALL_TYPES, selected, onToggle, isOff, label, stacked, className, t }) => (
  <div role="group" aria-label={label} className={`grid gap-1.5 ${className}`}>
    {types.map((type) => {
      const { icon: Icon, tile, mark } = TYPE_LOOKS[type];
      const active = selected.includes(type);
      return (
        <button
          key={type}
          type="button"
          aria-pressed={active}
          disabled={isOff?.(type)}
          onClick={() => onToggle(type)}
          className={`flex min-h-11 min-w-0 items-center gap-1.5 rounded-xl border-2 px-2 text-left text-xs font-bold leading-tight cursor-pointer disabled:cursor-default disabled:opacity-40 sm:text-[13px] ${stacked ? 'xl:min-h-13 xl:flex-col xl:justify-center xl:gap-1 xl:px-0 xl:text-center xl:text-[11px]' : ''} ${
            active ? `border-white text-slate-950 ${tile}` : 'border-slate-700 bg-slate-800/80 text-white enabled:hover:border-slate-400'
          }`}
        >
          <Icon aria-hidden className={`h-4.5 w-4.5 shrink-0 ${active ? '' : mark}`} />
          <span className="min-w-0">{t.typeNames[type]}</span>
        </button>
      );
    })}
  </div>
);
