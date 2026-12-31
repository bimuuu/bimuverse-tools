import React from 'react';
import { RotateCcw } from 'lucide-react';

interface ClearButtonProps {
  onClick: () => void;
  /** Lower on larger screens, for the line above a list. */
  compact?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Button that clears the filters or the choice made on a page. */
export const ClearButton: React.FC<ClearButtonProps> = ({ onClick, compact, className = '', children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer ${
      compact ? 'py-1 sm:min-h-0' : 'sm:min-h-9'
    } ${className}`}
  >
    <RotateCcw className="h-3.5 w-3.5" />
    {children}
  </button>
);
