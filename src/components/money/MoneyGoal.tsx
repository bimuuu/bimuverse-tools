import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import type { MoneySelection } from '../../types';
import type { Translations } from '../../i18n/translations';
import { useItems } from '../../utils/pokemonDetails';
import { searchItems } from '../../utils/itemFinder';
import { formatMoney, parseAmount } from '../../utils/money';
import { ItemIcon } from '../items/ItemIcon';

const SUGGESTED = 6;

interface MoneyGoalProps {
  selection: MoneySelection;
  onChange: (change: Pick<MoneySelection, 'goal' | 'item'>) => void;
  t: Translations;
}

/** Items a shop sells. The item list is only loaded once somebody types a name. */
const Suggestions: React.FC<{ query: string; onPick: (id: string, price: number) => void; t: Translations }> = ({ query, onPick, t }) => {
  const { data, failed, retry } = useItems();
  if (failed)
    return (
      <p role="alert" className="mt-2 text-sm text-rose-200">
        {t.detailsFailed}{' '}
        <button type="button" onClick={retry} className="font-semibold underline cursor-pointer">
          {t.retry}
        </button>
      </p>
    );
  if (!data) return <div role="status" aria-label={t.detailsLoading} className="mt-2 h-10 animate-pulse rounded-xl bg-slate-800/60" />;
  const found = searchItems(data, '', query).filter(({ item }) => item.shops).slice(0, SUGGESTED);
  if (!found.length) return <p className="mt-2 text-sm text-slate-400">{t.money.goalNotFound}</p>;
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {found.map(({ id, item }) => (
        <button
          key={id}
          type="button"
          onClick={() => onPick(id, item.shops![0][1])}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/50 px-3 py-1 text-left text-xs font-semibold text-slate-200 hover:border-emerald-400/60 hover:text-white cursor-pointer"
        >
          <ItemIcon id={id} className="h-6 w-6" />
          {item.name} <span className="text-emerald-300">{formatMoney(item.shops![0][1])}</span>
        </button>
      ))}
    </div>
  );
};

const GoalItem: React.FC<{ id: string }> = ({ id }) => <>{useItems().data?.items[id]?.name ?? '…'}</>;

export const MoneyGoal: React.FC<MoneyGoalProps> = ({ selection: { goal, item }, onChange, t }) => {
  const m = t.money;
  const [text, setText] = useState(goal && !item ? formatMoney(goal) : '');
  const query = text.trim();
  const isAmount = /^[\d\s,]*$/.test(query);
  const clear = () => {
    setText('');
    onChange({ goal: undefined, item: undefined });
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
      <label htmlFor="money-goal" className="mb-1.5 block text-sm font-semibold text-white">
        {m.goalLabel}
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id="money-goal"
          type="text"
          autoComplete="off"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            onChange({ goal: parseAmount(e.target.value) || undefined, item: undefined });
          }}
          placeholder={m.goalPlaceholder}
          className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2.5 pl-9 pr-9 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-emerald-400"
        />
        {(text || goal) && (
          <button type="button" onClick={clear} aria-label={t.clearSearch} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {!isAmount && (
        <Suggestions
          query={query}
          onPick={(id, price) => {
            setText('');
            onChange({ goal: price, item: id });
          }}
          t={t}
        />
      )}
      {goal && (
        <p aria-live="polite" className="mt-2 flex flex-wrap items-center gap-x-1.5 text-sm text-slate-300">
          {item && (
            <>
              <ItemIcon id={item} />
              <GoalItem id={item} /> ·
            </>
          )}
          <span className="font-bold text-emerald-300">{t.items.price(goal)}</span>
        </p>
      )}
    </div>
  );
};
