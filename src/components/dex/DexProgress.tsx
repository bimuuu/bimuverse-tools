import React from 'react';
import type { Translations } from '../../i18n/translations';
import { GEN_REGIONS } from '../../utils/caught';
import type { Generation } from '../../utils/filterCounts';
import { Panel } from '../Panel';

interface DexProgressProps {
  /** Caught and all, of every generation in order. */
  gens: { got: number; all: number }[];
  /** A shiny collection shows what is there, not how much of all: hardly anyone completes it. */
  shiny: boolean;
  value: Generation | '';
  /** An empty value shows every region. */
  onChange: (value: Generation | '') => void;
  t: Translations;
}

const Bar: React.FC<{ share: number; className: string }> = ({ share, className }) => (
  <span aria-hidden className={`block overflow-hidden rounded-full bg-slate-950 ${className}`}>
    <span className="block h-full rounded-full bg-emerald-400" style={{ width: `${share * 100}%` }} />
  </span>
);

/** How far the player is, in all and per region. A region is also the filter for its Pokémon. */
export const DexProgress: React.FC<DexProgressProps> = ({ gens, shiny, value, onChange, t }) => {
  const got = gens.reduce((sum, g) => sum + g.got, 0);
  const all = gens.reduce((sum, g) => sum + g.all, 0);
  return (
    <Panel raised>
      <p role="status" className="flex flex-wrap items-baseline gap-x-2 text-base font-bold text-slate-200">
        <span className="text-4xl font-extrabold tabular-nums text-white">{got.toLocaleString('en-US')}</span>
        {shiny ? t.dex.shinies : t.dex.ofAll(all)}
        {!shiny && <span className="ml-auto text-xl font-extrabold tabular-nums text-emerald-300">{got && got < all ? Math.min(99, Math.max(1, Math.round((got / all) * 100))) : got ? 100 : 0}%</span>}
      </p>
      {!shiny && <Bar share={got / all} className="mt-2 h-3" />}
      <div role="group" aria-label={t.dex.regions} className="mt-4 grid grid-cols-3 gap-1.5 lg:grid-cols-9">
        {gens.map((g, i) => {
          const id = String(i + 1) as Generation;
          const on = value === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? '' : id)}
              className={`min-h-15 min-w-0 rounded-xl border-2 px-2 py-1.5 text-left cursor-pointer ${on ? 'border-rose-300 bg-rose-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-slate-400'}`}
            >
              <span className="block text-sm font-bold leading-tight">{GEN_REGIONS[i]}</span>
              <span className={`block text-xs font-semibold tabular-nums ${on ? '' : 'text-slate-300'}`}>
                {shiny ? g.got : `${g.got}/${g.all}`}
              </span>
              {!shiny && <Bar share={g.got / g.all} className="mt-1 h-1.5" />}
            </button>
          );
        })}
      </div>
    </Panel>
  );
};
