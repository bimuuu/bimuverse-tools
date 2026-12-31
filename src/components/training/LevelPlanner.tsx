import React, { useContext, useState } from 'react';
import { Coins, RotateCcw, Swords } from 'lucide-react';
import type { SpawnEntry, TrainingData, TrainingSelection } from '../../types';
import type { Translations } from '../../i18n/translations';
import { OpenItemContext } from '../../utils/openItem';
import { DEFAULT_FROM, DEFAULT_TO, getGrowth, planLevels } from '../../utils/training';
import { PokemonPicker } from '../builds/PokemonPicker';
import { ItemIcon } from '../items/ItemIcon';

interface LevelPlannerProps {
  data: TrainingData;
  spawns: SpawnEntry[];
  selection: TrainingSelection;
  onChange: (selection: TrainingSelection) => void;
  onOpenMoney: (goal: number) => void;
  t: Translations;
}

const LevelInput: React.FC<{ id: string; label: string; value: number; min: number; max: number; onChange: (value: number) => void }> = ({ id, label, value, min, max, onChange }) => {
  // Text while typing, so the box can be emptied.
  const [text, setText] = useState<string | null>(null);
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[12px] font-medium text-slate-400">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={text ?? value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          setText(e.target.value);
          const n = Math.round(Number(e.target.value));
          if (e.target.value && n >= min && n <= max) onChange(n);
        }}
        onBlur={() => setText(null)}
        className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 py-2 text-sm text-white outline-none focus:border-purple-400"
      />
    </div>
  );
};

export const LevelPlanner: React.FC<LevelPlannerProps> = ({ data, spawns, selection, onChange, onOpenMoney, t }) => {
  const x = t.training;
  const openItem = useContext(OpenItemContext);
  const from = selection.from ?? DEFAULT_FROM;
  const to = selection.to ?? DEFAULT_TO;
  const pokemon = selection.dexId ? spawns.find((s) => s.dexId === selection.dexId) : undefined;
  const plan = to > from ? planLevels(data, getGrowth(data, selection.dexId), from, to) : null;
  const number = (n: number) => n.toLocaleString('en-US');
  const tip = (id: string, text: string) => (
    <button key={id} type="button" onClick={() => openItem(id)} className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-left transition-colors hover:border-slate-700 hover:bg-slate-900 cursor-pointer">
      <ItemIcon id={id} className="h-11 w-11" />
      <span className="min-w-0">
        <span className="block text-sm font-bold text-white">{data.items[id].name}</span>
        <span className="block text-sm text-slate-300">{text}</span>
      </span>
    </button>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="col-span-2 sm:col-span-1">
            <PokemonPicker spawns={spawns} label={x.pick} selected={pokemon} onSelect={(dexId) => onChange({ ...selection, plan: undefined, dexId })} t={t} />
          </div>
          <LevelInput id="training-from" label={x.from} value={from} min={1} max={99} onChange={(n) => onChange({ ...selection, from: n })} />
          <LevelInput id="training-to" label={x.to} value={to} min={2} max={100} onChange={(n) => onChange({ ...selection, to: n })} />
        </div>
        <div className="mt-3 flex min-h-7 flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>{pokemon ? '' : x.usualGrowth}</span>
          {(selection.dexId || selection.from || selection.to) && (
            <button
              type="button"
              onClick={() => onChange({ view: 'level' })}
              className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.resetFilters}
            </button>
          )}
        </div>
      </div>

      {plan ? (
        <section aria-labelledby="training-exp" className="rounded-2xl border-2 border-purple-400/50 bg-purple-400/5 p-4">
          <h2 id="training-exp" className="text-lg font-bold text-white">
            {x.expTitle(from, to)}
          </h2>
          <p className="mt-1 text-3xl font-extrabold tabular-nums text-purple-200">{number(plan.exp)} EXP</p>
          <h3 className="mb-2 mt-4 text-sm font-semibold text-slate-200">{x.withCandies}</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {plan.candies.map(([id, count]) => (
              <button key={id} type="button" onClick={() => openItem(id)} className="flex items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-950/60 px-2.5 py-2.5 text-left hover:border-purple-300 cursor-pointer">
                <ItemIcon id={id} className="h-9 w-9" />
                <span className="min-w-0">
                  <span className="block text-lg font-extrabold leading-tight tabular-nums text-white">×{number(count)}</span>
                  <span className="block text-xs text-slate-300">{data.items[id].name}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="text-lg font-extrabold tabular-nums text-emerald-300">{t.items.price(plan.price)}</p>
            <button type="button" onClick={() => onOpenMoney(plan.price)} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/50 px-3 py-1 text-xs font-semibold text-slate-200 hover:border-emerald-400/60 hover:text-white cursor-pointer">
              <Coins className="h-3.5 w-3.5 text-emerald-300" />
              {t.money.earn}
            </button>
          </div>
          <p className="mt-3 flex items-center gap-2 border-t border-purple-400/20 pt-3 text-sm text-slate-200">
            <Swords className="h-4 w-4 shrink-0 text-purple-300" />
            {x.orBeat(number(plan.wins))}
          </p>
        </section>
      ) : (
        <p role="alert" className="rounded-2xl border border-dashed border-slate-700 px-4 py-8 text-center font-semibold text-slate-300">
          {x.badLevels}
        </p>
      )}

      <section aria-labelledby="training-tips">
        <h2 id="training-tips" className="mb-3 text-lg font-bold text-white">
          {x.tipsTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {tip(data.egg, x.eggTip(data.exp.egg))}
          {tip(data.share, x.shareTip)}
          {tip('cobblemon:exp_candy_xl', x.xlTip)}
        </div>
      </section>
    </div>
  );
};
