import React from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import type { CardLook } from './cardLooks';

/** Coloured top of a details window. */
export const WindowHeader: React.FC<{ look: CardLook; icon: LucideIcon; title: string; subtitle?: string; note?: string }> = ({ look, icon: Icon, title, subtitle, note }) => (
  <header className={`relative flex items-center gap-3 overflow-hidden rounded-2xl border-2 bg-gradient-to-r p-3 pr-16 ${look.band} ${look.frame}`}>
    <Icon aria-hidden className={`absolute -bottom-6 right-6 h-28 w-28 opacity-15 ${look.mark}`} />
    <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-slate-950 shadow ${look.tile}`}>
      <Icon className="h-8 w-8" />
    </span>
    <div className="relative min-w-0">
      <h2 className="text-xl font-extrabold leading-tight text-white">{title}</h2>
      {subtitle && <p className="mt-0.5 text-sm text-slate-100">{subtitle}</p>}
      {note && <p className="mt-0.5 text-xs font-semibold text-white">{note}</p>}
    </div>
  </header>
);

/** What the player followed a link for, before everything else in the window. */
export const CameFor: React.FC<{ label: string; picture: React.ReactNode; name: string; found: boolean; children: React.ReactNode }> = ({ label, picture, name, found, children }) => (
  <section aria-label={label} className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${found ? 'border-amber-300 bg-amber-300/10' : 'border-slate-600 bg-slate-800/60'}`}>
    <span className="shrink-0 self-start rounded-xl bg-slate-950/60 p-1.5">{picture}</span>
    <div className="min-w-0 flex-1">
      <p className={`text-xs font-bold ${found ? 'text-amber-200' : 'text-slate-300'}`}>{label}</p>
      <p className="text-lg font-extrabold leading-tight text-white">{name}</p>
      <div className="mt-1 text-sm font-semibold text-slate-100">{children}</div>
    </div>
  </section>
);

export interface WindowTab<T extends string> {
  id: T;
  icon: LucideIcon;
  label: string;
  count?: number;
}

/** One part of a long window at a time. */
export function WindowTabs<T extends string>({ tabs, value, onChange, label }: { tabs: WindowTab<T>[]; value: T; onChange: (id: T) => void; label: string }) {
  if (tabs.length < 2) return null;
  return (
    <div role="group" aria-label={label} className="flex gap-1.5">
      {tabs.map(({ id, icon: Icon, label: text, count }) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={`flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 py-1.5 text-center text-xs font-bold leading-tight cursor-pointer sm:text-sm ${
            value === id ? 'border-white bg-white text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-slate-400'
          }`}
        >
          <Icon aria-hidden className="h-5 w-5 shrink-0" />
          <span className="min-w-0">
            {text}
            {count !== undefined && <span className="font-semibold opacity-75"> {count}</span>}
          </span>
        </button>
      ))}
    </div>
  );
}

export const Fold: React.FC<{ label: React.ReactNode; open?: boolean; children: React.ReactNode }> = ({ label, open, children }) => (
  <details open={open} className="group rounded-xl border border-slate-700">
    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-3 py-1.5 text-sm font-bold text-slate-100 hover:text-white [&::-webkit-details-marker]:hidden">
      <span className="min-w-0">{label}</span>
      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
    </summary>
    <div className="px-2 pb-2">{children}</div>
  </details>
);
