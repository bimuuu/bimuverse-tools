import React, { useEffect, useRef } from 'react';
import type { TrainerEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getBattleSize, getTopLevel } from '../../utils/trainers';
import { BattleSizeBadge } from './BattleSizeBadge';
import { TrainerEmblem } from './TrainerEmblem';
import { getTrainerLook } from './trainerLooks';

interface TrainerTilesProps {
  trainers: TrainerEntry[];
  selectedId?: string;
  /** The one that is next for the player. */
  nextId?: string;
  onSelect: (id: string) => void;
  /** One line that scrolls sideways on phones, instead of several rows. */
  strip?: boolean;
  t: Translations;
}

/** The trainers of a region in battle order, each with badge, name and level. */
export const TrainerTiles: React.FC<TrainerTilesProps> = ({ trainers, selectedId, nextId, onSelect, strip, t }) => {
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const chosen = list?.querySelector<HTMLElement>('[aria-pressed="true"]')?.parentElement;
    if (strip && list && chosen) list.scrollLeft = chosen.offsetLeft - (list.clientWidth - chosen.offsetWidth) / 2;
  }, [strip, selectedId]);
  /** Where everyone battles alike, the name of the mode is enough. */
  const mixed = new Set(trainers.map(getBattleSize)).size > 1;
  return (
    <ul
      ref={listRef}
      aria-label={t.selectTrainer}
      className={strip ? 'relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 pt-1 sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0 lg:grid-cols-13 lg:gap-1.5' : 'grid grid-cols-3 gap-2 min-[400px]:grid-cols-4 sm:grid-cols-5'}
    >
      {trainers.map((trainer) => {
        const { frame, band } = getTrainerLook(trainer);
        const on = trainer.id === selectedId;
        return (
          <li key={trainer.id} className={strip ? 'w-[5.25rem] shrink-0 sm:w-auto' : ''}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onSelect(trainer.id)}
              className={`flex h-full w-full flex-col items-center gap-1 rounded-xl border-2 bg-slate-900 bg-gradient-to-b px-1 pb-1.5 pt-2 text-center cursor-pointer ${band} ${on ? 'border-white ring-2 ring-white/40' : `${frame} opacity-80 hover:opacity-100`}`}
            >
              <TrainerEmblem spot={trainer} className="h-10 w-10" />
              <span className="w-full break-words text-xs font-extrabold leading-tight text-white">{trainer.name}</span>
              <span className="text-xs font-semibold leading-none text-slate-100">Lv. {getTopLevel(trainer)}</span>
              {mixed && <BattleSizeBadge trainer={trainer} t={t} />}
              {trainer.id === nextId && <span className="mt-0.5 rounded-md bg-lime-300 px-1.5 py-0.5 text-xs font-extrabold leading-tight text-slate-950">{t.builds.nextTag}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
};
