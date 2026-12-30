import React from 'react';
import type { Language, RaidData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { LOOT_ICONS, formatPercent, formatRange } from '../../utils/raid';

import { ItemIcon } from '../items/ItemIcon';

/** Everything the pouch of these stars can hold, most likely first. */
export const LootList: React.FC<{ data: RaidData; tier: number; lang: Language; t: Translations }> = ({ data, tier, lang, t }) => {
  const r = t.raid;
  const { loot, tera, mushrooms } = data.tiers[tier - 1];
  const name = (id: string) => r.lootGroups[id as keyof typeof r.lootGroups] ?? ((lang === 'th' && data.items[id].th) || data.items[id].en);
  const row = (icon: string, label: string, right: string, min: number, max: number) => (
    <li key={label} className="flex items-center justify-between gap-3 border-b border-slate-800/70 py-1.5 text-sm last:border-0">
      <span className="flex min-w-0 items-center gap-2 text-slate-200">
        <ItemIcon id={icon} className="h-6 w-6" />
        <span>
          {label} {max > 1 && <span className="text-xs text-slate-400">{formatRange(min, max)}</span>}
        </span>
      </span>
      <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-300">{right}</span>
    </li>
  );
  return (
    <ul>
      {tera && row('mega_showdown:stellar_tera_shard', r.teraShards, r.fromTera, ...tera)}
      {mushrooms && row('mega_showdown:max_mushroom', r.maxMushrooms, r.fromDynamax, ...mushrooms)}
      {loot.map(([id, chance, min, max]) => row(LOOT_ICONS[id] ?? id, name(id), `${formatPercent(chance)}%`, min, max))}
    </ul>
  );
};
