import React from 'react';
import { Check } from 'lucide-react';
import type { JourneyStop, Region } from '../../types';
import type { Translations } from '../../i18n/translations';
import { TrainerEmblem } from '../trainer/TrainerEmblem';
import { getTrainerLook } from '../trainer/trainerLooks';

interface StopRowProps {
  stop: JourneyStop;
  region: Region;
  order: number;
  /** Where to find them, or their role. */
  note: string;
  level: number;
  state: 'next' | 'done' | 'later';
  /** Shown in full next to the list. */
  selected: boolean;
  onToggle: () => void;
  onView: () => void;
  t: Translations;
}

/** One trainer on the way through a region: a circle to tick, and the badge on the colour of their type. */
export const StopRow: React.FC<StopRowProps> = ({ stop, region, order, note, level, state, selected, onToggle, onView, t }) => {
  const j = t.journey;
  const spot = { region, order };
  const { band } = getTrainerLook(spot);
  const done = state === 'done';
  return (
    <li className="group/row relative flex items-stretch gap-1">
      {/* The way from one to the next. */}
      <span aria-hidden className={`absolute -bottom-1.5 group-last/row:hidden left-[1.3125rem] top-1/2 w-0.5 ${done ? 'bg-emerald-400' : 'bg-slate-700'}`} />
      <button type="button" role="checkbox" aria-checked={done} aria-label={j.beatName(stop.name)} onClick={onToggle} className="group relative flex w-11 shrink-0 items-center justify-center cursor-pointer">
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-extrabold tabular-nums ${
            done
              ? 'border-emerald-400 bg-emerald-400 text-slate-950'
              : state === 'next'
                ? 'border-indigo-300 bg-indigo-300 text-slate-950 group-hover:bg-white'
                : 'border-slate-500 bg-slate-900 text-slate-100 group-hover:border-indigo-300'
          }`}
        >
          {done ? <Check strokeWidth={3} className="h-5 w-5" /> : order}
        </span>
      </button>
      <button
        type="button"
        aria-current={selected ? 'step' : undefined}
        onClick={onView}
        className={`flex min-h-15 min-w-0 flex-1 items-stretch overflow-hidden rounded-xl border-2 text-left cursor-pointer ${selected ? `border-white bg-gradient-to-r ${band}` : 'border-slate-700 bg-slate-800/60 hover:border-slate-400'}`}
      >
        <span className={`flex w-14 shrink-0 items-center justify-center ${selected ? 'bg-slate-950/40' : `bg-gradient-to-b ${band}`}`}>
          <TrainerEmblem spot={spot} className="h-10 w-10" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col justify-center px-2.5 py-1.5">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className={`text-[15px] font-extrabold leading-tight ${done && !selected ? 'text-slate-300' : 'text-white'}`}>{stop.name}</span>
            {state === 'next' && <span className="rounded-md bg-indigo-300 px-1.5 text-xs font-bold text-slate-950">{j.states.next}</span>}
          </span>
          <span className={`mt-0.5 block text-xs leading-tight ${selected ? 'text-slate-100' : 'text-slate-300'}`}>{note}</span>
        </span>
        <span className="flex shrink-0 flex-col items-center justify-center pr-3 text-center">
          <span className={`text-xs font-semibold leading-none ${selected ? 'text-slate-100' : 'text-slate-400'}`}>Lv.</span>
          <span className={`mt-0.5 text-lg font-extrabold leading-none tabular-nums ${done && !selected ? 'text-slate-300' : 'text-white'}`}>{level}</span>
        </span>
      </button>
    </li>
  );
};
