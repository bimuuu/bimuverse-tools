import React from 'react';
import { Check } from 'lucide-react';
import { ACCENTS, type Accent } from './accents';

interface ToggleCardProps {
  on: boolean;
  /** Picture or coloured icon. */
  picture: React.ReactNode;
  label: string;
  note: string;
  accent: Accent;
  disabled?: boolean;
  onToggle: () => void;
  /** More choices, shown while it is on. */
  children?: React.ReactNode;
}

/** Something to switch on or off, big enough to say what it does. */
export const ToggleCard: React.FC<ToggleCardProps> = ({ on, picture, label, note, accent, disabled, onToggle, children }) => (
  <div className={`rounded-xl border-2 ${on ? ACCENTS[accent].soft : 'border-slate-700 bg-slate-800/60'} ${disabled ? 'opacity-50' : ''}`}>
    <button type="button" aria-pressed={on} disabled={disabled} onClick={onToggle} className="flex min-h-14 w-full items-center gap-3 px-2.5 py-2 text-left cursor-pointer disabled:cursor-default">
      {picture}
      <span className="min-w-0 flex-1">
        <span className="block text-base font-bold leading-tight text-white">{label}</span>
        <span className={`mt-0.5 block text-[13px] leading-snug ${on ? 'font-semibold text-white' : 'text-slate-300'}`}>{note}</span>
      </span>
      <span aria-hidden className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 ${on ? `text-slate-950 ${ACCENTS[accent].active}` : 'border-slate-500'}`}>
        {on && <Check className="h-4.5 w-4.5" strokeWidth={3} />}
      </span>
    </button>
    {on && children && <div className="px-2.5 pb-3 pt-1">{children}</div>}
  </div>
);
