import React from 'react';
import { Search, X } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import { ACCENTS, type Accent } from './accents';

interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** Read out when it should say something else than the placeholder. */
  label?: string;
  /** Give one when a visible label names the box. */
  id?: string;
  accent: Accent;
  /** Lower and quieter, for a box inside a window or between other fields. */
  small?: boolean;
  /** Shows the clear button when the box is empty but there is still something to clear. */
  clearable?: boolean;
  /** Leave out to just empty the box. */
  onClear?: () => void;
  inputRef?: React.Ref<HTMLInputElement>;
  className?: string;
  t: Translations;
}

/** Search box with a button to empty it. */
export const SearchBox: React.FC<SearchBoxProps> = ({ value, onChange, placeholder, label, id, accent, small, clearable, onClear, inputRef, className = '', t }) => {
  const look = ACCENTS[accent];
  const clears = Boolean(value || clearable);
  return (
    <div className={`relative ${className}`}>
      <Search aria-hidden className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${small ? 'left-3 h-4 w-4 text-slate-400' : `left-3.5 h-5 w-5 ${look.icon}`}`} />
      <input
        ref={inputRef}
        id={id}
        type="text"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={id ? undefined : label ?? placeholder}
        className={`w-full rounded-xl bg-slate-950 text-white placeholder-slate-400 outline-none transition-colors ${look.focus} ${clears ? 'pr-11' : 'pr-2'} ${
          small ? 'h-11 border border-slate-700 pl-9 text-sm' : `h-12 border-2 pl-11 text-base ${look.border}`
        }`}
      />
      {clears && (
        <button
          type="button"
          onClick={onClear ?? (() => onChange(''))}
          aria-label={t.clearSearch}
          className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};
