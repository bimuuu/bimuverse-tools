import React, { useContext, useState } from 'react';
import { Cherry, PackageSearch, RotateCcw } from 'lucide-react';
import type { Language, SpawnEntry, TrainingData, TrainingSelection } from '../../types';
import type { Translations } from '../../i18n/translations';
import { STATS } from '../../utils/breeding';
import { formatMoney } from '../../utils/money';
import { OpenBerryContext, OpenItemContext } from '../../utils/openItem';
import { EV_KINDS, getAmount, getDefeats, getStat } from '../../utils/training';
import { ItemIcon } from '../items/ItemIcon';
import { TrainingSpots } from './TrainingSpots';

interface EvPlannerProps {
  data: TrainingData;
  spawns: SpawnEntry[];
  selection: TrainingSelection;
  onChange: (selection: TrainingSelection) => void;
  onJumpToPokemon: (name: string) => void;
  lang: Language;
  t: Translations;
}

const AMOUNTS = [4, 100, 252];
/** EVs one Pokémon can give in a stat; 0 stands for all the others. */
const GIVEN = [3, 2, 1, 0];
const CARD = 'flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-left transition-colors hover:border-slate-700 hover:bg-slate-900 cursor-pointer';

export const EvPlanner: React.FC<EvPlannerProps> = ({ data, spawns, selection, onChange, onJumpToPokemon, lang, t }) => {
  const x = t.training;
  const openItem = useContext(OpenItemContext);
  const openBerry = useContext(OpenBerryContext);
  // Text while typing, so the box can be emptied.
  const [text, setText] = useState<string | null>(null);
  const stat = getStat(selection);
  const statName = x.stats[stat];
  const amount = getAmount(selection, data.max);
  const at = STATS.indexOf(stat);
  const power = data.power[at];
  const bonus = selection.noItem ? 0 : data.items[power].amount!;
  const { plan } = selection;
  const owner = plan && selection.dexId ? spawns.find((s) => s.dexId === selection.dexId)?.name : undefined;
  const changed = Boolean(plan || selection.stat || selection.amount || selection.noItem);

  const kinds = EV_KINDS.map((kind) => {
    const id = data[kind][at];
    const item = data.items[id];
    const count = Math.ceil(amount / item.amount!);
    return { id, item, count, price: count * item.price! };
  });
  const cheapest = Math.min(...kinds.map((k) => k.price));
  const berry = data.berry[at];

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
        <div className="mb-2 flex min-h-7 flex-wrap items-center justify-between gap-2">
          <p id="training-stats" className="text-sm font-semibold text-white">
            {plan ? x.planTitle(owner) : x.statLabel}
          </p>
          {changed && (
            <button
              type="button"
              onClick={() => {
                setText(null);
                onChange({ from: selection.from, to: selection.to });
              }}
              className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {plan ? x.clearPlan : t.resetFilters}
            </button>
          )}
        </div>
        <div role="group" aria-labelledby="training-stats" className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {STATS.map((s) => {
            const active = s === stat;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setText(null);
                  onChange({ ...selection, stat: s, amount: undefined });
                }}
                className={`flex min-h-12 flex-col items-center justify-center rounded-xl border px-1 py-1.5 text-center text-sm font-bold leading-tight cursor-pointer ${
                  active
                    ? 'border-purple-400 bg-purple-400 text-slate-950'
                    : plan?.[s]
                      ? 'border-purple-400/60 bg-purple-400/10 text-purple-100 hover:border-purple-300'
                      : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                {x.stats[s]}
                {plan && <span className="text-xs font-semibold tabular-nums">{plan[s] ? `+${plan[s]}` : '–'}</span>}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label htmlFor="training-amount" className="w-full text-sm font-semibold text-white sm:mr-1 sm:w-auto">
            {x.amountLabel}
          </label>
          <input
            id="training-amount"
            type="number"
            inputMode="numeric"
            min={1}
            max={data.max}
            value={text ?? amount}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              setText(e.target.value);
              const n = Math.round(Number(e.target.value));
              if (e.target.value && n >= 1 && n <= data.max) onChange({ ...selection, amount: n });
            }}
            onBlur={() => setText(null)}
            className="h-10 w-20 rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 text-sm text-white outline-none focus:border-purple-400"
          />
          {AMOUNTS.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={amount === n}
              onClick={() => {
                setText(null);
                onChange({ ...selection, amount: n });
              }}
              className={`min-h-10 min-w-12 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                amount === n ? 'border-purple-400/70 bg-purple-400/20 text-purple-100' : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              {n === data.max ? x.full(n) : n}
            </button>
          ))}
        </div>
      </div>

      <section aria-labelledby="training-fights" className="rounded-2xl border-2 border-purple-400/50 bg-purple-400/5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="training-fights" className="text-lg font-bold text-white">
            {x.fightTitle(amount, statName)}
          </h2>
          <div role="group" aria-label={x.heldItem} className="grid w-full grid-cols-2 gap-1 rounded-xl border border-slate-700 bg-slate-950/60 p-1 sm:w-auto">
            {[false, true].map((none) => (
              <button
                key={String(none)}
                type="button"
                aria-pressed={Boolean(selection.noItem) === none}
                onClick={() => onChange({ ...selection, noItem: none || undefined })}
                className={`min-h-10 rounded-lg px-3 text-xs font-semibold cursor-pointer sm:min-h-9 ${Boolean(selection.noItem) === none ? 'bg-purple-400 text-slate-950' : 'text-slate-300 hover:text-white'}`}
              >
                {none ? x.withoutItem : x.withItem}
              </button>
            ))}
          </div>
        </div>
        <div aria-live="polite" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {GIVEN.map((given) => {
            const n = getDefeats(amount, given, bonus);
            return (
              <div key={given} className="rounded-xl border border-slate-700/70 bg-slate-950/60 px-3 py-3 text-center">
                <p className="text-xs font-semibold text-slate-300">{given ? x.gives(given, statName) : x.givesOther}</p>
                <p className={`mt-1 text-3xl font-extrabold tabular-nums ${n === null ? 'text-slate-500' : 'text-purple-200'}`}>{n ?? '–'}</p>
                <p className="text-xs text-slate-400">{n === null ? x.never : x.toBeat}</p>
              </div>
            );
          })}
        </div>
        {!selection.noItem && (
          <button type="button" onClick={() => openItem(power)} className="mt-3 flex w-full items-center gap-3 rounded-xl border border-slate-700/70 bg-slate-950/60 px-3 py-2.5 text-left hover:border-purple-300 cursor-pointer">
            <ItemIcon id={power} className="h-10 w-10" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-white">{x.holdItem(data.items[power].name)}</span>
              <span className="block text-xs leading-relaxed text-slate-300">{x.powerParts}</span>
            </span>
            <PackageSearch aria-hidden className="h-4 w-4 shrink-0 text-amber-200" />
          </button>
        )}
        {!selection.noItem && <p className="mt-2 text-xs leading-relaxed text-slate-400">{x.otherWarning(data.total)}</p>}
      </section>

      <TrainingSpots key={stat} data={data} pokemon={spawns} stat={stat} onJumpToPokemon={onJumpToPokemon} lang={lang} t={t} />

      <section aria-labelledby="training-items">
        <h2 id="training-items" className="mb-3 text-lg font-bold text-white">
          {x.itemsTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {kinds.map(({ id, item, count, price }) => (
            <button key={id} type="button" onClick={() => openItem(id)} className={CARD}>
              <ItemIcon id={id} className="h-11 w-11" />
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-sm font-bold text-white">
                    {count} × {item.name}
                  </span>
                  {price === cheapest && <span className="rounded bg-purple-400 px-1.5 text-[12px] font-bold text-slate-950">{x.cheapest}</span>}
                </span>
                <span className="mt-0.5 block text-base font-extrabold tabular-nums text-emerald-300">{t.items.price(price)}</span>
                <span className="block text-xs text-slate-400">{x.each(item.amount!, formatMoney(item.price!))}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="training-undo">
        <h2 id="training-undo" className="mb-3 text-lg font-bold text-white">
          {x.undoTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <button type="button" onClick={() => openBerry(berry)} className={CARD}>
            <ItemIcon id={berry} className="h-11 w-11" />
            <span className="min-w-0">
              <span className="block text-sm font-bold text-white">{data.items[berry].name}</span>
              <span className="block text-sm text-slate-300">{x.lowers(statName, data.items[berry].amount!)}</span>
            </span>
            <Cherry aria-hidden className="ml-auto h-4 w-4 shrink-0 text-blue-300" />
          </button>
          <button type="button" onClick={() => openItem(data.reset)} className={CARD}>
            <ItemIcon id={data.reset} className="h-11 w-11" />
            <span className="min-w-0">
              <span className="block text-sm font-bold text-white">{data.items[data.reset].name}</span>
              <span className="block text-sm text-slate-300">
                {x.resets} · {t.items.price(data.items[data.reset].price!)}
              </span>
            </span>
            <PackageSearch aria-hidden className="ml-auto h-4 w-4 shrink-0 text-amber-200" />
          </button>
        </div>
      </section>
    </div>
  );
};
