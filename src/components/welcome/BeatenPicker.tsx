import React, { useState } from 'react';
import { CircleDashed } from 'lucide-react';
import type { Region } from '../../types';
import type { Translations } from '../../i18n/translations';
import { REGIONS } from '../../utils/journey';
import { useJourney } from '../../utils/pokemonDetails';
import { LoadError } from '../LoadError';
import { TrainerEmblem } from '../trainer/TrainerEmblem';

interface BeatenPickerProps {
  /** `count` is how many trainers of the region are beaten; they come in a fixed order. */
  onPick: (region: Region, count: number) => void;
  t: Translations;
}

const TILE = 'flex min-h-24 min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-slate-700 bg-slate-800 px-1 py-2 text-center hover:border-lime-300 cursor-pointer';

/** The last trainer beaten, picked by badge. */
export const BeatenPicker: React.FC<BeatenPickerProps> = ({ onPick, t }) => {
  const w = t.welcome;
  const [region, setRegion] = useState<Region>('kanto');
  const { data, failed, retry } = useJourney();
  const stops = data?.regions.find((r) => r.id === region)!.stops;

  return (
    <div className="mt-3">
      <p className="text-sm text-slate-300">{w.beatenHint}</p>
      <div role="group" aria-label={t.journey.region} className="mt-3 grid grid-cols-4 gap-2 sm:flex">
        {REGIONS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === region}
            onClick={() => setRegion(id)}
            className={`min-h-11 rounded-xl border-2 text-sm font-semibold cursor-pointer sm:px-5 ${
              id === region ? 'border-lime-300 bg-lime-300 text-slate-950' : 'border-slate-700 bg-slate-800 text-white hover:border-lime-300'
            }`}
          >
            {t.journey.regions[id]}
          </button>
        ))}
      </div>
      {failed ? (
        <LoadError onRetry={retry} className="mt-3" t={t} />
      ) : !stops ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-3 h-52 animate-pulse rounded-xl bg-slate-800/60" />
      ) : (
        <div className="mt-3 grid grid-cols-3 gap-2 md:grid-cols-7">
          <button type="button" onClick={() => onPick(region, 0)} className={`${TILE} col-span-3 max-md:min-h-14 max-md:flex-row md:col-span-1`}>
            <CircleDashed aria-hidden className="h-8 w-8 md:h-10 md:w-10 text-slate-300" />
            <span className="text-[13px] font-bold leading-tight text-white">{w.beatenNone}</span>
          </button>
          {stops.map(({ name, role }, i) => (
            <button key={name} type="button" onClick={() => onPick(region, i + 1)} className={`${TILE} ${role === 'champion' ? 'col-span-3 md:col-span-1' : ''}`}>
              <TrainerEmblem spot={{ region, order: i + 1 }} className="h-10 w-10" />
              <span className="w-full break-words text-[13px] font-bold leading-tight text-white">{name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
