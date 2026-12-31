import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Language, LegendaryData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getStructureBiomes } from '../../utils/legendary';

import { ItemIcon } from '../items/ItemIcon';

interface ItemGuideProps {
  items: [item: string, count: number][];
  data: Pick<LegendaryData, 'items' | 'structures'>;
  /** Structures already explained above, so they are not repeated. */
  known: string[];
  /** For what matters most in a window. */
  big?: boolean;
  lang: Language;
  t: Translations;
}

/** Items with where they come from and what they are made of. One is open at a time; the parts of a recipe open in the same way. */
export const ItemGuide: React.FC<ItemGuideProps> = ({ items, data, known, big, lang, t }) => {
  const icon = big ? 'h-11 w-11' : 'h-8 w-8';
  const row = `flex items-center gap-2.5 rounded-xl px-3 py-1.5 ${big ? 'min-h-14' : 'min-h-10'}`;
  const [open, setOpen] = useState<string | null>(null);
  const l = t.legendary;
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map(([id, count]) => {
        const item = data.items[id];
        const names = (
          <span className="min-w-0 flex-1">
            <span className={`block leading-tight ${big ? 'text-base font-bold text-white' : 'text-sm font-semibold text-slate-100'}`}>
              {lang === 'th' && id.startsWith('#') ? item.th : item.en}
              {count > 1 && <span className="text-slate-400"> ×{count}</span>}
            </span>
            {lang === 'th' && item.th && !id.startsWith('#') && <span className="block text-xs text-slate-400">{item.th}</span>}
          </span>
        );
        if (!item.from && !item.recipe && !item.gacha) {
          return (
            <li key={id} className={`border border-slate-700/80 ${row}`}>
              <ItemIcon id={id} className={icon} />
              {names}
            </li>
          );
        }
        const isOpen = open === id;
        const places = [...new Set(item.from?.flatMap((f) => f.at ?? []))].filter((s) => !known.includes(s));
        const finders = [...new Set(places.flatMap((s) => data.structures[s].finder ?? []))].filter((f) => f !== id);
        return (
          <li key={id} className={`rounded-xl border ${isOpen ? 'border-fuchsia-400/40 bg-slate-950/50' : 'border-slate-700/80 bg-slate-950/50'}`}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : id)}
              className={`w-full text-left hover:bg-slate-800/50 cursor-pointer ${row}`}
            >
              <ItemIcon id={id} className={icon} />
              {names}
              <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
              <div className="flex flex-col gap-2 border-t border-slate-800/80 p-3 text-sm text-slate-300">
                {item.from && (
                  <ul className="flex flex-col gap-1.5">
                    {item.from.map((from) => (
                      <li key={from.en}>
                        {from[lang]}
                        {from.once && (
                          <span className="block text-xs text-amber-200">
                            {l.once}
                            {from.later && ` · ${l.later(from.later)}`}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {places.map((s) => (
                  <p key={s} className="text-xs text-slate-400">
                    {l.placeOf(data.structures[s].name, getStructureBiomes(data, s, lang, t))}
                  </p>
                ))}
                {finders.length > 0 && (
                  <div>
                    <p className="mb-1 text-xs font-semibold text-slate-400">{l.find}</p>
                    <ItemGuide items={finders.map((f) => [f, 1])} data={data} known={[...known, ...places]} lang={lang} t={t} />
                  </div>
                )}
                {item.recipe && (
                  <div>
                    <p className="mb-1 text-xs font-semibold text-slate-400">
                      {l.recipe}
                      {item.makes && ` · ${l.makes(item.makes)}`}
                    </p>
                    <ItemGuide items={item.recipe} data={data} known={[...known, ...places]} lang={lang} t={t} />
                  </div>
                )}
                {item.gacha && <p className="text-xs text-slate-400">{l.gacha}</p>}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
};
