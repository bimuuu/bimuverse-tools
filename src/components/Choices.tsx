import React from 'react';
import { ACCENTS, type Accent } from './accents';

/** Shape of a button to choose with; whoever shows it gives the colours of the chosen one. */
export const FILTER_BUTTON = 'min-h-11 min-w-0 rounded-xl border-2 text-[13px] font-bold leading-tight cursor-pointer disabled:cursor-default disabled:opacity-40';
export const FILTER_IDLE = 'border-slate-700 bg-slate-800/80 text-white enabled:hover:border-slate-400';

interface ChoiceProps {
  active: boolean;
  onClick: () => void;
  disabled?: boolean;
  accent?: Accent;
  className?: string;
  children: React.ReactNode;
}

/** A choice that stays selected. */
export const Choice: React.FC<ChoiceProps> = ({ active, onClick, disabled, accent = 'emerald', className = 'px-3 py-1.5', children }) => (
  <button type="button" aria-pressed={active} disabled={disabled} onClick={onClick} className={`${FILTER_BUTTON} ${className} ${active ? `text-slate-950 ${ACCENTS[accent].active}` : FILTER_IDLE}`}>
    {children}
  </button>
);

interface ChoiceRowProps<T extends string> {
  label: string;
  value: T;
  options: readonly { id: T; label: string; off?: boolean }[];
  onChange: (value: T) => void;
  accent: Accent;
}

/** Options for a filter, with one for all of them in front. */
export const withAll = <T extends string>(ids: readonly T[], names: Record<T, string>, all: string, counts?: Record<string, number>): { id: T | ''; label: string; off?: boolean }[] => [
  { id: '', label: all },
  ...ids.map((id) => ({ id, label: names[id], off: counts && !counts[id] })),
];

/** A few short choices side by side in one box, one of them always chosen. */
export function ChoiceRow<T extends string>({ label, value, options, onChange, accent }: ChoiceRowProps<T>) {
  return (
    <div role="group" aria-label={label} className="min-w-0">
      <p aria-hidden className="mb-1.5 text-sm font-bold text-white">
        {label}
      </p>
      <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl border border-slate-700 bg-slate-950 p-1">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            disabled={o.off && value !== o.id}
            onClick={() => onChange(o.id)}
            className={`min-h-10 min-w-0 rounded-lg px-0.5 text-xs font-bold leading-tight cursor-pointer disabled:cursor-default disabled:opacity-40 sm:min-h-9 sm:text-[13px] ${
              value === o.id ? `text-slate-950 ${ACCENTS[accent].active}` : 'text-slate-200 enabled:hover:bg-slate-800 enabled:hover:text-white'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
