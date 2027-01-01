import React from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import { ACCENTS, type Accent } from './accents';

/** Choices of a calculator on the left, what they add up to on the right. */
export const CALC_GRID = 'grid items-start gap-4 lg:grid-cols-[3fr_2fr] lg:gap-5';
export const RESULT_BOX = 'min-w-0 scroll-mt-32 rounded-2xl bg-slate-950/70 p-3 sm:p-4 lg:sticky lg:top-24';

interface PhoneBarProps {
  icon: LucideIcon;
  label: string;
  value: string;
  /** What a press scrolls to. */
  target: React.RefObject<HTMLElement | null>;
  accent?: Accent;
}

/** Keeps the result in sight on phones, where it is below the choices. */
export const PhoneBar: React.FC<PhoneBarProps> = ({ icon: Icon, label, value, target, accent = 'emerald' }) => (
  <div className="sticky bottom-0 z-10 -mx-4 bg-slate-900 px-4 py-2 lg:hidden">
    <button
      type="button"
      onClick={() => target.current?.scrollIntoView({ block: 'start' })}
      className={`flex min-h-12 w-full items-center justify-between gap-2 rounded-xl px-3 font-extrabold text-slate-950 cursor-pointer ${ACCENTS[accent].active}`}
    >
      <span className="flex min-w-0 items-center gap-2 text-left text-sm leading-tight">
        <Icon aria-hidden className="h-5 w-5 shrink-0" />
        <span className="min-w-0 break-words">{label}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1 text-lg tabular-nums">
        {value}
        <ChevronDown aria-hidden className="h-4 w-4" />
      </span>
    </button>
  </div>
);
