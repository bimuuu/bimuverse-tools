import React from 'react';
import { ChevronDown } from 'lucide-react';

interface ShowAllButtonProps {
  open: boolean;
  onToggle: () => void;
  /** Text while only some are shown, and while all are. */
  more: string;
  less: string;
}

/** Below a list that starts with only its first few. */
export const ShowAllButton: React.FC<ShowAllButtonProps> = ({ open, onToggle, more, less }) => (
  <button
    type="button"
    aria-expanded={open}
    onClick={onToggle}
    className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-700 bg-slate-800/80 text-sm font-bold text-white hover:border-slate-400 cursor-pointer"
  >
    {open ? less : more}
    <ChevronDown aria-hidden className={`h-5 w-5 transition-transform ${open ? 'rotate-180' : ''}`} />
  </button>
);
