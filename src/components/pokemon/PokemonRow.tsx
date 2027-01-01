import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { ACCENTS, type Accent } from '../accents';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { TypeBadge } from '../TypeBadge';

interface PokemonRowProps {
  name: string;
  /** Second name, e.g. the Thai one it was searched by. */
  otherName?: string;
  sprite: string;
  types: PokemonType[];
  /** Line below the types. */
  note?: React.ReactNode;
  /** Right end. */
  side?: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  accent: Accent;
  t: Translations;
  /** Shown while it is open. */
  children: React.ReactNode;
}

/** A Pokémon in the list of a window, with its picture on the colour of its type. Opens in place. */
export const PokemonRow: React.FC<PokemonRowProps> = ({ name, otherName, sprite, types, note, side, open, onToggle, accent, t, children }) => (
  <li className={open ? `rounded-2xl border-2 p-1.5 sm:col-span-2 ${ACCENTS[accent].soft}` : ''}>
    <button
      type="button"
      aria-expanded={open}
      onClick={onToggle}
      className={`flex w-full items-stretch overflow-hidden rounded-xl border-2 border-slate-700 bg-slate-950/60 text-left hover:bg-slate-800/70 cursor-pointer ${open ? '' : 'h-full'} ${ACCENTS[accent].hover}`}
    >
      <span className={`flex w-20 shrink-0 items-center justify-center bg-gradient-to-b ${TYPE_LOOKS[types[0] ?? 'normal'].band}`}>
        <BigSprite key={sprite} src={sprite} className="h-16 w-16" />
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2.5">
        <span className="min-w-0 flex-1">
          <span className="block break-words text-[15px] font-extrabold leading-tight text-white">{name}</span>
          {otherName && <span className="block text-xs text-slate-300">{otherName}</span>}
          <span className="mt-1.5 flex flex-wrap gap-1">
            {types.map((type) => (
              <TypeBadge key={type} type={type} label={t.typeNames[type]} />
            ))}
          </span>
          {note && <span className="mt-1.5 block text-[13px] leading-tight text-slate-200">{note}</span>}
        </span>
        {side}
        <ChevronDown aria-hidden className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </span>
    </button>
    {open && <div className="mt-1.5 flex flex-col gap-1.5">{children}</div>}
  </li>
);
