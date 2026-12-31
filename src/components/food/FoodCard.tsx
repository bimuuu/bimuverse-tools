import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FoodItem, Language, SpawnFoodData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatShare, formatTimes, oneIn, type Dish, type FoodOption } from '../../utils/spawnFood';
import { FOOD_LOOKS } from '../cardLooks';
import { IngredientTiles } from '../items/IngredientTiles';
import { ItemIcon } from '../items/ItemIcon';
import { Panel } from '../Panel';

interface FoodCardProps {
  data: SpawnFoodData;
  option: FoodOption;
  /** Chance without food. */
  base: number;
  /** Why this card stands out. */
  badges: string[];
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

interface DishPartsProps {
  data: SpawnFoodData;
  dish: Dish;
  /** Says which dish it is, where there are several. */
  named?: boolean;
  lang: Language;
  t: Translations;
}

const DishRecipe: React.FC<DishPartsProps> = ({ data, dish, named, lang, t }) => {
  const item = data.items[dish.item];
  return (
    <div>
      <p className="mb-2 text-xs text-slate-300">
        {named && <strong className="text-sm text-white">{item.name} · </strong>}
        {item.mixer ? t.food.inMixer : t.food.inPot}
        {item.makes && ` · ${t.food.makes(item.makes)}`}
      </p>
      {item.recipe && <IngredientTiles items={data.items} parts={item.recipe} lang={lang} t={t} />}
    </div>
  );
};

const DishSeasonings: React.FC<DishPartsProps> = ({ data, dish, lang, t }) =>
  dish.seasonings.length > 0 && (
    <div>
      <p className="mb-2 text-xs font-bold text-pink-200">{t.food.seasoningSlots}</p>
      <IngredientTiles items={data.items} parts={dish.seasonings} accent lang={lang} t={t} />
    </div>
  );

const DishParts: React.FC<DishPartsProps> = (props) => (
  <div className="flex flex-col gap-3">
    <DishRecipe {...props} />
    <DishSeasonings {...props} />
  </div>
);

const seasoningLine = (data: SpawnFoodData, dish: Dish) => dish.seasonings.map(([id, n]) => `${data.items[id].name}${n > 1 ? ` ×${n}` : ''}`).join(', ');

const Notes: React.FC<Pick<FoodCardProps, 'data' | 'option' | 't'>> = ({ data, option, t }) => {
  const f = t.food;
  const attracted = 1 - (1 - option.chance) ** data.rules.snackSpawns;
  return (
    <div className="space-y-0.5 text-xs leading-relaxed text-slate-300">
      <p>{f.oneIn(oneIn(option.chance))}</p>
      {option.way === 'snack' && <p>{f.snackTotal(data.rules.snackSpawns, formatShare(attracted))}</p>}
      {option.plain !== undefined && <p>{f.plain(formatShare(option.plain))}</p>}
    </div>
  );
};

/**
 * A recommended food in the colour of how it is used, with everything to gather in pictures.
 * Side by side, its four rows (name, chance, recipe, seasoning) line up with those of its neighbour.
 */
export const FoodCard: React.FC<FoodCardProps> = ({ data, option, base, badges, lang, t }) => {
  const f = t.food;
  const { icon: Icon, frame, band, mark } = FOOD_LOOKS[option.way];
  const [dish] = option.dishes;
  const single = option.dishes.length === 1;
  const heading = <h3 className="mb-2 border-t border-slate-800 pt-3 text-sm font-bold text-white">{f.ingredients(Math.max(1, Math.round(option.cost)))}</h3>;
  return (
    <article className={`flex min-w-0 flex-col gap-0 overflow-hidden md:row-span-4 md:grid md:grid-rows-subgrid rounded-2xl border-2 bg-slate-900 shadow-lg ${frame.split(' ')[0]}`}>
      <div className={`relative flex flex-col overflow-hidden bg-gradient-to-r px-3.5 py-3 ${band}`}>
        <Icon aria-hidden className={`absolute -bottom-6 -right-4 h-28 w-28 opacity-15 ${mark}`} />
        <div className="relative flex flex-wrap items-center gap-1.5 text-xs font-bold">
          {badges.map((badge) => (
            <span key={badge} className="rounded-md bg-amber-300 px-2 py-0.5 text-slate-950">
              {badge}
            </span>
          ))}
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-950/70 px-2 py-0.5 text-white">
            <Icon className="h-3.5 w-3.5" />
            {f.ways[option.way]}
          </span>
        </div>
        <div className="relative mt-2.5 flex flex-1 items-center gap-3">
          <ul className="min-w-0 flex-1 space-y-2">
            {option.dishes.map((dish) => (
              <li key={dish.item} className="flex items-center gap-3">
                <span className="shrink-0 rounded-xl bg-slate-950/50 p-1.5 sm:p-2">
                  <ItemIcon id={dish.item} className={option.dishes.length > 1 ? 'h-9 w-9' : 'h-10 w-10 sm:h-14 sm:w-14'} />
                </span>
                <span className="min-w-0">
                  <span className="block text-base font-extrabold leading-tight text-white sm:text-lg">{data.items[dish.item].name}</span>
                  {dish.seasonings.length > 0 && <span className="mt-0.5 block text-xs font-medium leading-snug text-slate-100">+ {seasoningLine(data, dish)}</span>}
                </span>
              </li>
            ))}
          </ul>
          <p className="shrink-0 rounded-xl bg-slate-950/70 px-2.5 py-2 text-center sm:px-3">
            <span className="block text-xl sm:text-2xl font-extrabold leading-none tabular-nums text-white">{formatShare(option.chance)}</span>
            <span className="mt-1 block text-sm font-bold text-emerald-300">{f.times(formatTimes(option.chance / base))}</span>
          </p>
        </div>
      </div>
      <div className="p-3.5">
        <Notes data={data} option={option} t={t} />
      </div>
      {single ? (
        <>
          <div className="px-3.5 pb-3.5">
            {heading}
            <DishRecipe data={data} dish={dish} lang={lang} t={t} />
          </div>
          <div className="px-3.5 pb-3.5 empty:hidden">
            <DishSeasonings data={data} dish={dish} lang={lang} t={t} />
          </div>
        </>
      ) : (
        <div className="px-3.5 pb-3.5 md:row-span-2">
          {heading}
          <div className="flex flex-col gap-4">
            {option.dishes.map((d) => (
              <DishParts key={d.item} data={data} dish={d} named lang={lang} t={t} />
            ))}
          </div>
        </div>
      )}
    </article>
  );
};

/** Another food in one row; pressing it unfolds what to gather. */
export const FoodRow: React.FC<Omit<FoodCardProps, 'badges'>> = ({ data, option, base, lang, t }) => {
  const [open, setOpen] = useState(false);
  const f = t.food;
  const { icon: Icon, tile } = FOOD_LOOKS[option.way];
  return (
    <Panel as="li" padding="" border={`border ${open ? 'border-pink-400/50' : 'border-slate-700/80'}`} className="min-w-0 overflow-hidden">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-18 w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-slate-800/60 cursor-pointer">
        <span className="flex shrink-0 gap-1">
          {option.dishes.map((dish) => (
            <ItemIcon key={dish.item} id={dish.item} className={option.dishes.length > 1 ? 'h-8 w-8' : 'h-11 w-11'} />
          ))}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold leading-tight text-white">{option.dishes.map((d) => data.items[d.item].name).join(' + ')}</span>
          <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-300">
            <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-bold text-slate-950 ${tile}`}>
              <Icon className="h-3 w-3" />
              {f.ways[option.way]}
            </span>
            {option.rare && <span className="rounded-md border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 font-semibold text-amber-200">{f.rare}</span>}
            {f.ingredients(Math.max(1, Math.round(option.cost)))}
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-lg font-extrabold leading-none tabular-nums text-white">{formatShare(option.chance)}</span>
          <span className="mt-1 block text-xs font-bold text-emerald-300">{f.times(formatTimes(option.chance / base))}</span>
        </span>
        <ChevronDown aria-hidden className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="flex flex-col gap-4 border-t border-slate-800 p-3.5">
          <Notes data={data} option={option} t={t} />
          {option.dishes.map((dish) => (
            <DishParts key={dish.item} data={data} dish={dish} named={option.dishes.length > 1} lang={lang} t={t} />
          ))}
        </div>
      )}
    </Panel>
  );
};
