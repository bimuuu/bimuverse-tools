import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { Language, PokemonType, RaidData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { LOOT_ICONS, formatPercent } from '../../utils/raid';
import { ItemIcon } from '../items/ItemIcon';
import { TypeBadge } from '../TypeBadge';
import { AttackAdvice } from './AttackAdvice';
import { LootList } from './LootList';

interface TierPanelProps {
  data: RaidData;
  tier?: number;
  type?: PokemonType;
  lang: Language;
  t: Translations;
}

/** Items worth raiding for; the full list is one click away. */
const HIGHLIGHTS = ['cobblemon:ability_patch', 'cobblemon:ability_capsule', 'cobblemon:rare_candy', 'cobblemonraiddens:raid_shard', 'minecraft:netherite_scrap', 'candiesUp', 'minecraft:diamond'];

/** What the crystal in front of the player means: how to fight it and what it gives. */
export const TierPanel: React.FC<TierPanelProps> = ({ data, tier, type, lang, t }) => {
  const r = t.raid;
  const info = tier ? data.tiers[tier - 1] : undefined;
  const best = info?.loot.filter(([id]) => HIGHLIGHTS.includes(id)).sort((a, b) => HIGHLIGHTS.indexOf(a[0]) - HIGHLIGHTS.indexOf(b[0])) ?? [];
  const facts: [string, string][] = info
    ? [
        [r.level, `Lv. ${info.level}`],
        [r.perfectIvs, r.ivCount(info.ivs)],
        [r.maxPlayers, r.playerCount(info.players)],
        [r.minDamage, `${info.damage}%`],
        [r.money, info.money.toLocaleString('en')],
        [r.found, `${formatPercent(info.share)}%`],
      ]
    : [];
  return (
    <div className={`mt-4 grid gap-4 ${info ? 'lg:grid-cols-2' : ''}`}>
      <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <h2 className="mb-3 flex flex-wrap items-center gap-2 text-base font-bold text-white">
          {r.fight}
          {type && tier !== 7 && <TypeBadge type={type} label={t.typeNames[type]} />}
        </h2>
        {tier === 7 ? (
          <p className="text-sm text-slate-300">{r.sevenHint}</p>
        ) : type ? (
          <AttackAdvice types={[type]} t={t} />
        ) : (
          <p className="text-sm text-slate-300">{r.chooseType}</p>
        )}
        <ul className="mt-3 list-disc space-y-1 border-t border-slate-800 pl-5 pt-3 text-sm text-slate-300">
          {tier !== 7 && <li>{r.teraHint}</li>}
          <li>{r.oneOnly}</li>
          <li>{r.holdBall}</li>
        </ul>
      </section>
      {info && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <h2 className="mb-3 text-base font-bold text-white">{r.gives(tier!)}</h2>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {facts.map(([label, value]) => (
              <div key={label} className="rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2">
                <dt className="text-[12px] text-slate-400">{label}</dt>
                <dd className="text-sm font-bold tabular-nums text-white">{value}</dd>
              </div>
            ))}
          </dl>
          {best.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-400">{r.highlights}</span>
              {best.map(([id, chance]) => (
                <span key={id} className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-100">
                  <ItemIcon id={LOOT_ICONS[id] ?? id} className="h-5 w-5" />
                  {r.lootGroups[id as keyof typeof r.lootGroups] ?? ((lang === 'th' && data.items[id].th) || data.items[id].en)} {formatPercent(chance)}%
                </span>
              ))}
            </div>
          )}
          <details className="group mt-3 border-t border-slate-800 pt-1">
            <summary className="flex min-h-9 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-slate-200 [&::-webkit-details-marker]:hidden">
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
              {r.allLoot}
            </summary>
            <p className="mb-1 text-xs text-slate-400">{r.lootHint}</p>
            <LootList data={data} tier={tier!} lang={lang} t={t} />
          </details>
        </section>
      )}
    </div>
  );
};
