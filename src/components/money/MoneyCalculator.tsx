import React from 'react';
import { Coins, PiggyBank, ShoppingBasket, Swords, type LucideIcon } from 'lucide-react';
import type { Language, MoneyCalc, MoneyData, TrainersDataset } from '../../types';
import type { Translations } from '../../i18n/translations';
import { FILTER_BUTTON, FILTER_IDLE } from '../FilterParts';
import { Panel } from '../Panel';
import { BasketCalculator } from './BasketCalculator';
import { BattleCalculator } from './BattleCalculator';
import { PastureCalculator } from './PastureCalculator';
import { SellCalculator } from './SellCalculator';

const CALCS: [MoneyCalc, LucideIcon][] = [
  ['battle', Swords],
  ['sell', Coins],
  ['buy', ShoppingBasket],
  ['pasture', PiggyBank],
];

interface MoneyCalculatorProps {
  data: MoneyData;
  trainersData: TrainersDataset;
  calc: MoneyCalc;
  onCalcChange: (calc: MoneyCalc) => void;
  sell?: string;
  onSellChange: (id: string) => void;
  /** Makes the total of the basket the amount to earn. */
  onEarn: (total: number) => void;
  lang: Language;
  t: Translations;
}

/** One calculator at a time. All but the basket stay mounted, so nothing picked is lost on a look at another. */
export const MoneyCalculator: React.FC<MoneyCalculatorProps> = ({ data, trainersData, calc, onCalcChange, sell, onSellChange, onEarn, lang, t }) => {
  const m = t.money;
  return (
    <Panel as="section" aria-labelledby="money-calc" raised>
      <h2 id="money-calc" className="sr-only">
        {m.calcTitle}
      </h2>
      <div role="group" aria-label={m.calcTitle} className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {CALCS.map(([id, Icon]) => (
          <button
            key={id}
            type="button"
            aria-pressed={calc === id}
            onClick={() => onCalcChange(id)}
            className={`flex items-center justify-center gap-2 px-1.5 max-[400px]:gap-1 ${FILTER_BUTTON} sm:text-sm ${calc === id ? 'border-white bg-white text-slate-950' : FILTER_IDLE}`}
          >
            <Icon aria-hidden className={`h-5 w-5 shrink-0 ${calc === id ? '' : 'text-emerald-300'}`} />
            <span className="min-w-0">{m.calcs[id]}</span>
          </button>
        ))}
      </div>
      <div hidden={calc !== 'battle'}>
        <BattleCalculator data={data} trainersData={trainersData} t={t} />
      </div>
      <div hidden={calc !== 'sell'}>
        <SellCalculator data={data} sell={sell} onSellChange={onSellChange} lang={lang} t={t} />
      </div>
      {calc === 'buy' && <BasketCalculator onEarn={onEarn} lang={lang} t={t} />}
      <div hidden={calc !== 'pasture'}>
        <PastureCalculator data={data} t={t} />
      </div>
    </Panel>
  );
};
