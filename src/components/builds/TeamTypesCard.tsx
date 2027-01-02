import React from 'react';
import type { Translations } from '../../i18n/translations';
import type { TeamTypes } from '../../utils/teamAdvisor';
import { TypeBadge } from '../TypeBadge';
import { Panel } from '../Panel';

/** What the team is weak to and cannot hit well, when no opponent is chosen. */
export const TeamTypesCard: React.FC<{ types: TeamTypes; teamSize: number; t: Translations }> = ({ types, teamSize, t }) => (
  <Panel as="section" raised className="sm:p-5">
    <h2 className="mb-3 text-base font-bold text-white">{t.builds.teamTypesTitle}</h2>
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <div>
        <h3 className="text-sm font-semibold text-slate-200">{t.builds.weaknessesTitle}</h3>
        <p className="mb-2 text-xs text-slate-400">{teamSize < 2 ? t.builds.teamTypesNeedTwo : t.builds.weaknessesHint}</p>
        {types.weaknesses.length > 0 ? (
          <ul className="flex flex-col gap-1.5">
            {types.weaknesses.map(({ type, weak, resist }) => (
              <li key={type} className="flex items-center gap-2 text-xs text-slate-300">
                <span className="w-20 shrink-0">
                  <TypeBadge type={type} label={t.typeNames[type]} />
                </span>
                {t.builds.weakCount(weak, resist)}
              </li>
            ))}
          </ul>
        ) : (
          teamSize >= 2 && <p className="text-sm text-emerald-300">{t.builds.noWeaknesses}</p>
        )}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-slate-200">{t.builds.uncoveredTitle}</h3>
        <p className="mb-2 text-xs text-slate-400">{t.builds.uncoveredHint}</p>
        {types.uncovered.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {types.uncovered.map((type) => (
              <TypeBadge key={type} type={type} label={t.typeNames[type]} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-emerald-300">{t.builds.allCovered}</p>
        )}
      </div>
    </div>
    <p className="mt-4 rounded-xl bg-teal-300/10 px-3 py-2.5 text-sm font-semibold leading-snug text-teal-100">{t.builds.weakNeedsFoe}</p>
  </Panel>
);
