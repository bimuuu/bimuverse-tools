import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FoodItem, Language, SpawnFoodData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatShare, formatTimes, oneIn, type Dish, type FoodOption } from '../../utils/spawnFood';

import { ItemIcon } from '../items/ItemIcon';
import { Panel } from '../Panel';

interface FoodCardProps {
  data: SpawnFoodData;
  option: FoodOption;
  /** Chance without food. */
  base: number;
  /** Why this card stands out. */
  badges?: string[];
  /** Ingredients shown from the start. */
  open?: boolean;
  lang: Language;
  t: Translations;
}

/** "3 × Golden Carrot", with the Thai name behind it when there is one. */
export const ItemLine: React.FC<{ data: { items: Record<string, Omit<FoodItem, 'cost'>> }; id: string; count: number; lang: Language; nested?: boolean }> = ({ data, id, count, lang, nested }) => {
  const item = data.items[id];
  const group = id.startsWith('#');
  const main = group && lang === 'th' && item.th ? item.th : item.name;
  return (
    <li>
      <span className="flex items-center gap-1.5 py-0.5">
        <ItemIcon id={id} className="h-6 w-6" />
        <span>
          <span className="font-semibold text-slate-200">{count} × </span>
          <span className="text-slate-200">{main}</span>
          {lang === 'th' && item.th && !group && <span className="text-slate-400"> {item.th}</span>}
        </span>
      </span>
      {!nested && item.recipe && (
        <ul className="ml-4 border-l border-slate-700 pl-2.5 text-slate-400">
          {item.recipe.map(([part, n]) => (
            <ItemLine key={part} data={data} id={part} count={n} lang={lang} nested />
          ))}
        </ul>
      )}
    </li>
  );
};

const DishParts: React.FC<{ data: SpawnFoodData; dish: Dish; lang: Language; t: Translations }> = ({ data, dish, lang, t }) => {
  const item = data.items[dish.item];
  return (
    <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-3 text-xs leading-relaxed">
      <p className="font-bold text-white">{item.name}</p>
      <p className="mt-0.5 text-slate-400">{item.mixer ? t.food.inMixer : t.food.inPot}</p>
      <ul className="mt-1.5">
        {item.recipe?.map(([id, n]) => <ItemLine key={id} data={data} id={id} count={n} lang={lang} />)}
      </ul>
      {dish.seasonings.length > 0 && (
        <>
          <p className="mt-2 font-semibold text-pink-200">{t.food.seasoningSlots}</p>
          <ul>
            {dish.seasonings.map(([id, n]) => (
              <ItemLine key={id} data={data} id={id} count={n} lang={lang} />
            ))}
          </ul>
        </>
      )}
      {item.makes && <p className="mt-1.5 text-slate-400">{t.food.makes(item.makes)}</p>}
    </div>
  );
};

export const FoodCard: React.FC<FoodCardProps> = ({ data, option, base, badges, open = false, lang, t }) => {
  const [expanded, setExpanded] = useState(open);
  const f = t.food;
  const attracted = 1 - (1 - option.chance) ** data.rules.snackSpawns;
  return (
    <Panel as="article" border={badges ? 'border border-pink-400/50' : undefined} className="flex flex-col gap-3">
      <div className="flex min-h-6 flex-wrap items-center gap-1.5 text-xs font-semibold">
        {badges?.map((badge) => (
          <span key={badge} className="rounded-lg bg-pink-400 px-2 py-0.5 text-slate-950">
            {badge}
          </span>
        ))}
        <span className="rounded-lg border border-slate-700 bg-slate-800/70 px-2 py-0.5 text-slate-300">{f.ways[option.way]}</span>
        {option.rare && !badges && <span className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-amber-200">{f.rare}</span>}
      </div>

      <div className="flex items-start justify-between gap-3">
        <ul className="min-w-0 flex-1 space-y-1.5">
          {option.dishes.map((dish) => (
            <li key={dish.item} className="flex items-start gap-2.5">
              <ItemIcon id={dish.item} />
              <div className="min-w-0">
                <p className="text-base font-bold leading-snug text-white">{data.items[dish.item].name}</p>
                {dish.seasonings.length > 0 && (
                  <p className="text-xs leading-relaxed text-slate-300">
                    + {dish.seasonings.map(([id, n]) => `${data.items[id].name}${n > 1 ? ` ×${n}` : ''}`).join(', ')}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="shrink-0 text-right">
          <p className="text-2xl font-extrabold leading-none text-pink-300">{formatShare(option.chance)}</p>
          <p className="mt-1 text-xs font-semibold text-emerald-300">{f.times(formatTimes(option.chance / base))}</p>
        </div>
      </div>

      <div className="mt-auto space-y-0.5 text-xs text-slate-400">
        <p>{f.oneIn(oneIn(option.chance))}</p>
        {option.way === 'snack' && <p>{f.snackTotal(data.rules.snackSpawns, formatShare(attracted))}</p>}
        {option.plain !== undefined && <p>{f.plain(formatShare(option.plain))}</p>}
      </div>

      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="flex min-h-9 items-center justify-between rounded-xl border border-slate-700/80 bg-slate-800/50 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
      >
        {f.ingredients(Math.max(1, Math.round(option.cost)))}
        <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>
      {expanded && option.dishes.map((dish) => <DishParts key={dish.item} data={data} dish={dish} lang={lang} t={t} />)}
    </Panel>
  );
};
