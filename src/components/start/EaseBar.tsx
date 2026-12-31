import React from 'react';
import type { StartData, StartFight } from '../../types';
import type { Translations } from '../../i18n/translations';
import { countBeaten, getEase, type Ease } from '../../utils/start';

const LOOKS: Record<Ease, { bar: string; text: string }> = {
  easy: { bar: 'bg-lime-300', text: 'text-lime-200' },
  medium: { bar: 'bg-amber-300', text: 'text-amber-200' },
  hard: { bar: 'bg-rose-400', text: 'text-rose-200' },
};

/** How easily a starter gets through the first gyms. */
export const EaseBar: React.FC<{ gyms: StartFight[]; data: StartData; t: Translations }> = ({ gyms, data, t }) => {
  const share = countBeaten(gyms) / data.gyms.reduce((sum, gym) => sum + gym.team, 0);
  const ease = getEase(share);
  return (
    <span className="flex w-full items-center gap-3">
      <span aria-hidden className="h-3 flex-1 overflow-hidden rounded-full bg-slate-800">
        <span className={`block h-full rounded-full ${LOOKS[ease].bar}`} style={{ width: `${Math.max(4, 100 * share)}%` }} />
      </span>
      <span className={`text-sm font-extrabold ${LOOKS[ease].text}`}>{t.start.ease[ease]}</span>
    </span>
  );
};
