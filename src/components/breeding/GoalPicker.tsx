import React, { useState } from 'react';
import { Check, Dna, Leaf, ScrollText, Sparkles, Star, Wand2, type LucideIcon } from 'lucide-react';
import type { BaseStats, BattleData, BreedingSelection } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getUsefulIvs, MAX_MOVES, STATS, type BreedingPlan } from '../../utils/breeding';
import { NATURES } from '../../utils/damage';
import type { UpgradeStat } from '../../utils/upgrade';
import { TYPE_LOOKS } from '../cardLooks';
import { Choice } from '../Choices';
import { findNature, NaturePicker, type NatureUp } from '../NaturePicker';
import { ClearButton } from '../ClearButton';

export type SetGoals = Pick<BreedingSelection, 'ivs' | 'nature' | 'hidden' | 'moves'>;
export interface GoalSet {
  name: string;
  goals: SetGoals;
}

interface GoalPickerProps {
  plan: BreedingPlan;
  selection: BreedingSelection;
  onChange: (change: Partial<BreedingSelection>) => void;
  /** What the recommended sets ask for; null while loading. */
  sets: GoalSet[] | null;
  battle: BattleData;
  t: Translations;
}

const sameGoals = (a: SetGoals, b: SetGoals) =>
  a.nature === b.nature && Boolean(a.hidden) === Boolean(b.hidden) && String(a.ivs ?? '') === String(b.ivs ?? '') && [...(a.moves ?? [])].sort().join() === [...(b.moves ?? [])].sort().join();

interface GoalProps {
  on: boolean;
  icon: LucideIcon;
  /** Background of the icon. */
  tile: string;
  label: string;
  note: string;
  disabled?: boolean;
  onToggle: () => void;
  children?: React.ReactNode;
}

const Goal: React.FC<GoalProps> = ({ on, icon: Icon, tile, label, note, disabled, onToggle, children }) => (
  <div className={`rounded-xl border-2 ${on ? 'border-orange-300 bg-orange-300/10' : 'border-slate-700 bg-slate-800/60'} ${disabled ? 'opacity-50' : ''}`}>
    <button type="button" aria-pressed={on} disabled={disabled} onClick={onToggle} className="flex min-h-14 w-full items-center gap-3 px-2.5 py-2 text-left cursor-pointer disabled:cursor-default">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-950 ${tile}`}>
        <Icon aria-hidden className="h-5.5 w-5.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-bold leading-tight text-white">{label}</span>
        <span className={`mt-0.5 block text-[13px] leading-snug ${on ? 'font-semibold text-orange-100' : 'text-slate-300'}`}>{note}</span>
      </span>
      <span aria-hidden className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 ${on ? 'border-orange-300 bg-orange-300 text-slate-950' : 'border-slate-500'}`}>
        {on && <Check className="h-4.5 w-4.5" strokeWidth={3} />}
      </span>
    </button>
    {on && children && <div className="px-2.5 pb-3 pt-1">{children}</div>}
  </div>
);

/** What the egg should have: a recommended set in one press, or each wish by itself. */
export const GoalPicker: React.FC<GoalPickerProps> = ({ plan, selection, onChange, sets, battle, t }) => {
  const b = t.breeding;
  const { ivs = [], nature, hidden = false, moves = [], shiny = false, foreign = false } = selection;
  const [movesOpen, setMovesOpen] = useState(false);
  const [natureOpen, setNatureOpen] = useState(false);
  /** Stat to raise, until the one to lower is chosen too. */
  const [pendingUp, setPendingUp] = useState<NatureUp>('');

  const chosen = nature ? NATURES[nature] : undefined;
  const statName = (key: keyof BaseStats) => t.training.stats[key as keyof typeof t.training.stats];
  const showNature = Boolean(nature) || natureOpen;
  const hasMoves = plan.eggMoves.length > 0;
  const showMoves = hasMoves && (movesOpen || moves.length > 0);
  const hiddenName = plan.hidden && (battle.abilities[plan.hidden.id]?.name ?? plan.hidden.id);
  const moveName = (id: string) => battle.moves[id]?.name ?? id;

  const closeAll = () => {
    setMovesOpen(false);
    setNatureOpen(false);
    setPendingUp('');
  };
  const toggleIv = (key: keyof BaseStats) => {
    const next = STATS.filter((k) => (k === key ? !ivs.includes(k) : ivs.includes(k)));
    onChange({ ivs: next.length ? next : undefined });
  };
  const toggleMove = (id: string) => {
    const next = moves.includes(id) ? moves.filter((m) => m !== id) : [...moves, id];
    setMovesOpen(true);
    onChange({ moves: next.length ? next : undefined });
  };
  const setDescription = ({ nature: wanted, hidden: needsHidden, moves: learned = [] }: SetGoals) =>
    [wanted && NATURES[wanted].name, needsHidden && hiddenName, ...learned.map(moveName)].filter(Boolean).join(' · ');

  return (
    <div>
      <div className="flex min-h-10 items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-white">{b.goals}</h2>
        {(ivs.length > 0 || nature || hidden || moves.length > 0 || shiny) && (
          <ClearButton
            compact
            onClick={() => {
              closeAll();
              onChange({ ivs: undefined, nature: undefined, hidden: undefined, moves: undefined, shiny: undefined, foreign: undefined });
            }}
          >
            {b.clearGoals}
          </ClearButton>
        )}
      </div>

      {sets === null ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-3 h-28 animate-pulse rounded-xl bg-slate-800/60" />
      ) : (
        sets.length > 0 && (
          <div className="mt-2">
            <h3 className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-white">
              <Wand2 aria-hidden className="h-4 w-4 shrink-0 text-teal-300" />
              {b.setsTitle}
            </h3>
            <div role="group" aria-label={b.setsTitle} className="grid gap-1.5 sm:grid-cols-2">
              {sets.map((set) => {
                const on = sameGoals(set.goals, selection);
                return (
                  <Choice
                    key={set.name + JSON.stringify(set.goals)}
                    active={on}
                    accent="teal"
                    onClick={() => {
                      closeAll();
                      onChange(set.goals);
                    }}
                    className="px-3 py-2 text-left"
                  >
                    <span className="block text-sm">{set.name}</span>
                    <span className={`mt-0.5 block text-xs font-semibold ${on ? 'text-slate-800' : 'text-slate-300'}`}>{setDescription(set.goals)}</span>
                  </Choice>
                );
              })}
            </div>
            <h3 className="mb-1.5 mt-4 text-sm font-bold text-white">{b.ownGoals}</h3>
          </div>
        )
      )}

      <div className="mt-1.5 flex flex-col gap-2">
        <Goal
          on={ivs.length > 0}
          icon={Dna}
          tile="bg-sky-300"
          label={b.iv}
          note={b.ivNote}
          onToggle={() => onChange({ ivs: ivs.length ? undefined : getUsefulIvs(plan.entry) })}
        >
          <div role="group" aria-label={b.iv} className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6">
            {STATS.map((key) => (
              <Choice key={key} active={ivs.includes(key)} accent="orange" onClick={() => toggleIv(key)} className="px-1 py-1.5">
                {statName(key)}
              </Choice>
            ))}
          </div>
        </Goal>
        <Goal
          on={showNature}
          icon={Leaf}
          tile="bg-emerald-300"
          label={b.nature}
          note={chosen ? `${chosen.name}: ${statName(chosen.up!)} +10%, ${statName(chosen.down!)} −10%` : b.natureNote}
          onToggle={() => {
            if (nature) onChange({ nature: undefined });
            setPendingUp('');
            setNatureOpen(!showNature);
          }}
        >
          <NaturePicker
            up={(chosen?.up as NatureUp) ?? pendingUp}
            down={(chosen?.down as UpgradeStat) ?? ''}
            onChange={(up, down) => {
              setNatureOpen(true);
              setPendingUp(up);
              const next = findNature(up, down)?.name.toLowerCase();
              if (next !== nature) onChange({ nature: next });
            }}
            t={t}
          />
        </Goal>
        <Goal
          on={hidden && Boolean(plan.hidden)}
          icon={Sparkles}
          tile="bg-violet-300"
          label={b.parts.hidden}
          note={hiddenName ?? b.noHidden}
          disabled={!plan.hidden}
          onToggle={() => onChange({ hidden: !hidden || undefined })}
        />
        <Goal
          on={showMoves}
          icon={ScrollText}
          tile="bg-amber-300"
          label="Egg Move"
          note={!hasMoves ? b.noMoves : moves.length ? moves.map(moveName).join(', ') : b.movesNote(MAX_MOVES)}
          disabled={!hasMoves}
          onToggle={() => {
            if (moves.length) onChange({ moves: undefined });
            setMovesOpen(!showMoves);
          }}
        >
          <div role="group" aria-label="Egg Move" className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {plan.eggMoves.map((id) => {
              const on = moves.includes(id);
              const look = TYPE_LOOKS[battle.moves[id]?.type ?? 'normal'];
              return (
                <Choice key={id} active={on} accent="orange" disabled={!on && moves.length >= MAX_MOVES} onClick={() => toggleMove(id)} className="flex items-center gap-1.5 px-2 py-1.5 text-left">
                  <look.icon aria-hidden className={`h-4 w-4 shrink-0 ${on ? '' : look.mark}`} />
                  <span className="min-w-0 break-words">{moveName(id)}</span>
                </Choice>
              );
            })}
          </div>
        </Goal>
        <Goal on={shiny} icon={Star} tile="bg-yellow-300" label="Shiny" note={b.shinyNote} onToggle={() => onChange({ shiny: !shiny || undefined, foreign: undefined })}>
          <p className="mb-1.5 text-sm font-bold text-white">{b.owners}</p>
          <div role="group" aria-label={b.owners} className="grid grid-cols-2 gap-1.5">
            {[false, true].map((two) => (
              <Choice key={String(two)} active={foreign === two} accent="orange" onClick={() => onChange({ foreign: two || undefined })} className="px-2 py-1.5">
                {two ? b.twoOwners : b.oneOwner}
              </Choice>
            ))}
          </div>
        </Goal>
      </div>
    </div>
  );
};
