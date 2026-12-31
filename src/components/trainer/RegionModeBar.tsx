import React from 'react';
import type { Region, TrainerMode } from '../../types';
import type { Translations } from '../../i18n/translations';
import { MODES, REGIONS } from '../../utils/journey';

const ACCENTS = {
  indigo: { on: 'border-indigo-400 bg-indigo-400 text-slate-950', focus: 'focus:border-indigo-400' },
  amber: { on: 'border-amber-400 bg-amber-400 text-slate-950', focus: 'focus:border-amber-400' },
  teal: { on: 'border-teal-300 bg-teal-300 text-slate-950', focus: 'focus:border-teal-300' },
};

interface RegionModeBarProps {
  id: string;
  region: Region;
  mode: TrainerMode;
  onRegion: (region: Region) => void;
  onMode: (mode: TrainerMode) => void;
  /** Small text next to a region, e.g. the wins there. */
  count?: (region: Region) => string;
  accent: keyof typeof ACCENTS;
  t: Translations;
}

export const getModeLabels = (t: Translations): Record<TrainerMode, string> => ({
  default: t.modeDefault,
  'tough-gyms': t.modeToughGyms,
  'hell-mode': t.modeHellMode,
  'tough-triples': t.modeToughTriples,
  'hell-mode-triples': t.modeHellModeTriples,
});

/** Region buttons and the difficulty, the same on every page about trainers. */
export const RegionModeBar: React.FC<RegionModeBarProps> = ({ id, region, mode, onRegion, onMode, count, accent, t }) => {
  const labels = getModeLabels(t);
  const { on, focus } = ACCENTS[accent];
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div role="group" aria-label={t.journey.region} className="grid grid-cols-4 gap-1.5 sm:gap-2 md:min-w-0 md:max-w-xl md:flex-1">
        {REGIONS.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={region === r}
            onClick={() => onRegion(r)}
            className={`flex min-h-11 flex-col items-center justify-center rounded-xl border-2 px-1 py-1 text-sm font-extrabold leading-tight cursor-pointer sm:text-base ${
              region === r ? on : 'border-slate-700 bg-slate-800/80 text-white hover:border-slate-500'
            }`}
          >
            {t.journey.regions[r]}
            {count && <span className={`text-xs font-semibold ${region === r ? 'text-slate-900' : 'text-slate-300'}`}>{count(r)}</span>}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 md:shrink-0">
        <label htmlFor={id} className="shrink-0 text-xs font-medium text-slate-300">
          {t.modeLabel}
        </label>
        <select
          id={id}
          value={mode}
          onChange={(e) => onMode(e.target.value as TrainerMode)}
          className={`min-h-11 min-w-0 flex-1 rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 text-sm font-semibold text-white outline-none cursor-pointer md:w-52 ${focus}`}
        >
          {MODES.map((m) => (
            <option key={m} value={m}>
              {labels[m]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
