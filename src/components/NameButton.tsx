import React from 'react';
import { ChevronRight } from 'lucide-react';

/** Name of a move or ability that opens its window; takes no more room than the text. */
export const NameButton: React.FC<{ name: string; title?: string; onClick: () => void; className?: string }> = ({ name, title, onClick, className = '' }) => (
  <button
    type="button"
    title={title}
    onClick={onClick}
    className={`-my-2 inline-flex min-h-10 items-center gap-0.5 text-left font-semibold underline decoration-slate-500 decoration-dotted underline-offset-4 hover:decoration-current cursor-pointer ${className}`}
  >
    {name}
    <ChevronRight aria-hidden className="h-4 w-4 shrink-0 opacity-70" />
  </button>
);
