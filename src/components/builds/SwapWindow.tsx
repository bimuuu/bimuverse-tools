import React from 'react';
import { ArrowLeftRight, Star } from 'lucide-react';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { Swap } from '../../utils/teamAdvisor';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { Modal } from '../Modal';
import type { TeamSlot } from './TeamBar';

interface SwapWindowProps {
  newcomer: TeamSlot;
  team: TeamSlot[];
  /** Null while it is worked out. */
  swaps: Swap[] | null;
  /** Foes of the chosen trainer; 0 without one. */
  foes: number;
  onSwap: (index: number) => void;
  /** Shows the newcomer's set first. */
  onLook: () => void;
  onCancel: () => void;
  onClose: () => void;
  t: Translations;
}

const lookOf = (type?: PokemonType) => TYPE_LOOKS[type ?? 'normal'];

/** The team is full: who makes room for the new Pokémon? */
export const SwapWindow: React.FC<SwapWindowProps> = ({ newcomer, team, swaps, foes, onSwap, onLook, onCancel, onClose, t }) => {
  const b = t.builds;
  const look = lookOf(newcomer.type);
  const best = swaps ? swaps.reduce((top, s, i) => (s.score > swaps[top].score ? i : top), 0) : -1;
  const say = (s: Swap) => (foes ? b.swapWins(s.count, foes) : b.swapWeak(s.count));
  /** The same for everyone is said once, at the top. */
  const same = swaps?.every((s) => s.count === swaps[0].count);
  return (
    <Modal label={b.teamFull(newcomer.name)} closeLabel={t.closeModal} onClose={onClose} fit>
      <header className={`-mx-4 -mt-4 mb-4 flex items-center gap-3 bg-gradient-to-r p-4 pr-16 sm:-mx-5 sm:-mt-5 sm:gap-4 ${look.band}`}>
        <span className="shrink-0 rounded-xl bg-slate-950/50 p-1.5">
          <BigSprite src={newcomer.sprite} className="h-18 w-18 sm:h-24 sm:w-24" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold leading-tight text-white sm:text-xl">{b.teamFull(newcomer.name)}</h2>
          <p className="mt-1 text-sm text-slate-100">{b.swapHint}</p>
          <p className="mt-1 min-h-5 text-sm font-semibold text-white">{swaps && same && b.swapAny(say(swaps[0]))}</p>
        </div>
      </header>
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        {team.map((mon, i) => {
          const mine = lookOf(mon.type);
          return (
            <li key={i} className="min-w-0">
              <button
                type="button"
                onClick={() => onSwap(i)}
                aria-label={`${b.takeOut}: ${mon.name}`}
                className={`group relative flex h-full w-full flex-col items-center overflow-hidden rounded-2xl border-2 bg-gradient-to-b text-center shadow-lg cursor-pointer hover:border-white ${mine.band} ${i === best ? 'border-yellow-300' : mine.frame}`}
              >
                {i === best && (
                  <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-lg bg-yellow-300 px-2 py-0.5 text-xs font-extrabold text-slate-950">
                    <Star aria-hidden className="h-3 w-3 fill-current" />
                    {b.swapBest}
                  </span>
                )}
                <BigSprite src={mon.sprite} className="mt-7 h-18 w-18 sm:mt-6 sm:h-24 sm:w-24" />
                <span className="mt-1 px-1 text-sm font-extrabold sm:text-base leading-tight text-white [overflow-wrap:anywhere]">{mon.name}</span>
                <span className="block mb-2.5 mt-1 px-1 text-xs font-semibold leading-snug text-slate-100 first-letter:uppercase">{swaps && !same && say(swaps[i])}</span>
                <span className="mt-auto flex min-h-10 w-full items-center justify-center gap-1.5 bg-slate-950/60 text-sm font-bold text-white group-hover:bg-white group-hover:text-slate-950">
                  <ArrowLeftRight aria-hidden className="h-4 w-4 max-sm:hidden" />
                  {b.takeOut}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
        <button type="button" onClick={onLook} className="min-h-11 rounded-xl border-2 border-teal-300/70 bg-teal-300/10 px-4 text-sm font-bold text-teal-100 hover:bg-teal-300/25 cursor-pointer">
          {b.lookFirst}
        </button>
        <button type="button" onClick={onCancel} className="min-h-11 rounded-xl border-2 border-slate-600 bg-slate-800 px-4 text-sm font-bold text-white hover:border-slate-400 cursor-pointer">
          {b.cancel}
        </button>
      </div>
    </Modal>
  );
};
