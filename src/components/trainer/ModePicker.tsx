import React, { useState } from 'react';
import { ChevronDown, Dumbbell, Flame, Skull, Swords, type LucideIcon } from 'lucide-react';
import type { TrainerMode } from '../../types';
import type { Translations } from '../../i18n/translations';
import { MODES } from '../../utils/journey';
import type { Accent } from '../accents';
import { Choice } from '../Choices';

const MODE_LOOKS: Record<TrainerMode, [LucideIcon, string]> = {
  default: [Swords, 'text-emerald-300'],
  'tough-gyms': [Dumbbell, 'text-amber-300'],
  'hell-mode': [Flame, 'text-red-400'],
  'tough-triples': [Dumbbell, 'text-amber-300'],
  'hell-mode-triples': [Skull, 'text-red-400'],
};

export const getModeLabels = (t: Translations): Record<TrainerMode, string> => ({
  default: t.modeDefault,
  'tough-gyms': t.modeToughGyms,
  'hell-mode': t.modeHellMode,
  'tough-triples': t.modeToughTriples,
  'hell-mode-triples': t.modeHellModeTriples,
});

interface ModePickerProps {
  value: TrainerMode;
  onChange: (mode: TrainerMode) => void;
  accent: Accent;
  /** Folded on every screen, for a narrow column. Otherwise only on phones. */
  folded?: boolean;
  t: Translations;
}

/** The difficulty as buttons. Where space is short, one line tells the chosen one and opens the others. */
export const ModePicker: React.FC<ModePickerProps> = ({ value, onChange, accent, folded, t }) => {
  const [open, setOpen] = useState(false);
  const labels = getModeLabels(t);
  const [Icon, color] = MODE_LOOKS[value];
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`flex min-h-11 w-full items-center gap-2 rounded-xl border-2 border-slate-700 bg-slate-800/80 px-3 text-left text-sm text-slate-300 hover:border-slate-400 hover:text-white cursor-pointer ${folded ? '' : 'md:hidden'}`}
      >
        <Icon aria-hidden className={`h-4.5 w-4.5 shrink-0 ${color}`} />
        <span className="min-w-0 flex-1">
          {t.modeLabel}: <span className="font-bold text-white">{labels[value]}</span>
        </span>
        <ChevronDown aria-hidden className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {!folded && (
        <p aria-hidden className="mb-1.5 text-sm font-bold text-white max-md:hidden">
          {t.modeLabel}
        </p>
      )}
      <div
        role="group"
        aria-label={t.modeLabel}
        className={`grid-cols-2 gap-1.5 ${open ? 'mt-1.5 grid' : 'hidden'} ${folded ? 'sm:grid-cols-3' : 'md:mt-0 md:grid md:grid-cols-5'}`}
      >
        {MODES.map((id) => {
          const [ModeIcon, look] = MODE_LOOKS[id];
          const on = value === id;
          return (
            <Choice
              key={id}
              active={on}
              accent={accent}
              onClick={() => {
                onChange(id);
                setOpen(false);
              }}
              // Left alone on its line, so that the others stand in pairs.
              className={`flex items-center gap-2 px-2.5 py-1.5 text-left ${id === 'default' ? (folded ? 'max-sm:col-span-2' : 'max-md:col-span-2') : ''}`}
            >
              <ModeIcon aria-hidden className={`h-4.5 w-4.5 shrink-0 ${on ? '' : look}`} />
              <span className="min-w-0">{labels[id]}</span>
            </Choice>
          );
        })}
      </div>
    </div>
  );
};
