import React from 'react';
import type { PokemonType, SpawnEntry } from '../../types';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';

interface FishCardProps {
  pokemon: SpawnEntry;
  /** Of its form, where that differs. */
  types?: PokemonType[];
  form?: string;
  /** How often it bites, and the average wait for one. */
  chance?: string;
  wait?: string;
  onClick: () => void;
}

/** A Pokémon that bites, in the colour of its type. */
export const FishCard: React.FC<FishCardProps> = ({ pokemon, types = pokemon.types, form, chance, wait, onClick }) => {
  const { icon: Icon, frame, band, mark } = TYPE_LOOKS[types[0] ?? 'normal'];
  return (
    <li className="min-w-0">
      <button
        type="button"
        onClick={onClick}
        className={`relative flex h-full w-full flex-col items-center overflow-hidden rounded-2xl border-2 bg-slate-900 bg-gradient-to-b px-2 pb-2.5 pt-3 text-center card-lift cursor-pointer ${band} ${frame}`}
      >
        <Icon aria-hidden className={`absolute -right-4 -top-4 h-20 w-20 opacity-15 ${mark}`} />
        <BigSprite src={pokemon.sprite} className="card-picture relative h-20 w-20" />
        <span className="relative mt-2 block w-full break-words text-sm font-extrabold leading-tight text-white sm:text-base">{pokemon.name}</span>
        {form && <span className="relative block w-full break-words text-xs text-slate-100">{form.replace(/-/g, ' ')}</span>}
        {chance && (
          <span className="relative mt-auto block w-full pt-2">
            <span className="block rounded-xl bg-slate-950/70 px-1 py-1.5">
              <span className="block text-xl font-extrabold leading-tight tabular-nums text-white">{chance}</span>
              <span className="block text-[13px] font-semibold leading-tight text-sky-200">{wait}</span>
            </span>
          </span>
        )}
      </button>
    </li>
  );
};
