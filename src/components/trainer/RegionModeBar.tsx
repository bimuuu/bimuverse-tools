import React from 'react';
import type { Region, TrainerMode } from '../../types';
import type { Translations } from '../../i18n/translations';
import { REGIONS } from '../../utils/journey';
import { ACCENTS, type Accent } from '../accents';
import { FILTER_IDLE } from '../Choices';
import { ModePicker } from './ModePicker';

interface RegionModeBarProps {
  region: Region;
  mode: TrainerMode;
  onRegion: (region: Region) => void;
  onMode: (mode: TrainerMode) => void;
  /** Small text next to a region, e.g. the wins there. */
  count?: (region: Region) => string;
  accent: Accent;
  t: Translations;
}

/** Region buttons and the difficulty, the same on every page about trainers. */
export const RegionModeBar: React.FC<RegionModeBarProps> = ({ region, mode, onRegion, onMode, count, accent, t }) => (
  <div className="flex flex-col gap-3">
    <div role="group" aria-label={t.journey.region} className="grid grid-cols-4 gap-1.5 sm:gap-2">
      {REGIONS.map((r) => (
        <button
          key={r}
          type="button"
          aria-pressed={region === r}
          onClick={() => onRegion(r)}
          className={`flex min-h-12 flex-col items-center justify-center rounded-xl border-2 px-1 py-1 text-sm font-extrabold leading-tight cursor-pointer sm:text-base ${
            region === r ? `text-slate-950 ${ACCENTS[accent].active}` : FILTER_IDLE
          }`}
        >
          {t.journey.regions[r]}
          {count && <span className={`text-xs font-semibold ${region === r ? 'text-slate-900' : 'text-slate-300'}`}>{count(r)}</span>}
        </button>
      ))}
    </div>
    <ModePicker value={mode} onChange={onMode} accent={accent} t={t} />
  </div>
);
