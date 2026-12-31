import React from 'react';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { TypeBadge } from '../TypeBadge';

interface PokemonBannerProps {
  name: string;
  /** Behind the name, in brackets. */
  form?: string;
  sprite: string;
  types: PokemonType[];
  /** Next to the types. */
  facts?: React.ReactNode;
  /** Right end; under the name on phones. */
  corner?: React.ReactNode;
  className?: string;
  t: Translations;
}

/** The chosen Pokémon on the colour of its type, the same on every page that starts with one. */
export const PokemonBanner: React.FC<PokemonBannerProps> = ({ name, form, sprite, types, facts, corner, className = '', t }) => {
  const { icon: Icon, band, mark } = TYPE_LOOKS[types[0] ?? 'normal'];
  return (
    <div className={`relative flex flex-wrap items-center gap-3 overflow-hidden bg-gradient-to-r p-3 sm:flex-nowrap sm:gap-4 sm:p-4 ${band} ${className}`}>
      <Icon aria-hidden className={`absolute -bottom-8 -right-6 h-36 w-36 opacity-15 ${mark}`} />
      <span className="relative shrink-0 rounded-2xl bg-slate-950/50 p-2">
        <BigSprite key={sprite} src={sprite} className="h-16 w-16 sm:h-20 sm:w-20" />
      </span>
      <div className="relative min-w-0 flex-1">
        <h2 className="break-words text-xl font-extrabold leading-tight text-white sm:text-2xl">
          {name}
          {form && <span className="text-base font-semibold text-slate-100"> ({form.replace(/-/g, ' ')})</span>}
        </h2>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs font-semibold text-slate-100 sm:text-sm">
          {types.map((type) => (
            <span key={type} className="inline-flex rounded-md bg-slate-950/70">
              <TypeBadge type={type} label={t.typeNames[type]} />
            </span>
          ))}
          {facts}
        </div>
      </div>
      {corner && <div className="relative w-full sm:w-auto sm:shrink-0">{corner}</div>}
    </div>
  );
};
