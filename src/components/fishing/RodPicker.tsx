import React from 'react';
import type { FishingSelection } from '../../types';
import type { Translations } from '../../i18n/translations';
import { LEVELS } from '../../utils/fishing';

interface RodPickerProps {
  selection: FishingSelection;
  onChange: (selection: FishingSelection) => void;
  /** What each level of Lure and of Luck of the Sea comes to. */
  hints: { lure: string[]; luck?: string[] };
  /** Level of Lure that catches soonest. */
  best?: number;
  t: Translations;
}

/** The enchantments of the player's rod. */
export const RodPicker: React.FC<RodPickerProps> = ({ selection, onChange, hints, best, t }) => {
  const x = t.fishing;
  return (
    <section aria-labelledby="fishing-rod" className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
      <h2 id="fishing-rod" className="text-base font-bold text-white">
        {x.myRod}
      </h2>
      <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {(['lure', 'luck'] as const).map((kind) => {
          const level = selection[kind] ?? 0;
          return (
            <div key={kind}>
              <p id={`fishing-${kind}`} className="text-xs text-slate-300">
                <strong className="text-sm text-sky-200">{x.enchants[kind]}</strong> · {x.enchantHints[kind]}
              </p>
              <div role="group" aria-labelledby={`fishing-${kind}`} className="mt-1.5 grid grid-cols-4 gap-1.5">
                {LEVELS.map((n) => {
                  const active = level === n;
                  const top = kind === 'lure' && best === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChange({ ...selection, [kind]: n || undefined })}
                      className={`flex min-h-12 flex-col items-center justify-center rounded-xl border-2 px-1 py-1 leading-tight transition-colors cursor-pointer ${
                        active ? 'border-sky-400 bg-sky-400 text-slate-950' : top ? 'border-emerald-400/70 bg-slate-950/60 text-white hover:border-sky-400' : 'border-slate-700 bg-slate-950/60 text-white hover:border-sky-400'
                      }`}
                    >
                      <span className="text-sm font-bold">{n || x.none}</span>
                      {hints[kind]?.[n] && <span className={`text-[11px] ${active ? 'text-slate-900' : 'text-slate-300'}`}>{hints[kind][n]}</span>}
                      {top && <span className={`text-[11px] font-bold ${active ? 'text-slate-950' : 'text-emerald-300'}`}>{x.fastest}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
