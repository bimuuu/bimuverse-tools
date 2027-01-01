import React from 'react';

/** `className` gives the size. */
export const Logo: React.FC<{ className?: string }> = ({ className = 'h-9 w-9' }) => (
  <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-950/60 ${className}`}>
    <svg viewBox="0 0 24 24" className="h-[56%] w-[56%] text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h6m6 0h6" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" />
    </svg>
  </span>
);
