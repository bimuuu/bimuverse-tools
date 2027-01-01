import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { ItemRecipe } from '../../types';
import { fitsInventory, getSlots } from '../../utils/itemFinder';
import { ItemIcon } from './ItemIcon';
import { partName, type WayTexts } from './WayDetails';

/** One for each kind of part. Most of Minecraft's items have no picture here, so the numbers tell them apart. */
const MARKS = ['bg-amber-300', 'bg-sky-300', 'bg-rose-300', 'bg-emerald-300', 'bg-violet-300', 'bg-orange-400', 'bg-cyan-200', 'bg-lime-300', 'bg-pink-300'];

const Mark: React.FC<{ index: number; className?: string }> = ({ index, className = '' }) => (
  <span className={`flex h-5 min-w-5 items-center justify-center rounded px-1 text-xs font-extrabold leading-none text-slate-950 ${MARKS[index]} ${className}`}>{index + 1}</span>
);

/** A recipe laid out as on the crafting table, with the names of its parts beside it. */
export const CraftTable: React.FC<{ recipe: ItemRecipe; item: string; texts: WayTexts; onOpenItem: (id: string) => void }> = ({ recipe, item, texts, onOpenItem }) => {
  const i = texts.t.items;
  const { parts, makes } = recipe;
  const numbered = parts.length > 1;
  return (
    <div className="rounded-xl bg-slate-950/50 p-3">
      <p className="text-sm font-semibold text-slate-200">{fitsInventory(recipe) ? i.craftAnywhere : i.stationTable}</p>
      {recipe.free && parts.reduce((n, [, count]) => n + count, 0) > 1 && <p className="mt-0.5 text-sm text-emerald-200">{i.craftFree}</p>}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex items-center gap-2">
          <div className="grid shrink-0 grid-cols-3 gap-1 rounded-lg bg-slate-700 p-1.5">
            {getSlots(recipe).map((part, slot) => {
              if (part === undefined) return <span key={slot} className="h-10 w-10 rounded bg-slate-900/80 min-[344px]:h-12 min-[344px]:w-12" />;
              const id = parts[part][0];
              const body = (
                <>
                  <ItemIcon id={id} className="h-8 w-8 min-[344px]:h-9 min-[344px]:w-9" />
                  {numbered && <Mark index={part} className="absolute -bottom-0.5 -right-0.5" />}
                </>
              );
              const box = 'relative flex h-10 w-10 items-center min-[344px]:h-12 min-[344px]:w-12 justify-center rounded bg-slate-900';
              return texts.data.items[id].groups ? (
                <button key={slot} type="button" title={partName(texts, id)} aria-label={partName(texts, id)} onClick={() => onOpenItem(id)} className={`${box} cursor-pointer hover:bg-slate-600`}>
                  {body}
                </button>
              ) : (
                <span key={slot} title={partName(texts, id)} className={box}>
                  {body}
                </span>
              );
            })}
          </div>
          <ArrowRight aria-hidden className="h-5 w-5 shrink-0 text-slate-400" />
          <span className="flex shrink-0 flex-col items-center gap-1">
            <ItemIcon id={item} className="h-10 w-10 min-[344px]:h-12 min-[344px]:w-12" />
            {makes && <span className="rounded-md bg-white px-1.5 text-sm font-extrabold tabular-nums text-slate-950">×{makes}</span>}
          </span>
        </div>
        <ul className="flex min-w-0 flex-1 basis-44 flex-col gap-1.5">
          {parts.map(([id, n], index) => {
            const body = (
              <>
                {numbered && <Mark index={index} className="shrink-0" />}
                <ItemIcon id={id} className="h-6 w-6" />
                <span className="min-w-0 break-words leading-tight">
                  {n} × {partName(texts, id)}
                </span>
              </>
            );
            const box = 'flex min-h-10 w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-sm font-semibold';
            return (
              <li key={id}>
                {texts.data.items[id].groups ? (
                  <button type="button" onClick={() => onOpenItem(id)} className={`${box} bg-slate-800 text-amber-100 hover:bg-slate-700 cursor-pointer`}>
                    {body}
                  </button>
                ) : (
                  <span className={`${box} text-slate-200`}>{body}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
