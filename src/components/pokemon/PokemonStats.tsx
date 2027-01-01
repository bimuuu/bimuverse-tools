import React from 'react';
import { Gauge, Heart, Shield, ShieldPlus, Sparkles, Sword, type LucideIcon } from 'lucide-react';
import type { BaseStats } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatDelta } from '../../utils/battleForms';
import { getBaseStatTotal, getStatRange } from '../../utils/statSummary';
import { ChoiceRow } from '../Choices';

const STATS: { key: keyof BaseStats; icon: LucideIcon }[] = [
  { key: 'hp', icon: Heart },
  { key: 'atk', icon: Sword },
  { key: 'def', icon: Shield },
  { key: 'spa', icon: Sparkles },
  { key: 'spd', icon: ShieldPlus },
  { key: 'spe', icon: Gauge },
];
/** The colour of a bar tells how good the stat is. */
const STAT_COLORS = [
  { id: 'great', from: 110, bar: 'bg-emerald-400', text: 'text-emerald-300' },
  { id: 'good', from: 85, bar: 'bg-lime-400', text: 'text-lime-300' },
  { id: 'fair', from: 60, bar: 'bg-amber-400', text: 'text-amber-300' },
  { id: 'low', from: 0, bar: 'bg-rose-400', text: 'text-rose-300' },
] as const;
const getStatColor = (value: number) => STAT_COLORS.find((l) => value >= l.from) ?? STAT_COLORS[3];
/** A base stat that fills the bar. */
const MAX_STAT = 220;
const LEVELS = ['base', '50', '100'] as const;
export type StatLevel = (typeof LEVELS)[number];

const deltaColor = (delta: number) => (delta > 0 ? 'text-emerald-400' : 'text-rose-400');
const percent = (value: number, of: number) => `${Math.min(100, (value / of) * 100)}%`;

interface PokemonStatsProps {
  stats: BaseStats;
  /** Base stats to show the difference from. */
  before: BaseStats | null;
  /** Whose they are. */
  beforeLabel?: string;
  level: StatLevel;
  onLevel: (level: StatLevel) => void;
  t: Translations;
  /** Notes below the bars. */
  children?: React.ReactNode;
}

/** The six stats as bars: the base ones, or from the lowest to the highest at a level. */
export const PokemonStats: React.FC<PokemonStatsProps> = ({ stats, before, beforeLabel, level, onLevel, t, children }) => {
  const actual = level === 'base' ? null : Number(level);
  const totalDelta = before ? getBaseStatTotal(stats) - getBaseStatTotal(before) : 0;
  return (
    <section className="rounded-xl border border-slate-700/70 bg-slate-950/50 p-3">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-white">{t.baseStatsLabel}</h3>
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-slate-300">
          {t.statLabels.bst}
          <strong className="text-2xl font-extrabold leading-none tabular-nums text-white">{getBaseStatTotal(stats)}</strong>
          {totalDelta !== 0 && <strong className={`text-base tabular-nums ${deltaColor(totalDelta)}`}>{formatDelta(totalDelta)}</strong>}
          {beforeLabel && <span className="text-xs">{t.comparedWith(beforeLabel)}</span>}
        </p>
      </div>
      <div className="mb-3.5">
        <ChoiceRow label={t.statView.label} value={level} options={LEVELS.map((id) => ({ id, label: id === 'base' ? t.statView.base : `Lv. ${id}` }))} onChange={onLevel} accent="violet" />
      </div>
      <div className="flex flex-col gap-2.5">
        {STATS.map(({ key, icon: Icon }) => {
          const delta = before ? stats[key] - before[key] : 0;
          // The colour stays that of the base stat: a level does not make a Pokémon better than others.
          const { bar, text } = getStatColor(stats[key]);
          const [min, max] = actual ? getStatRange(key, stats[key], actual) : [stats[key], stats[key]];
          // HP grows by a formula of its own, so each stat is measured against the highest of its kind.
          const full = actual ? getStatRange(key, MAX_STAT, actual)[1] : MAX_STAT;
          return (
            <div key={key} className="flex min-h-5 items-center gap-2.5 text-sm">
              <span className="flex w-28 shrink-0 items-center gap-1.5 font-semibold text-slate-100 sm:w-36">
                <Icon aria-hidden className="h-4 w-4 shrink-0 text-slate-400" />
                {t.statLabels[key]}
              </span>
              <strong className={`shrink-0 text-right leading-none tabular-nums ${actual ? 'w-18 whitespace-nowrap text-[15px] sm:w-20 sm:text-base' : 'w-9 text-lg'} ${text}`}>{min === max ? min : `${min}–${max}`}</strong>
              {before && !actual && <strong className={`w-9 shrink-0 text-right tabular-nums ${delta ? deltaColor(delta) : 'text-slate-500'}`}>{delta ? formatDelta(delta) : '–'}</strong>}
              <span className="relative h-3.5 min-w-6 flex-1 overflow-hidden rounded-full bg-slate-800">
                {max > min && <span className={`absolute inset-y-0 left-0 rounded-full opacity-40 ${bar}`} style={{ width: percent(max, full) }} />}
                <span className={`absolute inset-y-0 left-0 rounded-full ${bar}`} style={{ width: percent(min, full) }} />
              </span>
            </div>
          );
        })}
      </div>
      {actual && <p className="mt-3 text-[13px] leading-relaxed text-slate-200">{t.statView.note}</p>}
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
        {STAT_COLORS.map(({ id, bar }) => (
          <li key={id} className="flex items-center gap-1.5">
            <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${bar}`} />
            {t.statLevels[id]}
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
};
