import React from 'react';

type PanelProps<T extends React.ElementType> = {
  /** Element to render, e.g. "section" or "button". */
  as?: T;
  /** Adds a shadow, for the search and filter box at the top of a page. */
  raised?: boolean;
  /** Replaces the usual padding. Put extra breakpoints such as sm:p-5 in className instead. */
  padding?: string;
  /** Replaces the usual border, to mark one box among others. */
  border?: string;
  className?: string;
} & Omit<React.ComponentPropsWithoutRef<T>, 'as' | 'className'>;

/** The dark rounded box used across the site. Change its border or background here. */
export const Panel = <T extends React.ElementType = 'div'>({ as, raised, padding = 'p-4', border = 'border border-slate-800', className = '', ...props }: PanelProps<T>) => {
  const Tag: React.ElementType = as ?? 'div';
  return <Tag className={`rounded-2xl bg-slate-900/75 ${border} ${padding} ${raised ? 'shadow-lg' : ''} ${className}`} {...props} />;
};
