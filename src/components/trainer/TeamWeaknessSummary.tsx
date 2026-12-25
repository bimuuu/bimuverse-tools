import React from 'react';
import { ShieldAlert } from 'lucide-react';
import type { PokemonType, TeamWeaknessSummaryItem } from '../../types';
import type { Translations } from '../../i18n/translations';
import { TypeBadge } from '../TypeBadge';

interface TeamWeaknessSummaryProps {
  summary: TeamWeaknessSummaryItem[];
  onTypeClick: (type: PokemonType) => void;
  t: Translations;
}

export const TeamWeaknessSummary: React.FC<TeamWeaknessSummaryProps> = ({
  summary,
  onTypeClick,
  t,
}) => {
  if (!summary.length) return null;

  return (
    <div className="rounded-2xl border border-rose-500/25 bg-rose-950/20 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-rose-400" />
          <h3 className="text-sm font-bold text-rose-200">{t.teamWeaknessTitle}</h3>
        </div>
        <span className="text-[11px] text-rose-300/80">{t.teamWeaknessHint}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {summary.map((item) => (
          <div
            key={item.type}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800/80 bg-slate-900/80 px-2 py-1"
          >
            <TypeBadge
              type={item.type}
              label={t.typeNames[item.type]}
              size="md"
              onClick={onTypeClick}
              title={t.clickTypeHint}
            />
            <span className="text-xs font-bold text-slate-200 pr-1">
              {item.weakCount}×
              {item.quadCount > 0 && (
                <span className="ml-1 rounded bg-rose-500/25 px-1 py-0.5 text-[10px] text-rose-300">
                  {item.quadCount} {t.quadWeakBadge}
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
