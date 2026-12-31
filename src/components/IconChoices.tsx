import React from 'react';
import { Flame, Mountain, Orbit, Pickaxe, Snowflake, Sun, TreePine, Waves, Wheat, type LucideIcon } from 'lucide-react';
import type { PlaceArea } from '../types';

export const AREA_ICONS: Record<PlaceArea, [LucideIcon, string]> = {
  plains: [Wheat, 'text-lime-300'],
  forest: [TreePine, 'text-green-400'],
  desert: [Sun, 'text-amber-300'],
  snow: [Snowflake, 'text-sky-200'],
  mountain: [Mountain, 'text-stone-300'],
  ocean: [Waves, 'text-blue-400'],
  cave: [Pickaxe, 'text-orange-300'],
  nether: [Flame, 'text-red-400'],
  end: [Orbit, 'text-violet-300'],
};

interface IconChoicesProps<T extends string> {
  ids: readonly T[];
  icons: Record<T, [LucideIcon, string]>;
  labels: Record<T, string>;
  value: T | '';
  onChange: (id: T | '') => void;
  title: string;
}

/** Buttons with an icon over the label. The chosen one clears itself when pressed again. */
export function IconChoices<T extends string>({ ids, icons, labels, value, onChange, title }: IconChoicesProps<T>) {
  return (
    <>
      <h2 className="mb-2 mt-4 text-sm font-bold text-white">{title}</h2>
      <div role="group" aria-label={title} className="grid grid-cols-3 gap-2 lg:grid-cols-9">
        {ids.map((id) => {
          const [Icon, color] = icons[id];
          const active = value === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(active ? '' : id)}
              className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 py-1.5 text-center text-xs font-semibold leading-tight cursor-pointer sm:text-[13px] ${
                active ? 'border-teal-300 bg-teal-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-teal-300/70'
              }`}
            >
              <Icon className={`h-5 w-5 shrink-0 ${active ? '' : color}`} />
              <span className="min-w-0">{labels[id]}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
