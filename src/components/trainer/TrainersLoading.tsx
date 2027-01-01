import React from 'react';
import type { Translations } from '../../i18n/translations';
import { LoadError } from '../LoadError';

/** In place of what needs the teams of a mode. After an update of the site an open tab can only get them by a reload; what was chosen is in the address. */
export const TrainersLoading: React.FC<{ failed: boolean; className?: string; t: Translations }> = ({ failed, className = '', t }) =>
  failed ? (
    <LoadError onRetry={() => window.location.reload()} className="mt-4" t={t} />
  ) : (
    <div role="status" aria-label={t.detailsLoading} className={`animate-pulse rounded-2xl bg-slate-800/60 ${className}`} />
  );
