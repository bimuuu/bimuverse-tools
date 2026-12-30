import React from 'react';
import type { Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { BallResult } from '../../utils/catching';
import { formatMoney } from '../../utils/money';
import { formatShare } from '../../utils/spawnFood';
import { ItemIcon } from '../items/ItemIcon';
import { OpenItemButton } from '../items/OpenItemButton';

interface BallCardProps {
  result: BallResult;
  first: boolean;
  cheapest: boolean;
  lang: Language;
  t: Translations;
}

/** One recommended ball: chance per throw, how many to bring and what that costs. */
export const BallCard: React.FC<BallCardProps> = ({ result: { ball, x, chance, count, cost, once }, first, cheapest, lang, t }) => {
  const c = t.catching;
  return (
    <li className={`flex flex-col rounded-2xl border p-4 ${first ? 'border-red-400/60 bg-red-400/10' : 'border-slate-800 bg-slate-900/75'}`}>
      <div className="flex min-h-5 flex-wrap gap-1.5 text-xs font-semibold max-sm:empty:hidden">
        {first && <span className="rounded-md bg-red-400 px-1.5 py-0.5 text-slate-950">{c.best}</span>}
        {cheapest && <span className="rounded-md bg-emerald-400/20 px-1.5 py-0.5 text-emerald-200">{c.cheapest}</span>}
      </div>
      <div className="mt-2 flex items-center gap-2.5">
        <ItemIcon id={ball.id} className="h-10 w-10" />
        <div className="min-w-0">
          <p className="text-base font-bold leading-tight text-white">
            {ball.name} <span className="text-sm font-semibold text-slate-400">×{Number(x.toFixed(1))}</span>
          </p>
          {lang === 'th' && ball.th && <p className="text-xs text-slate-400">{ball.th}</p>}
        </div>
      </div>
      <p className={`mt-1 text-3xl font-extrabold tabular-nums ${first ? 'text-red-200' : 'text-slate-100'}`}>{formatShare(chance)}</p>
      <p className="mt-1 text-sm font-semibold text-slate-200">{once ? c.onlyFirst : c.bring(count)}</p>
      <p className="text-xs text-slate-400">{Number.isFinite(cost) ? c.cost(formatMoney(cost)) : c.noShop}</p>
      {ball.needs && x > 1 && <p className="mt-2 text-xs text-slate-300">{c.needs[ball.needs]}</p>}
      <div className="mt-auto pt-1">
        <OpenItemButton id={ball.id} t={t} />
      </div>
    </li>
  );
};
