import React from 'react';
import { Check, Minus, X, type LucideIcon } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { applyForm } from '../../utils/battleForms';
import type { Matchup, Verdict } from '../../utils/buildAdvisor';
import { BigSprite } from '../BigSprite';
import { VERDICT_BADGES } from '../counters/counterText';

const FRAMES: Record<Verdict, { icon: LucideIcon; box: string }> = {
  good: { icon: Check, box: 'border-emerald-400 bg-emerald-400/15' },
  even: { icon: Minus, box: 'border-amber-300 bg-amber-300/10' },
  avoid: { icon: X, box: 'border-rose-400 bg-rose-400/10' },
};

/** How one Pokémon does against every foe, as a row of pictures. */
export const FoeVerdicts: React.FC<{ matchups: Matchup[]; t: Translations }> = ({ matchups, t }) => (
  <ul className="grid grid-cols-6 gap-1.5">
    {matchups.map((m) => {
      const { icon: Icon, box } = FRAMES[m.verdict];
      const label = `${m.foe.mon.species}: ${t.builds.verdicts[m.verdict]}`;
      return (
        <li key={m.foe.slot} title={label} className={`relative flex aspect-square min-w-0 items-center justify-center rounded-lg border-2 ${box}`}>
          <BigSprite src={applyForm(m.foe.mon, m.foe.form).sprite} className="h-4/5 w-4/5" />
          <span aria-hidden className={`absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full ${VERDICT_BADGES[m.verdict]}`}>
            <Icon className="h-3 w-3" strokeWidth={3.5} />
          </span>
          <span className="sr-only">{label}</span>
        </li>
      );
    })}
  </ul>
);
