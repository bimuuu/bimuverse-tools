import React from 'react';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { StarButton } from '../StarButton';
import { TypeBadge } from '../TypeBadge';

interface PokemonWindowHeaderProps {
  name: string;
  sprite: string;
  types: PokemonType[];
  /** Gives the colour when it is not the first of the types. */
  colorType?: PokemonType;
  /** Shows the star button for it. */
  starId?: number | null;
  /** Line below the name. */
  note?: React.ReactNode;
  /** Shown below the types. */
  children?: React.ReactNode;
  t: Translations;
}

/** Top of a window about one Pokémon: big picture on the colour of its type. */
export const PokemonWindowHeader: React.FC<PokemonWindowHeaderProps> = ({ name, sprite, types, colorType, starId, note, children, t }) => {
  const look = TYPE_LOOKS[colorType ?? types[0] ?? 'normal'];
  const Mark = look.icon;
  return (
    <header className={`relative -mx-4 -mt-4 flex items-center gap-4 overflow-hidden bg-gradient-to-r px-4 pb-4 pr-14 pt-5 sm:-mx-5 sm:-mt-5 sm:px-5 sm:pr-16 ${look.band}`}>
      {starId && <StarButton star={starId} name={name} t={t} />}
      <Mark aria-hidden className={`absolute -bottom-10 right-2 h-44 w-44 opacity-15 ${look.mark}`} />
      <div className="relative shrink-0 rounded-2xl bg-slate-950/50 p-2">
        <BigSprite key={sprite} src={sprite} className="h-24 w-24 sm:h-32 sm:w-32" />
      </div>
      <div className="relative min-w-0">
        <h2 className="break-words text-2xl font-extrabold leading-tight text-white">{name}</h2>
        {note && <p className="mt-0.5 text-base font-bold leading-snug text-slate-100">{note}</p>}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {types.map((type) => (
            <span key={type} className="inline-flex rounded-md bg-slate-950/70">
              <TypeBadge type={type} label={t.typeNames[type]} />
            </span>
          ))}
        </div>
        {children}
      </div>
    </header>
  );
};
