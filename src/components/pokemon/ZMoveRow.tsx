import React from 'react';
import type { SignatureZMove } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatBoosts, formatDelta } from '../../utils/battleForms';
import { TypeBadge } from '../TypeBadge';

export const ZMoveRow: React.FC<{ z: SignatureZMove; note?: string; t: Translations }> = ({ z, note, t }) => (
  <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="text-slate-300">{z.from}</span>
      <span className="text-slate-500" aria-hidden="true">→</span>
      <span className="font-bold text-amber-200">{z.name}</span>
      <TypeBadge type={z.type} label={t.typeNames[z.type]} />
    </div>
    <div className="mt-1.5 text-slate-300">
      {z.zPower !== undefined ? (
        <>
          {t.zPowerLabel}: <span className="font-mono">{z.power}</span> →{' '}
          <span className="font-mono font-bold text-emerald-400">
            {z.zPower} ({formatDelta(z.zPower - (z.power ?? 0))})
          </span>
        </>
      ) : z.boost ? (
        <span className="text-emerald-400">{formatBoosts(z.boost, t)}</span>
      ) : (
        <span className="text-emerald-400">{t.zFixedDamage}</span>
      )}
    </div>
    <div className="mt-1.5 text-xs text-slate-400">
      {t.requiresLabel}: <span className="font-semibold text-amber-200">{z.item}</span>
      {z.onlyForms && (
        <>
          {' '}· {t.onlyFormsLabel}: {z.onlyForms.join(', ')}
        </>
      )}
    </div>
    {note && <p className="mt-1 text-xs text-slate-300">{note}</p>}
  </div>
);
