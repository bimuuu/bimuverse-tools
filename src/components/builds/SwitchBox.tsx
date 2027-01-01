import React, { useId } from 'react';
import { ChevronDown, Repeat2, TriangleAlert } from 'lucide-react';
import type { BattleData } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { SwitchPlan } from '../../utils/switchIns';
import { BigSprite } from '../BigSprite';

interface SwitchBoxProps {
  plan: SwitchPlan;
  /** The foe in battle now. */
  foeName: string;
  /** Who fights it now, by position in the team. */
  member: number;
  team: { name: string }[];
  /** The move the card recommends. */
  move: string | null;
  open: boolean;
  onToggle: () => void;
  battle: BattleData;
  t: Translations;
}

/** Who comes in when the foe leaves, and what to do about it. Folded until asked for. */
export const SwitchBox: React.FC<SwitchBoxProps> = ({ plan, foeName, member, team, move, open, onToggle, battle, t }) => {
  const id = useId();
  const risky = plan.next.some((n) => n.hit !== 'fine');
  const moveName = (key: string) => battle.moves[key].name;
  const Mark = risky ? TriangleAlert : Repeat2;

  return (
    <div className="rounded-xl bg-slate-800/70">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className="flex min-h-12 w-full items-center gap-2 rounded-xl px-3 py-1 text-left text-sm font-bold text-white hover:bg-slate-700/70 cursor-pointer"
      >
        <Mark aria-hidden className={`h-5 w-5 shrink-0 ${risky ? 'text-amber-300' : 'text-sky-300'}`} />
        <span className="min-w-0 flex-1 leading-snug">{plan.willing ? t.builds.ifSwitch : t.builds.ifFaints}</span>
        {!open && plan.next.map((n) => <BigSprite key={n.foe.slot} src={n.foe.mon.sprite} className="h-10 w-10 shrink-0" />)}
        <ChevronDown aria-hidden className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div id={id} className="flex flex-col gap-3 px-3 pb-3 pt-1 text-sm leading-snug text-slate-200">
          <ul className="flex flex-col gap-3">
            {plan.next.map(({ foe, hit, member: to, move: answer, verdict }) => (
              <li key={foe.slot} className="flex items-start gap-3">
                <BigSprite src={foe.mon.sprite} className="h-14 w-14 shrink-0" />
                <div className="min-w-0">
                  <p className="break-words text-base font-extrabold text-white">{foe.mon.species}</p>
                  {move && hit !== 'fine' && <p className="font-semibold text-amber-200">{hit === 'none' ? t.builds.moveFails(moveName(move)) : t.builds.moveWeak(moveName(move))}</p>}
                  <p>
                    {to !== member
                      ? t.builds.changeTo(team[to].name, answer && moveName(answer))
                      : verdict === 'avoid'
                        ? (team.length > 1 ? t.builds.noAnswer : t.builds.badMatch)(answer && moveName(answer))
                        : answer
                          ? t.builds.stayWith(moveName(answer))
                          : t.builds.nothingWorks}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          {plan.safe && (
            <p className="rounded-lg bg-emerald-500/15 px-2.5 py-1.5 font-semibold text-emerald-100">
              {t.builds.safeMove(moveName(plan.safe), [foeName, ...plan.next.map((n) => n.foe.mon.species)].join(', '))}
            </p>
          )}
          <p className="text-xs text-slate-400">{t.builds.switchNote}</p>
        </div>
      )}
    </div>
  );
};
