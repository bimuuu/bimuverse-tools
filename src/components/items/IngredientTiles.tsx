import React, { useContext } from 'react';
import type { FoodItem, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import { OpenItemContext } from '../../utils/openItem';
import { ItemIcon } from './ItemIcon';

interface IngredientTilesProps {
  items: Record<string, Omit<FoodItem, 'cost'>>;
  parts: readonly (readonly [id: string, count: number])[];
  /** Marks what goes into the seasoning slots. */
  accent?: boolean;
  lang: Language;
  t: Translations;
}

/** Ingredients as pictures with how many. Pressing one shows where to get it. */
export const IngredientTiles: React.FC<IngredientTilesProps> = ({ items, parts, accent, lang, t }) => {
  const openItem = useContext(OpenItemContext);
  const nameOf = (id: string) => (id.startsWith('#') && lang === 'th' && items[id].th) || items[id].name;
  const made = parts.filter(([id]) => items[id].recipe);
  return (
    <>
      <ul className="grid grid-cols-3 gap-2 min-[400px]:grid-cols-4 sm:grid-cols-3 lg:grid-cols-5">
        {parts.map(([id, n]) => {
          const box = `flex h-full w-full flex-col items-center gap-1 rounded-xl border px-1 pb-2 pt-2.5 text-center ${accent ? 'border-pink-400/50 bg-pink-400/10' : 'border-slate-700/70 bg-slate-800/80'}`;
          const body = (
            <>
              <span className="relative">
                <ItemIcon id={id} className="h-10 w-10" />
                <span className="absolute -bottom-1 -right-3 rounded-md bg-slate-950 px-1 text-xs font-extrabold tabular-nums text-white">×{n}</span>
              </span>
              <span className="mt-0.5 w-full break-words text-xs font-semibold leading-tight text-white">{nameOf(id)}</span>
              {lang === 'th' && items[id].th && !id.startsWith('#') && <span className="w-full break-words text-[11px] leading-tight text-slate-300">{items[id].th}</span>}
            </>
          );
          return (
            <li key={id}>
              {/* Groups such as "any milk" have no page of their own. */}
              {id.startsWith('#') ? (
                <span className={box}>{body}</span>
              ) : (
                <button type="button" title={t.items.open} onClick={() => openItem(id)} className={`${box} transition-colors hover:border-amber-300 cursor-pointer`}>
                  {body}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {made.map(([id]) => (
        <p key={id} className="mt-2 text-xs leading-relaxed text-slate-300">
          <strong className="text-white">{nameOf(id)}</strong> = {items[id].recipe!.map(([part, n]) => `${n} × ${nameOf(part)}`).join(' + ')}
        </p>
      ))}
    </>
  );
};
