import React from 'react';
import { Users } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import type { RideStarter } from '../../utils/ride';
import { RideCard } from './RideCard';
import { WAY_LOOKS } from './rideLooks';

interface RideStartersProps {
  starters: RideStarter[];
  onSelect: (dexId: number) => void;
  t: Translations;
}

/** One good mount for each need, for visitors who have not chosen anything yet. */
export const RideStarters: React.FC<RideStartersProps> = ({ starters, onSelect, t }) => {
  const x = t.ridePage;
  return (
    <section className="mt-5">
      <h2 className="text-lg font-bold text-white">{x.starters}</h2>
      <p className="mt-0.5 text-sm text-slate-300">{x.startersHint}</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {starters.map(({ need, row }) => {
          const { icon: Icon, tile } = need === 'group' ? { icon: Users, tile: 'bg-amber-300' } : WAY_LOOKS[need];
          return (
            <li key={need} className="flex min-w-0 flex-col gap-2 *:last:flex-1">
              <h3 className={`flex min-h-10 items-center justify-center gap-2 rounded-xl px-2 py-1 text-center text-sm font-extrabold leading-tight text-slate-950 sm:text-base ${tile}`}>
                <Icon aria-hidden className="h-5 w-5 shrink-0" />
                {need === 'group' ? x.group : x.ways[need]}
              </h3>
              <RideCard row={row} wanted={need === 'group' ? [] : [need]} thai={false} onClick={() => onSelect(row.entry.dexId!)} t={t} />
            </li>
          );
        })}
      </ul>
    </section>
  );
};
