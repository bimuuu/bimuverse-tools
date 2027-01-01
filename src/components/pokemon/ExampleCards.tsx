import React from 'react';
import type { SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { TypeBadge } from '../TypeBadge';

interface ExampleCardsProps {
  title: string;
  hint?: string;
  ids: readonly number[];
  byDex: ReadonlyMap<number, SpawnEntry>;
  /** In the colours of its shiny. */
  shiny?: boolean;
  className?: string;
  /** Cards in a row, where there is less room than the whole page. */
  columns?: string;
  onSelect: (dexId: number) => void;
  t: Translations;
}

export const getShinySprite = (dexId: number) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${dexId}.png`;

/** What a page shows before a Pokémon is chosen: a few big ones to start with, for visitors without a name in mind. */
export const ExampleCards: React.FC<ExampleCardsProps> = ({ title, hint, ids, byDex, shiny, className = 'mt-6', columns = 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6', onSelect, t }) => (
  <section className={className}>
    <h2 className="text-lg font-bold text-white">{title}</h2>
    {hint && <p className="mt-0.5 text-sm text-slate-300">{hint}</p>}
    <ul className={`mt-3 grid gap-3 sm:gap-4 ${columns}`}>
      {ids.flatMap((id) => byDex.get(id) ?? []).map((s) => {
        const { icon: Icon, frame, band, mark } = TYPE_LOOKS[s.types[0] ?? 'normal'];
        return (
          <li key={s.id} className="min-w-0">
            <button
              type="button"
              onClick={() => onSelect(s.dexId!)}
              className={`relative flex h-full w-full flex-col items-center overflow-hidden rounded-2xl border-2 bg-slate-900 bg-gradient-to-b px-2 pb-3 pt-4 text-center shadow-lg card-lift cursor-pointer ${band} ${frame}`}
            >
              <Icon aria-hidden className={`absolute -right-5 -top-5 h-28 w-28 opacity-15 ${mark}`} />
              <BigSprite src={shiny ? getShinySprite(s.dexId!) : s.sprite} className="card-picture relative h-24 w-24 sm:h-28 sm:w-28" />
              <span className="relative mt-3 block w-full break-words text-base font-extrabold leading-tight text-white">{s.name}</span>
              <span className="relative mt-2 flex flex-wrap justify-center gap-1">
                {s.types.map((type) => (
                  <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                    <TypeBadge type={type} label={t.typeNames[type]} />
                  </span>
                ))}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  </section>
);
