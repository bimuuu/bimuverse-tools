import React from 'react';
import type { GuidedItem, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import { ItemIcon } from '../items/ItemIcon';
import { OpenItemButton } from '../items/OpenItemButton';
import { ItemLine } from '../food/FoodCard';

interface BreedingItemProps {
  data: { items: Record<string, GuidedItem> };
  id: string;
  /** What it is for. */
  text?: string;
  /** Shows where to get it from the start. */
  open?: boolean;
  nameOf: (dexId: number) => string;
  lang: Language;
  t: Translations;
}

/** An item with where to get it, folded until asked for. */
export const BreedingItem: React.FC<BreedingItemProps> = ({ data, id, text, open, nameOf, lang, t }) => {
  const b = t.breeding;
  const item = data.items[id];
  const places = item.found?.map((place) => b.places[place]) ?? [];
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2.5">
      <div className="flex items-center gap-2.5 text-sm font-semibold text-amber-200">
        <ItemIcon id={id} />
        <p className="min-w-0">
          {item.name}
          {lang === 'th' && item.th && <span className="font-normal text-slate-400"> {item.th}</span>}
        </p>
      </div>
      {text && <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{text}</p>}
      <details open={open} className="mt-1 text-xs text-slate-400">
        <summary className="min-h-10 py-2.5 sm:min-h-7 cursor-pointer sm:py-1 font-semibold text-slate-300 hover:text-white">{b.whereToGet}</summary>
        <div className="space-y-1.5 pb-1 leading-relaxed">
          {item.shop && <p>{b.buy(item.shop.price, (lang === 'th' && item.shop.th) || item.shop.en)}</p>}
          {item.recipe && (
            <div>
              <p>{item.pot ? b.cook : item.makes ? b.craftMakes(item.makes) : b.craft}</p>
              <ul className="mt-0.5 pl-3">
                {item.recipe.map(([part, n]) => (
                  <ItemLine key={part} data={data} id={part} count={n} lang={lang} />
                ))}
              </ul>
            </div>
          )}
          {item.drops && <p>{b.dropsFrom(item.drops.map((dex) => nameOf(dex)).join(', '))}</p>}
          {places.length > 0 && <p>{b.alsoIn(places.join(', '))}</p>}
          <OpenItemButton id={id} t={t} />
        </div>
      </details>
    </div>
  );
};
