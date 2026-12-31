import React from 'react';

/** Title and one-line description at the top of every page. */
export const PageHeader: React.FC<{ title: string; subtitle: string; className?: string }> = ({ title, subtitle, className = 'mb-6' }) => (
  <div className={className}>
    <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{title}</h1>
    <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
  </div>
);
