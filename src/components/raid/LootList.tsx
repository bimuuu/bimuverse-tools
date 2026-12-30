import React from 'react';
import type { Language, RaidData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatPercent, formatRange } from '../../utils/raid';

/** Everything the pouch of these stars can hold, most likely first. */
export const LootList: React.FC<{ data: RaidData; tier: number; lang: Language; t: Translations }> = ({ data, tier, lang, t }) => {
  const r = t.raid;
  const { loot, tera, mushrooms } = data.tiers[tier - 1];
  const name = (id: string) => r.lootGroups[id as keyof typeof r.lootGroups] ?? ((lang === 'th' && data.items[id].th) || data.items[id].en);
  const row = (label: string, right: string, min: number, max: number) => (
    <li key={label} className="flex items-baseline justify-between gap-3 border-b border-slate-800/70 py-1.5 text-sm last:border-0">
      <span className="min-w-0 text-slate-200">
        {label} {max > 1 && <span className="text-xs text-slate-400">{formatRange(min, max)}</span>}
      </span>
      <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-300">{right}</span>
    </li>
  );
  return (
    <ul>
      {tera && row(r.teraShards, r.fromTera, ...tera)}
      {mushrooms && row(r.maxMushrooms, r.fromDynamax, ...mushrooms)}
      {loot.map(([id, chance, min, max]) => row(name(id), `${formatPercent(chance)}%`, min, max))}
    </ul>
  );
};
