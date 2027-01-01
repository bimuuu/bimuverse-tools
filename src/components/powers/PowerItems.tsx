import React, { useContext } from 'react';
import type { Translations } from '../../i18n/translations';
import { OpenItemContext } from '../../utils/openItem';
import type { PowerItem } from '../../utils/powers';
import { ItemIcon } from '../items/ItemIcon';

/** Items as big buttons that open where to get them. */
export const PowerItems: React.FC<{ items: PowerItem[]; t: Translations }> = ({ items, t }) => {
  const openItem = useContext(OpenItemContext);
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map(({ id, name }) => (
        <li key={id} className="max-w-full">
          <button
            type="button"
            title={t.items.open}
            onClick={() => openItem(id)}
            className="inline-flex min-h-12 max-w-full items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1 text-left text-sm font-bold leading-tight text-white hover:border-amber-300 cursor-pointer"
          >
            <ItemIcon id={id} className="h-9 w-9" />
            <span className="min-w-0 break-words">{name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
};
