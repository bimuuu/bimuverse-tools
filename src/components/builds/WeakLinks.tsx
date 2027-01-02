import React from 'react';
import { ArrowLeftRight, CircleCheck, TriangleAlert } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import type { Matchup } from '../../utils/buildAdvisor';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { FoeVerdicts } from './FoeVerdicts';
import type { TeamSlot } from './TeamBar';

interface WeakLinksProps {
  /** Members worth replacing, see getWeakLinks. */
  weak: (TeamSlot & { matchups: Matchup[] })[];
  /** Position of the one a replacement is being looked for, or -1. */
  leaving: number;
  trainerName: string;
  /** By position in `weak`. */
  onReplace: (index: number) => void;
  t: Translations;
}

/** Who on the team does badly against this trainer. */
export const WeakLinks: React.FC<WeakLinksProps> = ({ weak, leaving, trainerName, onReplace, t }) => {
  const b = t.builds;
  if (!weak.length)
    return (
      <p className="flex items-center gap-3 rounded-2xl bg-emerald-400/15 px-4 py-3 text-base font-bold leading-snug text-emerald-100">
        <CircleCheck aria-hidden className="h-6 w-6 shrink-0 text-emerald-300" />
        {b.weakNone(trainerName)}
      </p>
    );
  return (
    <section aria-labelledby="weak-links" className="rounded-2xl bg-rose-400/15 p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-400 text-slate-950">
          <TriangleAlert aria-hidden className="h-6 w-6" />
        </span>
        <div className="min-w-0">
          <h2 id="weak-links" className="text-lg font-extrabold leading-tight text-white">{b.weakTitle(weak.length)}</h2>
          <p className="mt-0.5 text-sm leading-snug text-slate-200">{b.weakHint(trainerName)}</p>
        </div>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {weak.map(({ name, sprite, type, matchups }, i) => {
          const look = TYPE_LOOKS[type ?? 'normal'];
          const count = (verdict: Matchup['verdict']) => matchups.filter((m) => m.verdict === verdict).length;
          return (
            <li key={i} className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 shadow-lg ${look.frame}`}>
              <div className={`flex items-center gap-3 bg-gradient-to-r p-3 ${look.band}`}>
                <span className="shrink-0 rounded-xl bg-slate-950/50 p-1">
                  <BigSprite src={sprite} className="h-16 w-16" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg font-extrabold leading-tight text-white [overflow-wrap:anywhere]">{name}</h3>
                  <p className="mt-0.5 text-sm font-semibold leading-snug text-slate-100">{b.weakCounts(count('good'), count('avoid'), matchups.length)}</p>
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-3">
                <FoeVerdicts matchups={matchups} t={t} />
                <button
                  type="button"
                  onClick={() => onReplace(i)}
                  aria-label={`${b.replace}: ${name}`}
                  aria-pressed={i === leaving}
                  className={`mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold text-slate-950 cursor-pointer ${i === leaving ? 'bg-white' : 'bg-teal-300 hover:bg-teal-200'}`}
                >
                  <ArrowLeftRight aria-hidden className="h-4.5 w-4.5 shrink-0" />
                  {b.replace}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
