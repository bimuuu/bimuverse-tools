import React, { useContext } from 'react';
import { ChevronRight } from 'lucide-react';
import type { AlphaReward, AlphasData } from '../../types';
import { OpenItemContext } from '../../utils/openItem';
import { ItemIcon } from '../items/ItemIcon';

/** What one roll can give, each with its chance. */
export const RewardList: React.FC<{ rewards: AlphaReward[]; data: AlphasData; className?: string }> = ({ rewards, data, className = 'sm:grid-cols-2' }) => {
  const openItem = useContext(OpenItemContext);
  return (
    <ul className={`grid gap-2 ${className}`}>
      {rewards.map(([id, chance, min, max]) => (
        <li key={id} className="grid">
          <button type="button" onClick={() => openItem(id)} className="flex min-h-14 min-w-0 items-center gap-2.5 rounded-xl bg-slate-800/80 px-3 py-2 text-left hover:bg-slate-700 cursor-pointer">
            <ItemIcon id={id} className="h-9 w-9" />
            <span className="min-w-0 flex-1 text-sm font-bold leading-tight text-white">
              {data.items[id].name}
              {max > 1 && <span className="block text-xs font-semibold text-slate-300">×{min === max ? max : `${min}–${max}`}</span>}
            </span>
            <span className="text-lg font-extrabold tabular-nums text-amber-200">{Math.round(chance * 100)}%</span>
            <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-slate-400" />
          </button>
        </li>
      ))}
    </ul>
  );
};
