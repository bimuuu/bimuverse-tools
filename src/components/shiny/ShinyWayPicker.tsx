import React from 'react';
import type { ShinyData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getDish, oneIn, type ShinyMethod, type ShinyMethodId } from '../../utils/shiny';
import { ACCENTS } from '../accents';
import { SHINY_LOOKS } from '../cardLooks';
import { ItemIcon } from '../items/ItemIcon';

interface ShinyWayPickerProps {
  data: ShinyData;
  /** Best first. */
  methods: ShinyMethod[];
  value: ShinyMethodId;
  onChange: (id: ShinyMethodId) => void;
  t: Translations;
}

/** Every way with its chance side by side. The one pressed is explained below. */
export const ShinyWayPicker: React.FC<ShinyWayPickerProps> = ({ data, methods, value, onChange, t }) => {
  const s = t.shiny;
  return (
    <section aria-labelledby="shiny-ways">
      <h2 id="shiny-ways" className="text-lg font-bold text-white">
        {s.ways}
      </h2>
      <p className="mt-0.5 text-sm text-slate-300">{s.waysHint}</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] sm:gap-3">
        {methods.map(({ id, chance }, i) => {
          const { icon: Icon, tile } = SHINY_LOOKS[id];
          const dish = getDish(data, id);
          const active = id === value;
          return (
            <li key={id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onChange(id)}
                className={`flex h-full min-h-16 w-full items-center gap-3 rounded-xl border-2 px-2.5 py-2 text-left cursor-pointer ${active ? ACCENTS.yellow.soft : 'border-slate-700 bg-slate-800/60 hover:border-slate-400'}`}
              >
                {dish ? (
                  <ItemIcon id={dish} className="h-11 w-11" />
                ) : (
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-950 ${tile}`}>
                    <Icon aria-hidden className="h-6 w-6" />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold leading-tight text-white">{s.methods[id].name}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-lg font-extrabold leading-tight tabular-nums text-yellow-200">{chance === 1 ? s.certain : s.oneIn(oneIn(chance))}</span>
                    {i === 0 && <span className="rounded-md bg-yellow-300 px-1.5 py-0.5 text-xs font-bold leading-tight text-slate-950">{s.best}</span>}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
