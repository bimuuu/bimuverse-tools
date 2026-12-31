import React from 'react';
import { CloudSun, Lock, MapPin } from 'lucide-react';
import type { Language, LegendaryData, LegendaryEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getLevels, getPlaceLabel, getWildConditions } from '../../utils/legendary';
import { ItemIcon } from '../items/ItemIcon';
import { WAY_LOOKS } from './wayLooks';

/** How, where and with what to get it, the most important first. */
export const LegendaryCardBody: React.FC<{ entry: LegendaryEntry; data: LegendaryData; lang: Language; t: Translations }> = ({ entry, data, lang, t }) => {
  const l = t.legendary;
  const { icon: Icon, strip, tile } = WAY_LOOKS[entry.way];
  const levels = getLevels(entry);
  // With several places the conditions differ: the window lists them.
  const conditions = entry.wild?.length === 1 ? getWildConditions(entry.wild[0], data, lang, t) : [];
  return (
    <div className="flex flex-col gap-2.5">
      <p className={`flex items-center gap-2.5 rounded-xl p-1.5 pr-3 text-sm font-bold leading-tight ${strip}`}>
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-950 ${tile}`}>
          <Icon aria-hidden className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">{l.ways[entry.way]}</span>
        {levels && <span className="shrink-0 tabular-nums">{l.levels(...levels)}</span>}
      </p>
      {entry.region !== 'kanto' && (
        <p className="flex items-center gap-2 text-sm font-bold text-amber-200">
          <Lock aria-hidden className="h-4 w-4 shrink-0" />
          {l.needRegion(l.regions[entry.region])}
        </p>
      )}
      <p className="flex items-start gap-2 text-base font-bold leading-snug text-white">
        <MapPin aria-hidden className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-300" />
        <span className="line-clamp-2 min-w-0">{getPlaceLabel(data, entry, lang, t)}</span>
      </p>
      {conditions.length > 0 && (
        <p className="flex items-start gap-2 text-sm leading-snug text-slate-200">
          <CloudSun aria-hidden className="mt-px h-4.5 w-4.5 shrink-0 text-sky-300" />
          <span className="line-clamp-2 min-w-0">{conditions.join(' · ')}</span>
        </p>
      )}
      {entry.need && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
          {entry.need.map(([id, count]) => (
            <li key={id} className="flex min-w-0 items-center gap-2 text-sm font-semibold leading-tight text-slate-100">
              <ItemIcon id={id} className="h-9 w-9" />
              <span className="min-w-0">
                {data.items[id].en}
                {count > 1 && ` ×${count}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
