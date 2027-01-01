import React from 'react';
import type { FishingSelection } from '../../types';
import type { Translations } from '../../i18n/translations';
import { LEVELS } from '../../utils/fishing';
import { Choice } from '../Choices';
import { Panel } from '../Panel';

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
    <Panel as="section" aria-labelledby="fishing-rod">
      <h2 id="fishing-rod" className="text-base font-bold text-white">
        {x.myRod}
      </h2>
      <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {(['lure', 'luck'] as const).map((kind) => {
          const level = selection[kind] ?? 0;
          return (
            <div key={kind}>
              <p id={`fishing-${kind}`} className="text-[13px] text-slate-200">
                <strong className="text-sm text-sky-200">{x.enchants[kind]}</strong> · {x.enchantHints[kind]}
              </p>
              <div role="group" aria-labelledby={`fishing-${kind}`} className="mt-1.5 grid grid-cols-4 gap-1.5">
                {LEVELS.map((n) => {
                  const active = level === n;
                  const top = kind === 'lure' && best === n;
                  return (
                    <Choice key={n} active={active} accent="sky" onClick={() => onChange({ ...selection, [kind]: n || undefined })} className="flex flex-col items-center justify-center px-1 py-1.5">
                      <span className="text-base">{n || x.none}</span>
                      {hints[kind]?.[n] && <span className={`text-xs font-semibold ${active ? '' : 'text-slate-200'}`}>{hints[kind][n]}</span>}
                      {top && <span className={`mt-0.5 rounded px-1 text-xs ${active ? 'bg-slate-950 text-emerald-300' : 'bg-emerald-300 text-slate-950'}`}>{x.fastest}</span>}
                    </Choice>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
};
