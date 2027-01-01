import React from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import { NATURES } from '../utils/damage';
import { NATURE_STATS, type UpgradeStat } from '../utils/upgrade';
import { Choice } from './Choices';

export type NatureUp = UpgradeStat | 'none' | '';

interface NaturePickerProps {
  up: NatureUp;
  down: UpgradeStat | '';
  onChange: (up: NatureUp, down: UpgradeStat | '') => void;
  /** Offers a nature that changes nothing. */
  neutral?: boolean;
  t: Translations;
}

export const findNature = (up: string, down: string) => Object.values(NATURES).find((n) => n.up && n.up === up && n.down === down);

const GRID = 'grid grid-cols-2 gap-1.5 min-[400px]:grid-cols-3';

/** A nature by what it does: the stat that goes up, then the one that goes down with the name it makes. */
export const NaturePicker: React.FC<NaturePickerProps> = ({ up, down, onChange, neutral, t }) => {
  const x = t.upgrade;
  const names = t.training.stats;
  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="mb-1.5 text-sm font-bold text-white">{x.raise}</p>
        <div role="group" aria-label={x.raise} className={`${GRID} ${neutral ? 'sm:grid-cols-6' : 'sm:grid-cols-5'}`}>
          {NATURE_STATS.map((id) => (
            <Choice key={id} active={up === id} onClick={() => onChange(id, down === id ? '' : down)} className="max-[399px]:last:odd:col-span-2 flex items-center justify-center gap-1 px-1.5 py-1.5">
              <ArrowUp aria-hidden className={`h-4 w-4 shrink-0 ${up === id ? '' : 'text-emerald-300'}`} />
              <span className="min-w-0">{names[id]}</span>
            </Choice>
          ))}
          {neutral && (
            <Choice active={up === 'none'} onClick={() => onChange('none', '')} className="px-1.5 py-1.5">
              {x.neutral}
            </Choice>
          )}
        </div>
      </div>
      {up && up !== 'none' && (
        <div>
          <p className="mb-1.5 text-sm font-bold text-white">{x.lower}</p>
          <div role="group" aria-label={x.lower} className={`${GRID} sm:grid-cols-4`}>
            {NATURE_STATS.filter((id) => id !== up).map((id) => (
              <Choice key={id} active={down === id} accent="rose" onClick={() => onChange(up, id)} className="flex items-center justify-center gap-1 px-1.5 py-1.5">
                <ArrowDown aria-hidden className={`h-4 w-4 shrink-0 ${down === id ? '' : 'text-rose-300'}`} />
                <span className="min-w-0 text-left">
                  <span className="block">{names[id]}</span>
                  <span className={`block text-xs font-semibold ${down === id ? 'text-slate-900' : 'text-slate-300'}`}>{findNature(up, id)?.name}</span>
                </span>
              </Choice>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
