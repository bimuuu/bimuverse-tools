import React, { useContext, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Gauge, Shield, ShieldCheck, Swords, type LucideIcon } from 'lucide-react';
import type { BattleData } from '../../types';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { sayBeats, sayLasts, VERDICT_BADGES } from '../counters/counterText';
import type { Translations } from '../../i18n/translations';
import type { Attack, Matchup, Verdict } from '../../utils/buildAdvisor';
import { applyForm, formatBoosts, getStatDelta, NORMAL_FORM, type Foe } from '../../utils/battleForms';
import { formatBattleTermName } from '../../utils/battleTerms';
import { getSwitchPlan, type Ally } from '../../utils/switchIns';
import { OpenCountersContext } from '../../utils/openItem';
import { FormSwitcher } from '../trainer/FormSwitcher';
import { TypeBadge } from '../TypeBadge';
import { Panel } from '../Panel';
import { PartnerWarning } from './PartnerWarning';
import { SwitchBox } from './SwitchBox';

const VERDICTS: Verdict[] = ['good', 'even', 'avoid'];

/** The team member to send against a foe. */
export interface Sender {
  /** Position in the team. */
  member: number;
  name: string;
  sprite: string;
  /** Other members that also do well. */
  others: string[];
}

interface MatchupListProps {
  matchups: Matchup[];
  /** One per matchup when the list is about a whole team. */
  senders?: Sender[];
  /** Whoever can fight; left out where the foe sends out more than one at a time. */
  team?: Ally[];
  trainerId: string;
  trainerName: string;
  /** How many each side has out at a time. */
  size: 1 | 2 | 3;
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

/** One thing to know about the fight, with the numbers behind it in small. */
const Fact: React.FC<{ icon: LucideIcon; color: string; title: string; children?: React.ReactNode }> = ({ icon: Icon, color, title, children }) => (
  <div className="flex items-start gap-2.5">
    <Icon aria-hidden className={`mt-0.5 h-5 w-5 shrink-0 ${color}`} />
    <div className="min-w-0">
      <p className="text-base font-bold leading-snug text-white">{title}</p>
      {children && <div className="text-sm leading-snug text-slate-300">{children}</div>}
    </div>
  </div>
);

export const MatchupList: React.FC<MatchupListProps> = ({
  matchups,
  senders,
  team,
  trainerId,
  trainerName,
  size,
  foes,
  onFoeForms,
  battle,
  t,
}) => {
  const openCounters = useContext(OpenCountersContext);
  const plans = useMemo(
    () => team && matchups.map((m, idx) => getSwitchPlan(team, senders?.[idx].member ?? 0, m.foe, foes)),
    [team, matchups, senders, foes],
  );
  const list = useRef<HTMLUListElement>(null);
  const [opened, setOpened] = useState<number[]>([]);
  /** Height of a card before any box opened, so that the other rows keep theirs. */
  const [rowHeight, setRowHeight] = useState(0);
  const toggle = (slot: number) => {
    if (!opened.length) setRowHeight((list.current?.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0);
    setOpened((now) => (now.includes(slot) ? now.filter((s) => s !== slot) : [...now, slot]));
  };
  /** Foes whose card is unfolded on a phone. Wider screens always show everything. */
  const [unfolded, setUnfolded] = useState<number[]>([]);
  const unhandled = senders ? matchups.filter((m) => m.verdict === 'avoid').map((m) => m.foe.mon.species) : [];

  const formIndex = ({ mon, form }: Foe) => (form ? mon.forms!.indexOf(form) : NORMAL_FORM);
  /** Other forms drop the chosen sets, so the same ones again change nothing. */
  const setForms = (pick: (foe: Foe) => number) => {
    if (foes.some((f) => f.mon.forms && pick(f) !== formIndex(f))) onFoeForms(foes.map((f) => (f.mon.forms ? pick(f) : undefined)));
  };
  const withForms = foes.filter((f) => f.mon.forms?.length);
  const allNormal = withForms.every((f) => !f.form);
  const allSpecial = withForms.every((f) => f.form);

  /** "Earthquake 146–173%" */
  const attack = ({ id, name, damage: { min, max } }: Attack) => (
    <>
      <strong className="font-bold text-slate-100">{name ?? battle.moves[id].name}</strong> <span className="whitespace-nowrap tabular-nums">{t.builds.ofHp(Math.round(min), Math.round(max))}</span>
    </>
  );

  return (
    <Panel as="section" raised className="sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-white">{senders ? t.builds.teamMatchups(trainerName) : t.builds.matchups(trainerName)}</h2>
          {size > 1 && <p className="mt-0.5 text-sm font-semibold text-violet-200">{t.builds.sizeNote(size)}</p>}
          {withForms.length > 0 && <p className="mt-0.5 text-sm text-slate-300">{t.builds.matchupsHint}</p>}
          <p className="mt-0.5 text-sm text-slate-300 md:hidden">{t.builds.matchupsTap}</p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-sm font-bold">
          {VERDICTS.filter((v) => matchups.some((m) => m.verdict === v)).map((v) => (
            <span key={v} className={`rounded-lg px-2.5 py-1 ${VERDICT_BADGES[v]}`}>
              {t.builds.verdicts[v]} {matchups.filter((m) => m.verdict === v).length}
            </span>
          ))}
        </div>
      </div>
      {unhandled.length > 0 && (
        <p className="mb-3 rounded-lg border border-rose-500/30 bg-rose-950/20 px-3 py-2 text-sm leading-relaxed text-rose-200">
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
      <ul
        ref={list}
        style={{ '--row': `${rowHeight}px` } as React.CSSProperties}
        className={`grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3 ${opened.length ? 'md:auto-rows-[minmax(var(--row),auto)]' : 'md:auto-rows-fr'}`}
      >
        {matchups.map(({ foe, verdict, faster, best, worst, opener }, idx) => {
          const { form } = foe;
          const mon = applyForm(foe.mon, form);
          const look = TYPE_LOOKS[mon.types[0] ?? 'normal'];
          const Mark = look.icon;
          const usable = best && best.damage.max > 0 ? best : null;
          const threat = worst && worst.damage.max > 0 ? worst : null;
          const first = opener && opener.damage.max > 0 ? opener : null;
          const sender = senders?.[idx];
          const plan = plans?.[idx];
          const whole = unfolded.includes(foe.slot);
          return (
            <li key={foe.slot} className={`flex flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 shadow-lg ${look.frame}`}>
              <button
                type="button"
                aria-expanded={whole}
                onClick={() => setUnfolded((now) => (whole ? now.filter((x) => x !== foe.slot) : [...now, foe.slot]))}
                className={`flex items-center gap-2 bg-gradient-to-r p-2.5 text-left cursor-pointer md:hidden ${look.band}`}
              >
                <span className="w-18 shrink-0 text-center max-[359px]:w-16">
                  <BigSprite src={mon.sprite} className="mx-auto h-14 w-14" />
                  <span className="mt-0.5 block break-words text-xs font-bold leading-tight text-white">{mon.species}</span>
                </span>
                {sender && <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-slate-200 max-[359px]:hidden" />}
                {sender && <BigSprite src={sender.sprite} className="h-14 w-14 shrink-0 max-[359px]:h-11 max-[359px]:w-11" />}
                <span className="min-w-0 flex-1 text-sm leading-tight text-slate-100">
                  {sender && <strong className="block break-words text-base font-extrabold leading-tight text-white max-[359px]:text-sm">{sender.name}</strong>}
                  <span className="mt-0.5 block break-words">
                    {usable ? (
                      <>
                        {t.builds.use} <strong className="font-bold text-teal-200">{battle.moves[usable.id].name}</strong>
                      </>
                    ) : (
                      t.builds.nothingWorks
                    )}
                  </span>
                  <span className={`mt-1 inline-block rounded-md px-2 py-0.5 text-xs font-bold ${VERDICT_BADGES[verdict]}`}>{t.builds.verdicts[verdict]}</span>
                </span>
                <ChevronDown aria-hidden className={`h-5 w-5 shrink-0 text-white max-[359px]:h-4 max-[359px]:w-4 transition-transform ${whole ? 'rotate-180' : ''}`} />
              </button>
              <div className={`relative flex items-center gap-3 overflow-hidden bg-gradient-to-r p-3 max-md:hidden ${look.band}`}>
                <Mark aria-hidden className={`absolute -bottom-6 -right-4 h-28 w-28 opacity-15 ${look.mark}`} />
                <div className="relative shrink-0 rounded-xl bg-slate-950/50 p-1.5">
                  <BigSprite src={mon.sprite} className="h-20 w-20" />
                </div>
                <div className="relative min-w-0 flex-1">
                  <h3 className="break-words text-lg font-extrabold leading-tight text-white">
                    {mon.species} <span className="whitespace-nowrap text-sm font-semibold text-slate-100">Lv. {mon.level}</span>
                  </h3>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {mon.types.map((type) => (
                      <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                        <TypeBadge type={type} label={t.typeNames[type]} />
                      </span>
                    ))}
                  </div>
                  <span className={`mt-1.5 inline-block rounded-lg px-2.5 py-0.5 text-sm font-bold ${VERDICT_BADGES[verdict]}`}>{t.builds.verdicts[verdict]}</span>
                </div>
              </div>

              {/* The answer, bigger than everything that explains it. */}
              <div className="flex items-center gap-3 border-b border-slate-800 bg-slate-950/50 px-3 py-2.5 max-md:hidden">
                {sender && <BigSprite src={sender.sprite} className="h-14 w-14 shrink-0" />}
                <div className="min-w-0 text-sm leading-snug text-slate-300">
                  {sender && (
                    <p>
                      {t.builds.send} <strong className="break-words text-lg font-extrabold text-white">{sender.name}</strong>
                    </p>
                  )}
                  {usable ? (
                    <p>
                      {t.builds.use} <strong className="break-words text-lg font-extrabold text-teal-200">{battle.moves[usable.id].name}</strong>
                    </p>
                  ) : (
                    <p>{t.builds.nothingWorks}</p>
                  )}
                  <PartnerWarning move={usable?.id} foe={foe} t={t} />
                </div>
              </div>

              <div className={`flex flex-1 flex-col gap-2.5 p-3 ${whole ? '' : 'max-md:hidden'}`}>
                <div className="flex flex-wrap items-center gap-1.5 md:hidden">
                  <span className="mr-1 text-sm font-bold text-white">Lv. {mon.level}</span>
                  {mon.types.map((type) => (
                    <TypeBadge key={type} type={type} label={t.typeNames[type]} />
                  ))}
                </div>
                <div className="md:hidden">
                  <PartnerWarning move={usable?.id} foe={foe} t={t} />
                </div>
                {usable && (
                  <Fact icon={Swords} color="text-emerald-300" title={sayBeats(usable.hits, t)}>
                    {t.builds.ofHp(Math.round(usable.damage.min), Math.round(usable.damage.max))}
                  </Fact>
                )}
                {/* After a Max Move or Z-Move the hit count already includes what follows. */}
                <Fact icon={Shield} color="text-sky-300" title={first || threat ? sayLasts((first ?? threat)!.hits, t) : t.builds.foeNothing}>
                  {first && (
                    <span className="block">
                      {first.turns > 1 ? t.builds.firstTurns(first.turns) : t.builds.once}: {attack(first)}
                    </span>
                  )}
                  {threat && (
                    <span className="block">
                      {first ? t.builds.afterwards : t.builds.foeBest}: {attack(threat)}
                    </span>
                  )}
                </Fact>
                <Fact icon={Gauge} color={faster ? 'text-yellow-300' : 'text-slate-400'} title={faster ? t.builds.faster : t.builds.slower} />
                {sender && sender.others.length > 0 && <p className="text-sm leading-snug text-slate-300">{t.builds.othersToo(sender.others.join(', '))}</p>}

                <div className="mt-auto flex flex-col gap-2.5 pt-1">
                  {foe.mon.forms && (
                    <FormSwitcher
                      forms={foe.mon.forms}
                      selected={formIndex(foe)}
                      onSelect={(next) => setForms((f) => (f.slot === foe.slot ? next : formIndex(f)))}
                      owner={mon.species}
                      t={t}
                    />
                  )}
                  {plan && (
                    <SwitchBox
                      plan={plan}
                      foeName={mon.species}
                      member={sender?.member ?? 0}
                      team={team!}
                      move={usable?.id ?? null}
                      open={opened.includes(foe.slot)}
                      onToggle={() => toggle(foe.slot)}
                      battle={battle}
                      t={t}
                    />
                  )}
                  {form && <p className="text-xs leading-relaxed text-slate-400">{describeForm(foe, t)}</p>}
                  <button
                    type="button"
                    onClick={() => openCounters({ trainerId, slot: foe.slot, form: foe.mon.forms && formIndex(foe) })}
                    aria-label={`${t.counters.open}: ${mon.species}`}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-pink-300/60 bg-pink-300/10 px-3 text-sm font-bold text-pink-100 hover:bg-pink-300/25 cursor-pointer"
                  >
                    <ShieldCheck aria-hidden className="h-4.5 w-4.5 shrink-0" />
                    {t.counters.open}
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
};
