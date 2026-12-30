import React, { useState } from 'react';
import type { Language, MoneyCalc, MoneyData, Region, TrainerMode, TrainersDataset } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatMoney, getBattlePayout, getPastureHour, getSale, getTrainerPayout } from '../../utils/money';
import { FilterSelect } from '../FilterSelect';

const REGIONS: Region[] = ['kanto', 'johto', 'hoenn', 'sinnoh'];
const CALCS: MoneyCalc[] = ['battle', 'sell', 'pasture'];
const MAX_COUNT = 99999;

/** A whole number within limits. The text may be empty while typing; it counts as the lowest value. */
const NumberField: React.FC<{ id: string; label: string; min: number; max: number; value: string; onChange: (value: string) => void }> = ({ id, label, min, max, value, onChange }) => (
  <div>
    <label htmlFor={id} className="mb-1 block text-[11px] font-medium text-slate-400">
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
  lang: Language;
  t: Translations;
}

export const MoneyCalculator: React.FC<MoneyCalculatorProps> = ({ data, trainersData, calc, onCalcChange, lang, t }) => {
  const m = t.money;
  const [mode, setMode] = useState<TrainerMode>('default');
  const [trainerId, setTrainerId] = useState('');
  const [count, setCount] = useState('1');
  const [level, setLevel] = useState('50');
  const [itemId, setItemId] = useState('cobblemon:pp_up');
  const [amount, setAmount] = useState('64');
  const [mons, setMons] = useState('1');
  const [friendly, setFriendly] = useState(false);
  const atLeast = (text: string) => Math.max(1, Number(text));

  const trainer = trainersData[mode].find((tr) => tr.id === trainerId);
  const payout = trainer ? getTrainerPayout(trainer, data.multiplier) : getBattlePayout(Array(atLeast(count)).fill(atLeast(level)), data.multiplier);
  const sale = getSale(data, itemId, atLeast(amount));
  const itemName = (id: string) => (lang === 'th' && data.items[id].th ? `${data.items[id].name} (${data.items[id].th})` : data.items[id].name);
  const hour = getPastureHour(data) * atLeast(mons) * (friendly ? 1 + data.pasture.friendshipBonus : 1);

  return (
    <section aria-labelledby="money-calc" className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
      <h2 id="money-calc" className="text-lg font-bold text-white">
        {m.calcTitle}
      </h2>
      <div role="group" aria-label={m.calcTitle} className="mt-3 grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-950/60 p-1">
        {CALCS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={calc === id}
            onClick={() => onCalcChange(id)}
            className={`min-h-10 rounded-lg px-1 text-[13px] font-semibold leading-tight cursor-pointer ${calc === id ? 'bg-emerald-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
          >
            {m.calcs[id]}
          </button>
        ))}
      </div>

      {calc === 'battle' && (
        <div className="mt-4 flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <FilterSelect
              id="money-mode"
              label={t.builds.mode}
              value={mode}
              onChange={(next) => {
                const same = trainer && trainersData[next as TrainerMode].find((tr) => tr.region === trainer.region && tr.order === trainer.order);
                setMode(next as TrainerMode);
                setTrainerId(same?.id ?? '');
              }}
              options={[
                { value: 'default', label: t.modeDefault },
                { value: 'tough-gyms', label: t.modeToughGyms },
                { value: 'hell-mode', label: t.modeHellMode },
                { value: 'tough-triples', label: t.modeToughTriples },
                { value: 'hell-mode-triples', label: t.modeHellModeTriples },
              ]}
              accent="emerald"
            />
            <FilterSelect
              id="money-trainer"
              label={t.builds.opponent}
              value={trainer?.id ?? ''}
              onChange={setTrainerId}
              allLabel={m.custom}
              options={REGIONS.flatMap((region) =>
                trainersData[mode]
                  .filter((tr) => tr.region === region && tr.team.length > 0)
                  .sort((a, b) => a.order - b.order)
                  .map((tr) => ({ value: tr.id, label: `${tr.name} (Lv.${Math.max(...tr.team.map((p) => p.level))})`, group: region[0].toUpperCase() + region.slice(1) })),
              )}
              accent="emerald"
            />
          </div>
          {!trainer && (
            <div className="grid grid-cols-2 gap-3">
              <NumberField id="money-count" label={m.count} min={1} max={6} value={count} onChange={setCount} />
              <NumberField id="money-level" label={m.level} min={1} max={100} value={level} onChange={setLevel} />
            </div>
          )}
          <div aria-live="polite" className="grid grid-cols-3 items-stretch gap-2">
            <Result label={m.min} amount={payout.min} />
            <Result label={m.average} amount={payout.average} strong />
            <Result label={m.max} amount={payout.max} />
          </div>
          <p className="text-xs text-slate-400">{m.battleNote}</p>
        </div>
      )}

      {calc === 'sell' && (
        <div className="mt-4 flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
            <FilterSelect
              id="money-item"
              label={m.item}
              value={itemId}
              onChange={setItemId}
              options={Object.keys(data.items)
                .sort((a, b) => data.items[b].price - data.items[a].price)
                .map((id) => ({ value: id, label: `${itemName(id)} · ${formatMoney(data.items[id].price)}` }))}
              accent="emerald"
            />
            <NumberField id="money-amount" label={m.amount} min={1} max={MAX_COUNT} value={amount} onChange={setAmount} />
          </div>
          <div aria-live="polite" className="flex flex-col gap-2">
            <Result label={m.total} amount={sale.total} strong />
            {sale.packedTotal > sale.total && (
              <p className="rounded-xl border border-amber-300/40 bg-amber-300/10 px-3 py-2 text-sm text-amber-100">
                {m.packed(sale.packed.map(([id, k]) => `${formatMoney(k)} × ${data.items[id].name}`).join(' + '), formatMoney(sale.packedTotal))}
              </p>
            )}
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
