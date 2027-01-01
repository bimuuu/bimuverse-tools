import React, { useContext } from 'react';
import { PackageSearch } from 'lucide-react';
import type { Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { BallResult } from '../../utils/catching';
import { formatMoney } from '../../utils/money';
import { OpenItemContext } from '../../utils/openItem';
import { formatShare } from '../../utils/spawnFood';
import { ItemIcon } from '../items/ItemIcon';

interface BallCardProps {
  result: BallResult;
  first: boolean;
  cheapest: boolean;
  lang: Language;
  t: Translations;
}

/** One recommended ball: chance per throw, how many to bring and what that costs. The best one takes the whole row. */
export const BallCard: React.FC<BallCardProps> = ({ result: { ball, x, chance, count, cost, once }, first, cheapest, lang, t }) => {
  const c = t.catching;
  const openItem = useContext(OpenItemContext);
  const look = first
    ? 'border-red-400 from-red-700/80 to-red-700/25 hover:border-red-200'
    : cheapest
      ? 'border-emerald-500/60 from-emerald-700/70 to-emerald-700/15 hover:border-emerald-300'
      : 'border-slate-600 from-slate-700/80 to-slate-700/25 hover:border-slate-300';
  return (
    <li className={first ? 'sm:col-span-2' : 'sm:last:even:col-span-2'}>
      <button type="button" onClick={() => openItem(ball.id)} className={`flex h-full w-full flex-col rounded-2xl border-2 bg-slate-900 bg-gradient-to-r p-3 text-left card-lift cursor-pointer sm:p-4 ${look}`}>
        {(first || cheapest) && (
          <span className="mb-2 flex flex-wrap gap-1.5 text-xs font-bold text-slate-950">
            {first && <span className="rounded-md bg-red-300 px-2 py-0.5">{c.best}</span>}
            {cheapest && <span className="rounded-md bg-emerald-300 px-2 py-0.5">{c.cheapest}</span>}
          </span>
        )}
        <span className="flex w-full items-center gap-3">
          <span className="shrink-0 rounded-xl bg-slate-950/50 p-2">
            <ItemIcon id={ball.id} className={first ? 'h-16 w-16 sm:h-20 sm:w-20' : 'h-14 w-14'} />
          </span>
          <span className="min-w-0 flex-1">
            <span className={`block font-extrabold leading-tight text-white ${first ? 'text-xl' : 'text-base'}`}>{ball.name}</span>
            {lang === 'th' && ball.th && <span className="block text-sm text-slate-200">{ball.th}</span>}
            <span className={`block font-extrabold leading-tight tabular-nums text-white ${first ? 'text-4xl sm:text-5xl' : 'text-3xl'}`}>{formatShare(chance)}</span>
          </span>
        </span>
        <span className="mt-3 block text-base font-bold text-white">{once ? c.onlyFirst : c.bring(count)}</span>
        <span className="block text-sm text-slate-200">{Number.isFinite(cost) ? c.cost(formatMoney(cost)) : c.noShop}</span>
        {ball.needs && x > 1 && <span className="mt-1.5 block text-[13px] leading-snug text-slate-200">{c.needs[ball.needs]}</span>}
        <span className="mt-auto flex items-center gap-1.5 pt-2.5 text-[13px] font-bold text-amber-200">
          <PackageSearch aria-hidden className="h-4 w-4 shrink-0" />
          {t.items.open}
        </span>
      </button>
    </li>
  );
};
