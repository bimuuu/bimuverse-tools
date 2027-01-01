import React from 'react';
import type { PokemonType, TeamWeaknessSummaryItem } from '../../types';
import type { Translations } from '../../i18n/translations';
import { TYPE_LOOKS } from '../cardLooks';

interface TeamWeaknessSummaryProps {
  summary: TeamWeaknessSummaryItem[];
  teamSize: number;
  onTypeClick: (type: PokemonType) => void;
  t: Translations;
}

/** The types to bring against a team, best first. Each opens the Pokémon of that type. */
export const TeamWeaknessSummary: React.FC<TeamWeaknessSummaryProps> = ({ summary, teamSize, onTypeClick, t }) => {
  if (!summary.length) return null;
  return (
    <section>
      <h3 className="text-base font-extrabold text-white">{t.teamWeaknessTitle}</h3>
      <p className="mb-2.5 text-xs text-slate-300">{t.teamWeaknessHint}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {summary.map(({ type, weakCount, quadCount }) => {
          const { icon: Icon, frame, band, tile } = TYPE_LOOKS[type];
          return (
            <button
              key={type}
              type="button"
              onClick={() => onTypeClick(type)}
              title={t.clickTypeHint}
              className={`flex min-h-14 items-center gap-2 rounded-xl border-2 bg-slate-900 bg-gradient-to-r p-1.5 text-left cursor-pointer ${frame} ${band}`}
            >
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-950 ${tile}`}>
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm font-extrabold leading-tight text-white">
                  {t.typeNames[type]}
                  {quadCount > 0 && <span className="rounded bg-rose-500 px-1 text-xs text-white">×4</span>}
                </span>
                <span className="mt-0.5 block text-xs font-medium leading-tight text-slate-100">{t.weakOf(weakCount, teamSize)}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
