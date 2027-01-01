import React, { useContext } from 'react';
import { ArrowUpCircle, Disc3, Egg, Flame, RefreshCw, Star, Store, type LucideIcon } from 'lucide-react';
import type { MoveEntry, PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getGemName, type LearnBy } from '../../utils/moves';
import { OpenItemContext } from '../../utils/openItem';

const ICONS: Record<LearnBy, LucideIcon> = { tm: Disc3, level: ArrowUpCircle, breed: Egg, breeder: Store, tutor: Store, legacy: Flame, form: RefreshCw, star: Star };

interface LearnWayProps {
  way: LearnBy;
  id: string;
  move: MoveEntry;
  type: PokemonType;
  /** Name and level of the Pokémon it is told for. */
  pokemon?: { name: string; level: number };
  /** Pokémon it works for, when it is told for all of them. */
  count?: number;
  easiest?: boolean;
  onBreed?: () => void;
  t: Translations;
}

const BUTTON = 'inline-flex min-h-10 items-center rounded-lg border border-slate-600 bg-slate-800 px-3 text-xs font-semibold text-white hover:border-green-400/70 hover:bg-slate-700 cursor-pointer sm:min-h-9';

/** One way to teach the move, with what to do and where to go for it. */
export const LearnWay: React.FC<LearnWayProps> = ({ way, id, move, type, pokemon, count, easiest, onBreed, t }) => {
  const x = t.movesPage;
  const openItem = useContext(OpenItemContext);
  const Icon = ICONS[way];
  const gem = getGemName(type);
  const text = {
    tm: x.how.tm,
    level: pokemon ? x.how.level(pokemon.name, pokemon.level) : x.how.levelAll,
    breed: x.how.breed,
    breeder: move.egg ? x.how.breeder(...move.egg, gem) : '',
    tutor: move.tutor ? x.how.tutor(...move.tutor, gem) : '',
    legacy: x.how.legacy,
    form: x.how.form,
    star: x.how.star,
  }[way];
  const link = way === 'tm' || way === 'legacy' ? `tm:${id}` : way === 'breeder' ? 'tmcraft:pokemon_breeder_table' : way === 'tutor' ? 'tmcraft:move_tutor_table' : null;
  return (
    <div className={`flex gap-3 rounded-xl border p-3 ${easiest ? 'border-green-400/60 bg-green-400/10' : 'border-slate-700/70 bg-slate-950/50'}`}>
      <span aria-hidden className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${easiest ? 'bg-green-400 text-slate-950' : 'bg-slate-800 text-green-300'}`}>
        <Icon className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] font-bold text-white">
          {x.ways[way]}
          {easiest && <span className="rounded bg-green-400 px-1.5 text-xs font-bold text-slate-950">{x.easiest}</span>}
          {count !== undefined && <span className="text-xs font-normal text-slate-300">{x.worksFor(count)}</span>}
        </p>
        <p className="mt-0.5 text-sm leading-relaxed text-slate-200">{text}</p>
        {link && (
          <button type="button" onClick={() => openItem(link)} className={`mt-2 ${BUTTON}`}>
            {way === 'tm' || way === 'legacy' ? x.getTm : x.getBlock}
          </button>
        )}
        {way === 'breed' && onBreed && (
          <button type="button" onClick={onBreed} className={`mt-2 ${BUTTON}`}>
            {x.planBreeding}
          </button>
        )}
      </div>
    </div>
  );
};
