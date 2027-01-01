import React, { useState } from 'react';
import { ChevronDown, Minus, Plus, type LucideIcon } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { formatMoney } from '../../utils/money';
import { FILTER_BUTTON, FILTER_IDLE } from '../FilterParts';
import { ItemIcon } from '../items/ItemIcon';

const STEP = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-700 text-white transition-colors hover:bg-slate-600 cursor-pointer disabled:cursor-default disabled:opacity-40';

/** Choices of a calculator on the left, what they add up to on the right. */
export const CALC_GRID = 'mt-4 grid items-start gap-4 lg:grid-cols-[3fr_2fr] lg:gap-5';
export const RESULT_BOX = 'min-w-0 scroll-mt-32 rounded-2xl bg-slate-950/70 p-3 sm:p-4 lg:sticky lg:top-24';

/** A choice that stays selected. */
export const Choice: React.FC<{ active: boolean; onClick: () => void; className?: string; children: React.ReactNode }> = ({ active, onClick, className = 'px-3 py-1.5', children }) => (
  <button type="button" aria-pressed={active} onClick={onClick} className={`${FILTER_BUTTON} ${className} ${active ? 'border-white bg-emerald-300 text-slate-950' : FILTER_IDLE}`}>
    {children}
  </button>
);

interface StepperProps {
  /** What is counted, for screen readers. */
  name: string;
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  /** Adds a button for ten more. */
  ten?: boolean;
  t: Translations;
}

/** A whole number to type or to step through. */
export const Stepper: React.FC<StepperProps> = ({ name, value, min = 1, max, onChange, ten, t }) => {
  const b = t.basket;
  /** Set while typing, so that the box may be empty for a moment. */
  const [text, setText] = useState<string>();
  const set = (n: number) => onChange(Math.min(max, Math.max(min, n)));
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" disabled={value <= min} onClick={() => set(value - 1)} aria-label={b.less(name)} className={STEP}>
        <Minus aria-hidden className="h-4 w-4" />
      </button>
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={b.howMany(name)}
        value={text ?? String(value)}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, String(max).length);
          setText(digits && String(Math.min(max, Number(digits))));
          if (Number(digits)) set(Number(digits));
        }}
        onBlur={() => setText(undefined)}
        className={`h-11 rounded-xl border border-slate-600 bg-slate-950 text-center font-bold tabular-nums text-white outline-none focus:border-emerald-300 ${max > 9999 ? 'w-18' : 'w-14'}`}
      />
      <button type="button" disabled={value >= max} onClick={() => set(value + 1)} aria-label={b.more(name)} className={STEP}>
        <Plus aria-hidden className="h-4 w-4" />
      </button>
      {ten && (
        <button type="button" disabled={value >= max} onClick={() => set(value + 10)} aria-label={b.moreTen(name)} className={`${STEP} text-sm font-bold`}>
          +10
        </button>
      )}
    </div>
  );
};

/** An item to press, with its price. */
export const ItemTile: React.FC<{ id: string; name: string; thai?: string | false; price: number; on: boolean; corner: React.ReactNode; onClick: () => void } & Pick<React.AriaAttributes, 'aria-label' | 'aria-pressed'>> = ({ id, name, thai, price, on, corner, ...button }) => (
  <button
    type="button"
    {...button}
    className={`relative flex min-w-0 flex-col items-start rounded-xl border-2 p-2.5 text-left transition-colors cursor-pointer ${on ? 'border-emerald-300 bg-emerald-400/15' : 'border-slate-700 bg-slate-800/80 hover:border-emerald-300'}`}
  >
    <ItemIcon id={id} className="h-11 w-11" />
    {corner && (
      <span className={`absolute right-2 top-2 flex h-7 min-w-7 items-center justify-center rounded-lg px-1.5 text-sm font-extrabold tabular-nums ${on ? 'bg-emerald-300 text-slate-950' : 'bg-slate-700 text-white'}`}>{corner}</span>
    )}
    <span className="mt-1.5 max-w-full break-words text-sm font-bold leading-tight text-white">{name}</span>
    {thai && <span className="mt-0.5 max-w-full break-words text-xs text-slate-300">{thai}</span>}
    <span className="mt-auto pt-1 text-sm font-extrabold tabular-nums text-emerald-300">{formatMoney(price)}</span>
  </button>
);

export const MoreItems: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button type="button" onClick={onClick} className="min-h-11 rounded-xl bg-slate-800 px-3 text-sm font-semibold text-slate-200 hover:bg-slate-700 hover:text-white cursor-pointer">
    {children}
  </button>
);

/** Keeps the amount in sight on phones, where the result is below the choices. */
export const PhoneTotal: React.FC<{ icon: LucideIcon; label: string; amount: number; target: React.RefObject<HTMLElement | null> }> = ({ icon: Icon, label, amount, target }) => (
  <div className="sticky bottom-0 z-10 -mx-4 bg-slate-900 px-4 py-2 lg:hidden">
    <button
      type="button"
      onClick={() => target.current?.scrollIntoView({ block: 'start' })}
      className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl bg-emerald-300 px-3 font-extrabold text-slate-950 cursor-pointer"
    >
      <span className="flex min-w-0 items-center gap-2 text-left text-sm leading-tight">
        <Icon aria-hidden className="h-5 w-5 shrink-0" />
        <span className="min-w-0 break-words">{label}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1 text-lg tabular-nums">
        {formatMoney(amount)}
        <ChevronDown aria-hidden className="h-4 w-4" />
      </span>
    </button>
  </div>
);

/** The one number a calculator is about. */
export const Total: React.FC<{ label: string; amount: number; children?: React.ReactNode }> = ({ label, amount, children }) => (
  <div aria-live="polite">
    <p className="text-sm font-semibold text-slate-200">{label}</p>
    <p className="break-words text-4xl font-extrabold leading-tight tabular-nums text-emerald-300">{formatMoney(amount)}</p>
    {children}
  </div>
);
