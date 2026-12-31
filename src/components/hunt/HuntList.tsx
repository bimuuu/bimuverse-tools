import React from 'react';
import { Check, X } from 'lucide-react';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';

export interface HuntTile {
  key: string;
  name: string;
  sprite: string;
  type?: PokemonType;
  caught: boolean;
}

interface HuntListProps {
  tiles: HuntTile[];
  onCaught: (key: string) => void;
  onRemove: (key: string) => void;
  t: Translations;
}

/** The wanted Pokémon. Pressing one ticks it off. */
export const HuntList: React.FC<HuntListProps> = ({ tiles, onCaught, onRemove, t }) => (
  <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
    {tiles.map(({ key, name, sprite, type, caught }) => {
      const { band, frame } = TYPE_LOOKS[type ?? 'normal'];
      return (
        <li key={key} className="relative">
          <button
            type="button"
            aria-pressed={caught}
            aria-label={`${name}: ${t.hunt.caught}`}
            onClick={() => onCaught(key)}
            className={`flex h-full w-full flex-col items-center overflow-hidden rounded-xl border-2 px-1 pb-2 pt-2.5 text-center cursor-pointer ${
              caught ? 'border-emerald-400 bg-emerald-400/10' : `bg-gradient-to-b ${band} ${frame}`
            }`}
          >
            <BigSprite src={sprite} className={`h-16 w-16 sm:h-20 sm:w-20 ${caught ? 'opacity-50' : ''}`} />
            <span className="mt-1.5 flex flex-1 items-center text-xs font-extrabold leading-tight text-white [overflow-wrap:anywhere]">{name}</span>
            <span
              className={`mt-1.5 inline-flex min-h-6 items-center gap-1 rounded-md px-1.5 text-[11px] font-bold ${
                caught ? 'bg-emerald-300 text-slate-950' : 'bg-slate-950/70 text-slate-100'
              }`}
            >
              {caught ? <Check className="h-3.5 w-3.5" /> : <span aria-hidden className="h-3 w-3 rounded-sm border-2 border-slate-300" />}
              {t.hunt.caught}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onRemove(key)}
            aria-label={`${t.hunt.remove}: ${name}`}
            title={t.hunt.remove}
            className="group absolute right-0 top-0 flex h-9 w-9 items-center justify-center rounded-xl cursor-pointer"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 group-hover:border-rose-500/60 group-hover:bg-rose-500/20 group-hover:text-rose-200">
              <X className="h-3.5 w-3.5" />
            </span>
          </button>
        </li>
      );
    })}
  </ul>
);
