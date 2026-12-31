import React from 'react';

/** Says why there is nothing to show; buttons to go on from here go inside. */
export const EmptyBox: React.FC<{ title: string; hint?: string; className?: string; children?: React.ReactNode }> = ({ title, hint, className = '', children }) => (
  <div className={`rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-10 text-center ${className}`}>
    <p className="text-base font-bold text-slate-200">{title}</p>
    {hint && <p className="mt-1 text-sm text-slate-400">{hint}</p>}
    {children}
  </div>
);
