import React, { useContext, useState } from 'react';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import type { BattleData } from '../../types';
import { BigSprite } from '../BigSprite';
import type { Translations } from '../../i18n/translations';
import type { Attack, Matchup, Verdict } from '../../utils/buildAdvisor';
import { applyForm, formatBoosts, getStatDelta, NORMAL_FORM, type Foe } from '../../utils/battleForms';
import { formatBattleTermName } from '../../utils/battleTerms';
import { OpenCountersContext } from '../../utils/openItem';
import { FormSwitcher } from '../trainer/FormSwitcher';
import { TypeBadge } from '../TypeBadge';
import { Panel } from '../Panel';

const VERDICT_STYLES: Record<Verdict, string> = {
  good: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200',
  even: 'border-amber-500/50 bg-amber-500/15 text-amber-200',
  avoid: 'border-rose-500/50 bg-rose-500/15 text-rose-200',
};
const VERDICTS: Verdict[] = ['good', 'even', 'avoid'];

/** The team member to send against a foe. */
export interface Sender {
  name: string;
  sprite: string;
  /** Other members that also do well. */
  others: string[];
}

interface MatchupListProps {
  matchups: Matchup[];
  /** One per matchup when the list is about a whole team. */
  senders?: Sender[];
  trainerId: string;
  trainerName: string;
  /** The whole opposing team in the chosen forms. */
  foes: Foe[];
  /** Takes the new form of every foe, by position in the team. */
  onFoeForms: (forms: (number | undefined)[]) => void;
  battle: BattleData;
  t: Translations;
}

/** What the form changes, in one line. */
function describeForm({ mon, form }: Foe, t: Translations): string {
  if (!form) return '';
  if (form.kind === 'tera') return t.teraNote;
  if (form.hp) return `${t.actualHpLabel}: ${form.hp.normal} → ${form.hp.boosted}`;
  if (form.kind === 'zmove') return t.zMoveNote;
  const after = form.baseStats ?? null;
  const deltas = Object.fromEntries(
    (['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const).map((key) => [key, getStatDelta(mon.baseStats, after, key)] as const).filter(([, n]) => n),
  );
  return [form.ability && `${t.abilityLabel}: ${formatBattleTermName('ability', form.ability)}`, formatBoosts(deltas, t)].filter(Boolean).join(' · ');
}

export const MatchupList: React.FC<MatchupListProps> = ({
  matchups,
  senders,
  trainerId,
  trainerName,
  foes,
  onFoeForms,
  battle,
  t,
}) => {
  const openCounters = useContext(OpenCountersContext);
  const [open, setOpen] = useState<number | null>(null);
  const unhandled = senders ? matchups.filter((m) => m.verdict === 'avoid').map((m) => m.foe.mon.species) : [];

  const formIndex = ({ mon, form }: Foe) => (form ? mon.forms!.indexOf(form) : NORMAL_FORM);
  const setForms = (pick: (foe: Foe) => number) => onFoeForms(foes.map((f) => (f.mon.forms ? pick(f) : undefined)));
  const withForms = foes.filter((f) => f.mon.forms?.length);
  const allNormal = withForms.every((f) => !f.form);
  const allSpecial = withForms.every((f) => f.form);

  const moveLine = (move: Attack, showHits = true) => {
    const { min, max } = move.damage;
    return (
      <>
        <span className="font-semibold text-white">{move.name ?? battle.moves[move.id].name}</span>{' '}
        <span>{t.builds.ofHp(Math.round(min), Math.round(max))}</span>
        {showHits && max > 0 && <span className="text-slate-400"> · {t.builds.hitsToKo(move.hits)}</span>}
      </>
    );
  };

  return (
    <Panel as="section" raised className="sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-white">{senders ? t.builds.teamMatchups(trainerName) : t.builds.matchups(trainerName)}</h2>
          <p className="text-xs text-slate-400">{t.builds.matchupsHint}</p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
          {VERDICTS.map((v) => (
            <span key={v} className={`rounded-lg border px-2 py-0.5 ${VERDICT_STYLES[v]}`}>
              {t.builds.verdicts[v]} {matchups.filter((m) => m.verdict === v).length}
            </span>
          ))}
        </div>
      </div>
      {unhandled.length > 0 && (
        <p className="mb-3 rounded-lg border border-rose-500/30 bg-rose-950/20 px-3 py-2 text-xs leading-relaxed text-rose-200">
          {t.builds.unhandled(unhandled.join(', '))}
        </p>
      )}
      {withForms.length > 0 && (
        <div role="group" aria-label={t.battleFormLabel} className="mb-3 flex flex-wrap items-center gap-1.5">
          {[
            { text: t.builds.allSpecial, active: allSpecial, pick: (f: Foe) => (f.form ? formIndex(f) : 0) },
            { text: t.builds.allNormal, active: allNormal, pick: () => NORMAL_FORM },
          ].map(({ text, active, pick }) => (
            <button
              key={text}
              type="button"
              aria-pressed={active}
              onClick={() => setForms(pick)}
              className={`min-h-9 rounded-lg border px-3 py-1 text-xs font-semibold cursor-pointer ${
                active
                  ? 'border-teal-500/70 bg-teal-500/20 text-teal-100'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-600 hover:text-white'
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      )}
      <ul className="grid grid-cols-1 items-start gap-2 lg:grid-cols-2">
        {matchups.map(({ foe, verdict, faster, best, worst, opener }, idx) => {
          const { form } = foe;
          const mon = applyForm(foe.mon, form);
          const usable = best && best.damage.max > 0 ? best : null;
          const threat = worst && worst.damage.max > 0 ? worst : null;
          const first = opener && opener.damage.max > 0 ? opener : null;
          const expanded = open === idx;
          const sender = senders?.[idx];
          return (
            <li key={foe.slot} className="rounded-xl border border-slate-800 bg-slate-950/50">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : idx)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-slate-800/50 cursor-pointer"
              >
                <BigSprite src={mon.sprite} className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-white [overflow-wrap:anywhere]">
                    {mon.species}{' '}
                    <span className="text-xs font-normal text-slate-400">Lv.{mon.level}</span>
                  </span>
                  <span className="block text-xs leading-relaxed text-slate-300">
                    {sender && (
                      <>
                        <img src={sender.sprite} alt="" className="-my-1 mr-0.5 inline-block h-6 w-6 object-contain" />
                        {t.builds.send} <span className="font-semibold text-white">{sender.name}</span> ·{' '}
                      </>
                    )}
                    {usable ? (
                      <>
                        {t.builds.use} <span className="font-semibold text-teal-200">{battle.moves[usable.id].name}</span>
                      </>
                    ) : (
                      t.builds.nothingWorks
                    )}
                  </span>
                </span>
                <span className={`shrink-0 rounded-lg border px-2 py-0.5 text-xs font-semibold ${VERDICT_STYLES[verdict]}`}>
                  {t.builds.verdicts[verdict]}
                </span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 ${expanded ? 'rotate-180' : ''}`} />
              </button>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 pb-2">
                <div className="flex gap-1.5">
                  {mon.types.map((type) => (
                    <TypeBadge key={type} type={type} label={t.typeNames[type]} />
                  ))}
                </div>
                {foe.mon.forms ? (
                  <FormSwitcher
                    forms={foe.mon.forms}
                    selected={formIndex(foe)}
                    onSelect={(next) => setForms((f) => (f.slot === foe.slot ? next : formIndex(f)))}
                    owner={mon.species}
                    t={t}
                  />
                ) : (
                  <span className="flex min-h-10 sm:min-h-8 items-center text-[12px] text-slate-500">{t.noBattleForm}</span>
                )}
                <button
                  type="button"
                  onClick={() => openCounters({ trainerId, slot: foe.slot, form: foe.mon.forms && formIndex(foe) })}
                  aria-label={`${t.counters.open}: ${mon.species}`}
                  className="inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-lg border border-pink-300/60 bg-pink-300/10 px-3 text-xs font-bold text-pink-100 hover:bg-pink-300/25 cursor-pointer sm:ml-auto sm:min-h-8 sm:w-auto"
                >
                  <ShieldCheck aria-hidden className="h-4 w-4 shrink-0" />
                  {t.counters.open}
                </button>
              </div>
              {expanded && (
                <div className="flex flex-col gap-1 border-t border-slate-800 px-3 py-2 text-xs leading-relaxed text-slate-300">
                  <p className={faster ? 'text-emerald-300' : 'text-rose-300'}>{faster ? t.builds.faster : t.builds.slower}</p>
                  {form && <p className="text-slate-400">{describeForm(foe, t)}</p>}
                  <p>{usable ? <>{t.builds.use}: {moveLine(usable)}</> : t.builds.nothingWorks}</p>
                  {sender && sender.others.length > 0 && <p>{t.builds.othersToo(sender.others.join(', '))}</p>}
                  {first && (
                    <p>
                      {first.turns > 1 ? t.builds.firstTurns(first.turns) : t.builds.once}: {moveLine(first)}
                    </p>
                  )}
                  {/* After a Max Move or Z-Move the hit count above already includes what follows. */}
                  {threat ? (
                    <p>
                      {first ? t.builds.afterwards : t.builds.foeBest}: {moveLine(threat, !first)}
                    </p>
                  ) : (
                    !first && <p>{t.builds.foeNothing}</p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
};
