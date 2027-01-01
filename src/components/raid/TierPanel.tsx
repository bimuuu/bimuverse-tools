import React from 'react';
import { ArrowDown, ArrowUp, CircleDot, Coins, Gem, Sparkles, Star, UserRound, type LucideIcon } from 'lucide-react';
import type { Language, PokemonType, RaidData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { LOOT_ICONS, formatPercent, formatRange } from '../../utils/raid';
import { TYPE_LOOKS } from '../cardLooks';
import { Fold } from '../WindowParts';
import { AttackAdvice } from './AttackAdvice';
import { LootList } from './LootList';
import { LootTile } from './LootTile';

interface TierPanelProps {
  data: RaidData;
  tier?: number;
  type?: PokemonType;
  /** Bosses in the list below. */
  bossCount: number;
  onSeeBosses: () => void;
  /** Who of the visitor's team to send. */
  team?: React.ReactNode;
  lang: Language;
  t: Translations;
}

/** Items worth raiding for; the full list is one click away. */
const HIGHLIGHTS = ['cobblemon:ability_patch', 'cobblemon:ability_capsule', 'cobblemon:rare_candy', 'cobblemonraiddens:raid_shard', 'minecraft:netherite_scrap', 'candiesUp', 'minecraft:diamond'];
/** Low stars have none of those: show what is most likely instead. */
const COMMON_SHOWN = 3;
/** Before the type of the crystal is known, and for 7 stars. */
const PLAIN_LOOK = { icon: Gem, frame: 'border-rose-400/50', band: 'from-rose-600/70 to-rose-600/20', tile: 'bg-rose-300', mark: 'text-rose-200' };

/** What the crystal in front of the player means, in the order it is needed: how to fight it, then what it gives. */
export const TierPanel: React.FC<TierPanelProps> = ({ data, tier, type, bossCount, onSeeBosses, team, lang, t }) => {
  const r = t.raid;
  const info = tier ? data.tiers[tier - 1] : undefined;
  const look = type && tier !== 7 ? TYPE_LOOKS[type] : PLAIN_LOOK;
  const Mark = look.icon;
  const best = info?.loot.filter(([id]) => HIGHLIGHTS.includes(id)).sort((a, b) => HIGHLIGHTS.indexOf(a[0]) - HIGHLIGHTS.indexOf(b[0])) ?? [];
  const loot = best.length ? best : info?.loot.slice(0, COMMON_SHOWN) ?? [];
  const conditions: [string, string][] = info
    ? [
        [r.level, `Lv. ${info.level}`],
        [r.maxPlayers, r.playerCount(info.players)],
        [r.minDamage, `${info.damage}%`],
      ]
    : [];
  const tips: { icon: LucideIcon; color: string; text: string }[] = [
    ...(tier === 7 ? [] : [{ icon: Gem, color: 'text-rose-300', text: r.teraHint }]),
    { icon: UserRound, color: 'text-sky-300', text: r.oneOnly },
    { icon: CircleDot, color: 'text-emerald-300', text: r.holdBall },
  ];
  return (
    <section aria-label={tier ? r.gives(tier) : r.fight} className={`mt-4 overflow-hidden rounded-2xl border-2 bg-slate-900 shadow-lg ${look.frame}`}>
      <header className={`relative flex flex-wrap items-center gap-x-6 gap-y-3 overflow-hidden bg-gradient-to-r p-4 sm:p-5 ${look.band}`}>
        <Mark aria-hidden className={`absolute -bottom-8 -right-4 h-40 w-40 opacity-15 ${look.mark}`} />
        <div className="relative flex min-w-0 flex-1 items-center gap-3">
          <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-slate-950 shadow ${look.tile}`}>
            <Mark aria-hidden className="h-8 w-8" />
          </span>
          <div className="min-w-0">
            <h2 className="flex flex-wrap items-center gap-x-2 text-2xl font-extrabold leading-tight text-white">
              {tier && (
                <span className="inline-flex items-center gap-1">
                  {tier}
                  <Star aria-hidden className="h-5 w-5 fill-amber-300 text-amber-300" />
                </span>
              )}
              {type && tier !== 7 ? r.crystalOf(t.typeNames[type]) : 'Raid Den'}
            </h2>
            {info && <p className="mt-0.5 text-sm font-semibold text-slate-100">{r.found(formatPercent(info.share))}</p>}
          </div>
        </div>
        {conditions.length > 0 && (
          <dl className="relative grid w-full grid-cols-3 gap-2 md:w-auto">
            {conditions.map(([label, value]) => (
              <div key={label} className="flex min-w-0 flex-col justify-between rounded-xl bg-slate-950/60 px-2.5 py-2 sm:min-w-32 sm:px-3">
                <dt className="text-xs font-semibold leading-tight text-slate-200">{label}</dt>
                <dd className="mt-1 text-lg font-extrabold leading-tight tabular-nums text-white">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      <div className="border-b border-slate-800 p-4 sm:p-5">
        {type && tier !== 7 ? (
          <>
            <AttackAdvice types={[type]} wide t={t} />
            {team}
          </>
        ) : (
          <p className="flex items-start gap-2.5 text-base font-semibold leading-snug text-amber-100">
            {tier === 7 ? <Sparkles aria-hidden className="h-5 w-5 shrink-0 text-amber-300" /> : <ArrowUp aria-hidden className="h-5 w-5 shrink-0 text-amber-300" />}
            {tier === 7 ? r.sevenHint : r.chooseType}
          </p>
        )}
        {bossCount > 0 && (
          <button
            type="button"
            onClick={onSeeBosses}
            className="mt-3.5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-600 bg-slate-800 px-4 text-sm font-bold text-white hover:border-slate-400 cursor-pointer sm:hidden"
          >
            {r.seeBosses(bossCount)}
            <ArrowDown aria-hidden className="h-4 w-4 shrink-0" />
          </button>
        )}
      </div>

      {info && (
        <div className="border-b border-slate-800 p-4 sm:p-5">
          <h3 className="text-base font-bold text-amber-200">{r.reward}</h3>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1.5 text-base font-bold text-white">
            <p className="flex items-center gap-2">
              <CircleDot aria-hidden className="h-5 w-5 shrink-0 text-emerald-300" />
              {r.catchLine(info.level, info.ivs)}
            </p>
            <p className="flex items-center gap-2 tabular-nums">
              <Coins aria-hidden className="h-5 w-5 shrink-0 text-yellow-300" />
              {info.money.toLocaleString('en')} CobbleDollars
            </p>
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))]">
            {info.tera && tier !== 7 && <LootTile icon="mega_showdown:stellar_tera_shard" name={`Tera Shard ${formatRange(...info.tera)}`} note={r.fromTera} />}
            {loot.map(([id, chance]) => (
              <LootTile
                key={id}
                icon={LOOT_ICONS[id] ?? id}
                name={r.lootGroups[id as keyof typeof r.lootGroups] ?? ((lang === 'th' && data.items[id].th) || data.items[id].en)}
                note={r.lootChance(formatPercent(chance))}
              />
            ))}
          </ul>
          <div className="mt-3">
            <Fold label={r.allLoot}>
              <p className="mb-1 px-1 text-sm text-slate-300">{r.lootHint}</p>
              <LootList data={data} tier={tier!} lang={lang} t={t} />
            </Fold>
          </div>
        </div>
      )}

      <ul className="grid gap-x-5 gap-y-2.5 bg-slate-950/40 p-4 sm:px-5 md:grid-flow-col md:auto-cols-fr">
        {tips.map(({ icon: Icon, color, text }) => (
          <li key={text} className="flex items-start gap-2.5 text-sm leading-snug text-slate-200">
            <Icon aria-hidden className={`h-5 w-5 shrink-0 ${color}`} />
            {text}
          </li>
        ))}
      </ul>
    </section>
  );
};
