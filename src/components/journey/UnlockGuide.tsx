import React from 'react';
import { DoorOpen } from 'lucide-react';
import type { JourneyData, Region } from '../../types';
import type { Translations } from '../../i18n/translations';
import { REGIONS } from '../../utils/journey';

interface UnlockGuideProps {
  data: JourneyData;
  /** The region to open, any but the first. */
  region: Region;
  cap: number;
  t: Translations;
}

/** The way from one region to the next. */
export const UnlockGuide: React.FC<UnlockGuideProps> = ({ data, region, cap, t }) => {
  const j = t.journey;
  const names = t.journey.regions;
  const before = data.regions[REGIONS.indexOf(region) - 1];
  const champion = before.stops[before.stops.length - 1];
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
      <h3 className="flex items-center gap-2 text-base font-bold text-white">
        <DoorOpen className="h-5 w-5 shrink-0 text-indigo-300" />
        {j.unlock(names[region])}
      </h3>
      <ol className="mt-3 flex flex-col gap-2.5 text-sm text-slate-300">
        {j.unlockSteps(champion.name, names[before.id], names[region], cap).map((step, i) => (
          <li key={step} className="flex gap-2.5">
            <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-400 text-xs font-extrabold text-slate-950">
              {i + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
    </section>
  );
};
