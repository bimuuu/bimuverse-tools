import React from 'react';
import type { StartData, StartFight } from '../../types';
import type { Translations } from '../../i18n/translations';
import { isHard } from '../../utils/start';
import { TrainerEmblem } from '../trainer/TrainerEmblem';

/** How many of each gym's team it beats, under the gym's badge. The hard ones stand out. */
export const GymResults: React.FC<{ gyms: StartFight[]; data: StartData; t: Translations }> = ({ gyms, data, t }) => (
  <span className="grid w-full grid-cols-4 gap-1.5">
    {gyms.map((fight, i) => {
      const { name, team } = data.gyms[i];
      const hard = isHard(fight, team);
      return (
        <span key={name} className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-0.5 py-2 ${hard ? 'bg-rose-500/25' : 'bg-slate-800/80'}`}>
          <TrainerEmblem spot={{ region: 'kanto', order: i + 1 }} className="h-9 w-9" />
          <span aria-hidden className="text-center text-[11px] font-semibold leading-tight text-slate-200">{name}</span>
          <span aria-hidden className={`text-sm font-extrabold tabular-nums ${hard ? 'text-rose-200' : 'text-white'}`}>
            {fight[1]}/{team}
          </span>
          <span className="sr-only">{t.start.beats(name, fight[1], team)}</span>
        </span>
      );
    })}
  </span>
);
