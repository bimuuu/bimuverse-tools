import React, { useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import type { Language, MoneyCalc, MoneyData, Region, TrainerMode, TrainersDataset } from '../../types';
import type { Translations } from '../../i18n/translations';
import { SELL_GROUPS, findSellGroup, formatMoney, getBattlePayout, getPastureHour, getSale, getSellItems, getTrainerPayout, type SellGroup } from '../../utils/money';
import { normalizeName } from '../../utils/searchName';
import { ItemIcon } from '../items/ItemIcon';
import { OpenItemButton } from '../items/OpenItemButton';

const REGIONS: Region[] = ['kanto', 'johto', 'hoenn', 'sinnoh'];
const CALCS: MoneyCalc[] = ['battle', 'sell', 'pasture'];
const MODES: TrainerMode[] = ['default', 'tough-gyms', 'hell-mode', 'tough-triples', 'hell-mode-triples'];
const MAX_COUNT = 99999;
const WILD_LEVELS = [10, 25, 50, 75, 100];
const AMOUNTS = [1, 16, 64];
const FOUND = 12;
const DEFAULT_ITEM = 'cobblemon:pp_up';

/** A choice that stays selected. */
const Choice: React.FC<{ active: boolean; onClick: () => void; className?: string; children: React.ReactNode }> = ({ active, onClick, className = '', children }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`min-h-10 rounded-xl border px-3 py-1.5 text-[13px] font-semibold leading-tight transition-colors cursor-pointer ${className} ${
      active ? 'border-emerald-400 bg-emerald-400/15 text-emerald-100' : 'border-slate-700/80 bg-slate-950/60 text-slate-200 hover:border-emerald-400/60 hover:text-white'
    }`}
  >
    {children}
  </button>
);

/** A whole number within limits. The text may be empty while typing; it counts as the lowest value. */
const NumberField: React.FC<{ id: string; label: string; min: number; max: number; value: string; onChange: (value: string) => void }> = ({ id, label, min, max, value, onChange }) => (
  <div>
    <label htmlFor={id} className="mb-1 block text-[12px] font-medium text-slate-400">
      {label}
    </label>
    <input
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={value}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
        onChange(digits && String(Math.min(Number(digits), max)));
      }}
      onBlur={() => onChange(String(Math.max(min, Number(value))))}
      className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 py-2 text-sm text-white outline-none transition-colors focus:border-emerald-400"
    />
  </div>
);
const Result: React.FC<{ label: string; amount: number; strong?: boolean }> = ({ label, amount, strong }) => (
  <div className={`rounded-xl border px-3 py-2.5 ${strong ? 'border-emerald-400/50 bg-emerald-400/10' : 'border-slate-800 bg-slate-950/50'}`}>
    <p className="text-xs text-slate-400">{label}</p>
    <p className={`break-words font-extrabold tabular-nums ${strong ? 'text-xl text-emerald-300' : 'text-base leading-7 text-slate-100'}`}>{formatMoney(amount)}</p>
  </div>
);

interface MoneyCalculatorProps {
  data: MoneyData;
  trainersData: TrainersDataset;
  calc: MoneyCalc;
  onCalcChange: (calc: MoneyCalc) => void;
  /** Item to sell; kept in the address, so it is still there after a look at the Item finder. */
  sell?: string;
  onSellChange: (id: string) => void;
  lang: Language;
  t: Translations;
}

export const MoneyCalculator: React.FC<MoneyCalculatorProps> = ({ data, trainersData, calc, onCalcChange, sell, onSellChange, lang, t }) => {
  const m = t.money;
  const [mode, setMode] = useState<TrainerMode>('default');
  const [modesOpen, setModesOpen] = useState(false);
  /** Null: wild Pokémon. */
  const [region, setRegion] = useState<Region | null>(null);
  const [order, setOrder] = useState(1);
  const [count, setCount] = useState('1');
  const [level, setLevel] = useState('50');
  const itemId = sell && data.items[sell] ? sell : DEFAULT_ITEM;
  const [group, setGroup] = useState<SellGroup>(() => findSellGroup(itemId));
  const [allShown, setAllShown] = useState(false);
  const [query, setQuery] = useState('');
  const [amount, setAmount] = useState('64');
  const [mons, setMons] = useState('1');
  const [friendly, setFriendly] = useState(false);
  const atLeast = (text: string) => Math.max(1, Number(text));

  // The place in the region stays when the region or the mode changes.
  const trainers = trainersData[mode].filter((tr) => tr.region === region && tr.team.length > 0).sort((a, b) => a.order - b.order);
  const trainer = trainers.find((tr) => tr.order === order) ?? trainers[0];
  const modeNames: Record<TrainerMode, string> = {
    default: t.modeDefault,
    'tough-gyms': t.modeToughGyms,
    'hell-mode': t.modeHellMode,
    'tough-triples': t.modeToughTriples,
    'hell-mode-triples': t.modeHellModeTriples,
  };
  const payout = trainer ? getTrainerPayout(trainer, data.multiplier) : getBattlePayout(Array(atLeast(count)).fill(atLeast(level)), data.multiplier);
  const sale = getSale(data, itemId, atLeast(amount));
  const search = query.trim().toLowerCase();
  const nameQuery = normalizeName(search);
  const found = search
    ? Object.keys(data.items)
        .filter((id) => (nameQuery && normalizeName(data.items[id].name).includes(nameQuery)) || data.items[id].th?.includes(search))
        .sort((a, b) => data.items[b].price - data.items[a].price)
    : getSellItems(data, group);
  const shown = allShown ? found : found.slice(0, FOUND);
  const hour = getPastureHour(data) * atLeast(mons) * (friendly ? 1 + data.pasture.friendshipBonus : 1);

  return (
    <section aria-labelledby="money-calc" className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
      <h2 id="money-calc" className="sr-only">
        {m.calcTitle}
      </h2>
      <div role="group" aria-label={m.calcTitle} className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-950/60 p-1">
        {CALCS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={calc === id}
            onClick={() => onCalcChange(id)}
            className={`min-h-10 rounded-lg px-1 text-[13px] font-semibold leading-tight cursor-pointer ${calc === id ? 'bg-emerald-400/15 text-emerald-100 ring-1 ring-inset ring-emerald-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
          >
            {m.calcs[id]}
          </button>
        ))}
      </div>

      {calc === 'battle' && (
        <div className="mt-4 flex flex-col gap-3">
          <div role="group" aria-label={m.opponent} className="flex flex-wrap gap-1.5">
            <Choice active={!region} onClick={() => setRegion(null)}>
              {m.wild}
            </Choice>
            {REGIONS.map((r) => (
              <Choice key={r} active={region === r} onClick={() => setRegion(r)}>
                {r[0].toUpperCase() + r.slice(1)}
              </Choice>
            ))}
          </div>

          {region ? (
            <>
              <div>
                <button
                  type="button"
                  aria-expanded={modesOpen}
                  onClick={() => setModesOpen(!modesOpen)}
                  className="inline-flex min-h-10 items-center gap-1.5 text-[13px] text-slate-400 hover:text-white cursor-pointer sm:min-h-8"
                >
                  {t.builds.mode}: <span className="font-semibold text-slate-100">{modeNames[mode]}</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${modesOpen ? 'rotate-180' : ''}`} />
                </button>
                {modesOpen && (
                  <div role="group" aria-label={t.builds.mode} className="mt-1 flex flex-wrap gap-1.5">
                    {MODES.map((id) => (
                      <Choice
                        key={id}
                        active={mode === id}
                        onClick={() => {
                          setMode(id);
                          setModesOpen(false);
                        }}
                      >
                        {modeNames[id]}
                      </Choice>
                    ))}
                  </div>
                )}
              </div>
              <div role="group" aria-label={m.opponent} className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-7">
                {trainers.map((tr) => (
                  <Choice key={tr.id} active={tr === trainer} onClick={() => setOrder(tr.order)} className="min-w-0 max-sm:px-2 text-left">
                    <span className="block break-words">{tr.name}</span>
                    <span className="mt-0.5 block text-xs font-normal text-slate-400">Lv. {Math.max(...tr.team.map((p) => p.level))}</span>
                  </Choice>
                ))}
              </div>
            </>
          ) : (
            <div className="grid gap-3 sm:grid-cols-[1fr_10rem_10rem] sm:items-end">
              <div role="group" aria-label={m.level} className="grid grid-cols-5 gap-1.5">
                {WILD_LEVELS.map((n) => (
                  <Choice key={n} active={level === String(n)} onClick={() => setLevel(String(n))} className="px-1 text-center">
                    Lv. {n}
                  </Choice>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:contents">
                <NumberField id="money-level" label={m.level} min={1} max={100} value={level} onChange={setLevel} />
                <NumberField id="money-count" label={m.count} min={1} max={6} value={count} onChange={setCount} />
              </div>
            </div>
          )}
          <div aria-live="polite" className="sticky bottom-0 z-10 -mx-4 bg-slate-900 px-4 py-2 grid grid-cols-3 items-stretch gap-2">
            <Result label={m.min} amount={payout.min} />
            <Result label={m.average} amount={payout.average} strong />
            <Result label={m.max} amount={payout.max} />
          </div>
          <p className="text-xs text-slate-400">{m.battleNote}</p>
        </div>
      )}

      {calc === 'sell' && (
        <div className="mt-4 flex flex-col gap-3">
          <div>
            <label htmlFor="money-item" className="mb-1 block text-[12px] font-medium text-slate-400">
              {m.item}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="money-item"
                type="text"
                autoComplete="off"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setAllShown(false);
                }}
                placeholder={m.itemSearch}
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2 pl-9 pr-9 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-emerald-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.clearSearch}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <div role="group" aria-label={m.kinds} className="mt-2 flex flex-wrap gap-1.5">
              {SELL_GROUPS.map((id) => (
                <Choice
                  key={id}
                  active={!search && group === id}
                  onClick={() => {
                    setGroup(id);
                    setQuery('');
                    setAllShown(false);
                  }}
                >
                  {m.sellGroups[id]}
                </Choice>
              ))}
            </div>
          </div>
          {shown.length ? (
            <div role="group" aria-label={m.item} className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-6">
              {shown.map((id) => (
                <Choice key={id} active={itemId === id} onClick={() => onSellChange(id)} className="flex min-w-0 flex-col items-start text-left">
                  <ItemIcon id={id} className="mb-1 h-8 w-8" />
                  <span className="max-w-full break-words">{data.items[id].name}</span>
                  {lang === 'th' && data.items[id].th && <span className="mt-0.5 max-w-full break-words text-xs font-normal text-slate-400">{data.items[id].th}</span>}
                  <span className="mt-auto pt-0.5 text-xs text-emerald-300">{formatMoney(data.items[id].price)}</span>
                </Choice>
              ))}
              {found.length > shown.length && (
                <button
                  type="button"
                  onClick={() => setAllShown(true)}
                  className="min-h-10 rounded-xl border border-dashed border-slate-600 px-3 text-[13px] font-semibold text-slate-300 hover:border-emerald-400/60 hover:text-white cursor-pointer"
                >
                  {m.moreItems(found.length - shown.length)}
                </button>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-400">{m.itemNotFound}</p>
          )}
          <div className="grid grid-cols-[1fr_auto] items-end gap-1.5 sm:grid-cols-[10rem_auto] sm:justify-start">
            <NumberField id="money-amount" label={m.amount} min={1} max={MAX_COUNT} value={amount} onChange={setAmount} />
            <div role="group" aria-label={m.amount} className="flex gap-1.5">
              {AMOUNTS.map((n) => (
                <Choice key={n} active={amount === String(n)} onClick={() => setAmount(String(n))}>
                  {n}
                </Choice>
              ))}
            </div>
          </div>
          <div aria-live="polite" className="sticky bottom-0 z-10 -mx-4 bg-slate-900 px-4 py-2 flex flex-col gap-2">
            <Result label={`${m.total}: ${data.items[itemId].name}`} amount={sale.total} strong />
            {sale.packedTotal > sale.total && (
              <p className="rounded-xl border border-amber-300/40 bg-amber-300/10 px-3 py-2 text-sm text-amber-100">
                {m.packed(sale.packed.map(([id, k]) => `${formatMoney(k)} × ${data.items[id].name}`).join(' + '), formatMoney(sale.packedTotal))}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
            <span>{m.getItem(data.items[itemId].name)}</span>
            <OpenItemButton id={itemId} t={t} />
          </div>
          <p className="text-xs text-slate-400">{m.sellNote}</p>
        </div>
      )}

      {calc === 'pasture' && (
        <div className="mt-4 flex flex-col gap-3">
          <div className="grid items-end gap-3 sm:grid-cols-2">
            <NumberField id="money-mons" label={m.mons(data.pasture.slots)} min={1} max={data.pasture.slots} value={mons} onChange={setMons} />
            <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm text-slate-200">
              <input type="checkbox" checked={friendly} onChange={(e) => setFriendly(e.target.checked)} className="h-4 w-4 accent-emerald-400" />
              {m.friendly(1 + data.pasture.friendshipBonus)}
            </label>
          </div>
          <div aria-live="polite">
            <Result label={m.perHour} amount={hour} strong />
          </div>
          <p className="text-xs text-slate-400">{m.pastureNote}</p>
        </div>
      )}
    </section>
  );
};
