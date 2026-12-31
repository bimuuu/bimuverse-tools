import React from 'react';
import { Check } from 'lucide-react';
import type { FossilsData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getStarts } from '../../utils/fossils';
import { ItemIcon } from '../items/ItemIcon';

interface FossilPickerProps {
  data: FossilsData;
  owned: string[];
  onChange: (owned: string[]) => void;
  t: Translations;
}

/** Every fossil by its picture, to mark the ones you have. */
export const FossilPicker: React.FC<FossilPickerProps> = ({ data, owned, onChange, t }) => (
  <div role="group" aria-label={t.fossilsPage.pickTitle} className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 sm:gap-2 lg:grid-cols-9">
    {getStarts(data).map((id) => {
      const on = owned.includes(id);
      return (
        <button
          key={id}
          type="button"
          aria-pressed={on}
          onClick={() => onChange(on ? owned.filter((o) => o !== id) : [...owned, id])}
          className={`relative flex min-w-0 flex-col items-center gap-1 rounded-xl border-2 px-0.5 py-2 text-center cursor-pointer ${
            on ? 'border-orange-200 bg-orange-200 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-orange-200/70'
          }`}
        >
          {on && <Check aria-hidden strokeWidth={3} className="absolute right-1 top-1 h-4 w-4" />}
          <ItemIcon id={id} className="h-10 w-10" />
          <span className="flex w-full flex-1 items-center justify-center text-[11px] font-bold leading-tight sm:text-xs">{data.items[id].name}</span>
        </button>
      );
    })}
  </div>
);
