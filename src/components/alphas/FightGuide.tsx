import React from 'react';
import { ArrowRight, ArrowUp, Gift, Swords, TriangleAlert } from 'lucide-react';
import type { AlphasData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { ALPHA_LEVELS, getAlphaLevel, getBoosts, getTier, getTypeRewards, TYPE_REWARD } from '../../utils/alphas';
import { useFilter } from '../../utils/pageFilters';
import { Choice } from '../Choices';
import { Panel } from '../Panel';
import { RewardList } from './RewardList';

const LEVELS = ['10', '20', '30', '40', '50', '60', '70', '80', '90', '100'] as const;
const USUAL = '50';

/** For the level of the player's strongest Pokémon: how strong the Alpha is and what it gives. */
export const FightGuide: React.FC<{ data: AlphasData; t: Translations }> = ({ data, t }) => {
  const x = t.alphas;
  const [chosen, setChosen] = useFilter('alphas', 'lv', LEVELS);
  const party = Number(chosen || USUAL);
  const level = getAlphaLevel(party);
  const boosts = getBoosts(level);
  const tier = getTier(level);
  /** The same chances for every type. */
  const [gem, berry] = getTypeRewards(data, 'fire', tier);
  return (
    <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
      <Panel as="section" border="border-2 border-violet-300/50">
        <h2 className="text-lg font-bold text-white">{x.levelTitle}</h2>
        <p className="mb-3 mt-0.5 text-sm text-slate-300">{x.levelHint}</p>
        <div role="group" aria-label={x.levelTitle} className="grid grid-cols-5 gap-2">
          {LEVELS.map((lv) => (
            <Choice key={lv} active={String(party) === lv} accent="violet" onClick={() => setChosen(lv === USUAL ? '' : lv)} className="px-1 text-base tabular-nums">
              {lv}
            </Choice>
          ))}
        </div>
        <div role="status" className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl bg-slate-950/60 p-3 text-center">
          <p>
            <span className="block text-xs font-semibold text-slate-300">{x.yours}</span>
            <span className="mt-1 block text-2xl font-extrabold tabular-nums text-white sm:text-3xl">Lv. {party}</span>
          </p>
          <ArrowRight aria-hidden className="h-6 w-6 text-violet-300" />
          <p>
            <span className="block text-xs font-semibold text-slate-300">{x.its}</span>
            <span className="mt-1 block text-2xl font-extrabold tabular-nums text-violet-200 sm:text-3xl">Lv. {level}</span>
          </p>
        </div>
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-rose-400/15 p-3">
          <span className="flex h-14 min-w-14 shrink-0 items-center justify-center gap-0.5 rounded-xl bg-rose-300 px-2 text-2xl font-extrabold tabular-nums text-slate-950">
            <ArrowUp aria-hidden className="h-5 w-5" />
            {boosts}
          </span>
          <p className="text-sm leading-snug text-slate-100">
            <strong className="block text-base text-white">{x.boostTitle(boosts)}</strong>
            {x.boostText}
          </p>
        </div>
        <ul aria-label={x.ruleTitle} className="mt-3 grid grid-cols-5 gap-1 text-center">
          {ALPHA_LEVELS.map(([upTo, above], i) => {
            const from = i ? ALPHA_LEVELS[i - 1][0] + 1 : 1;
            const here = party >= from && party <= upTo;
            return (
              <li key={upTo} className={`rounded-lg px-0.5 py-1.5 ${here ? 'bg-violet-300 text-slate-950' : 'bg-slate-800/80 text-white'}`}>
                <span className={`block text-xs font-semibold tabular-nums ${here ? '' : 'text-slate-300'}`}>
                  {from}–{upTo}
                </span>
                <span className="block text-base font-extrabold tabular-nums">+{above}</span>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel as="section" border="border-2 border-amber-300/50">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <Gift aria-hidden className="h-5 w-5 text-amber-300" />
          {x.rewardTitle(level)}
        </h2>
        <p className="mt-2.5 flex items-center gap-2.5 rounded-xl bg-amber-300 px-3 py-2.5 text-sm font-bold leading-snug text-slate-950">
          <TriangleAlert aria-hidden className="h-5 w-5 shrink-0" />
          {x.catchWarning}
        </p>
        {data.tiers[tier].map((pool, i) => (
          <React.Fragment key={i}>
            <h3 className="mb-2 mt-3.5 text-sm font-bold text-slate-100">{i ? x.alsoOne : x.oneOf}</h3>
            <RewardList rewards={pool} data={data} />
          </React.Fragment>
        ))}
        <h3 className="mb-2 mt-3.5 text-sm font-bold text-slate-100">{x.typeRewardTitle(TYPE_REWARD * 100)}</h3>
        <p className="flex items-center gap-2.5 rounded-xl bg-slate-800/80 px-3 py-2.5 text-sm leading-snug text-slate-100">
          <Swords aria-hidden className="h-5 w-5 shrink-0 text-amber-200" />
          <span>{x.typeReward(Math.round(gem[1] * 100), Math.round(berry[1] * 100))}</span>
        </p>
      </Panel>
    </div>
  );
};
