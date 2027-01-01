import React from 'react';
import { ArrowRight, type LucideIcon } from 'lucide-react';

interface HintButtonProps {
  icon: LucideIcon;
  text: string;
  onClick: () => void;
  /** Filled, for the one hint that belongs to what was just chosen. */
  strong?: boolean;
  className?: string;
}

/** Leads from something a page takes for granted to the page that explains it. At most one per topic in a section. */
export const HintButton: React.FC<HintButtonProps> = ({ icon: Icon, text, onClick, strong, className = '' }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 text-left text-sm cursor-pointer ${
      strong
        ? 'min-h-11 justify-center rounded-xl bg-amber-300 px-4 font-bold text-slate-950 hover:bg-amber-200'
        : 'min-h-10 font-semibold text-amber-200 underline-offset-2 hover:text-amber-100 hover:underline'
    } ${className}`}
  >
    <Icon aria-hidden className="h-4 w-4 shrink-0" />
    {text}
    <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
  </button>
);
