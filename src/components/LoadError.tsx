import React from 'react';
import type { Translations } from '../i18n/translations';

/** Shown when data could not be loaded, with a button to try again. */
export const LoadError: React.FC<{ onRetry: () => void; className?: string; t: Translations }> = ({ onRetry, className = '', t }) => (
  <div role="alert" className={`flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200 ${className}`}>
    {t.detailsFailed}
    <button type="button" onClick={onRetry} className="min-h-10 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer sm:min-h-0">
      {t.retry}
    </button>
  </div>
);
