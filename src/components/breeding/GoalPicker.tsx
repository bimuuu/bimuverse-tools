import React from 'react';
import { Check } from 'lucide-react';
import type { BaseStats, BattleData, BreedingSelection } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getUsefulIvs, MAX_MOVES, STATS, type BreedingPlan } from '../../utils/breeding';
import { NATURES } from '../../utils/damage';
import { FilterSelect } from '../FilterSelect';

interface GoalPickerProps {
  plan: BreedingPlan;
  selection: BreedingSelection;
  onChange: (change: Partial<BreedingSelection>) => void;
  battle: BattleData;
  t: Translations;
}

const chipClass = (on: boolean) =>
  `min-h-9 rounded-lg border px-2.5 text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
    on ? 'border-orange-400/70 bg-orange-400/20 text-orange-100' : 'border-slate-700 bg-slate-950/60 text-slate-300 enabled:hover:border-slate-500 enabled:hover:text-white'
  }`;

const Goal: React.FC<{ on: boolean; label: string; note: string; disabled?: boolean; onToggle: () => void; children?: React.ReactNode }> = ({ on, label, note, disabled, onToggle, children }) => (
  <div className={`rounded-xl border p-3 ${on ? 'border-orange-400/50 bg-orange-400/5' : 'border-slate-800 bg-slate-950/50'}`}>
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onToggle}
      className="flex min-h-9 w-full items-center gap-2.5 text-left cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${on ? 'border-orange-400 bg-orange-400 text-slate-950' : 'border-slate-600'}`}>
        {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-white">{label}</span>
        <span className="block text-xs text-slate-400">{note}</span>
      </span>
    </button>
    {on && children && <div className="mt-3">{children}</div>}
  </div>
);

export const GoalPicker: React.FC<GoalPickerProps> = ({ plan, selection, onChange, battle, t }) => {
  const b = t.breeding;
  const { ivs = [], nature, hidden = false, moves = [], shiny = false, foreign = false } = selection;
  const [movesOpen, setMovesOpen] = React.useState(moves.length > 0);
  const toggleIv = (key: keyof BaseStats) => {
    const next = STATS.filter((k) => (k === key ? !ivs.includes(k) : ivs.includes(k)));
    onChange({ ivs: next.length ? next : undefined });
  };
  const toggleMove = (id: string) => {
    const next = moves.includes(id) ? moves.filter((m) => m !== id) : [...moves, id];
    onChange({ moves: next.length ? next : undefined });
  };
  const natures = Object.entries(NATURES)
    .filter(([, n]) => n.up)
    .map(([value, { name, up, down }]) => ({ value, label: `${name} (+${t.statLabels[up!]} −${t.statLabels[down!]})`, group: `+${t.statLabels[up!]}` }));
  const hasMoves = plan.eggMoves.length > 0;
  const showMoves = hasMoves && movesOpen;

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
      <h2 className="text-base font-bold text-white">{b.goals}</h2>
      <p className="mt-0.5 text-xs text-slate-400">{b.goalsHint}</p>
      <div className="mt-3 grid grid-cols-1 items-start gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <Goal on={ivs.length > 0} label={b.iv} note={b.ivNote} onToggle={() => onChange({ ivs: ivs.length ? undefined : getUsefulIvs(plan.entry) })}>
          <div role="group" aria-label={b.iv} className="grid grid-cols-3 gap-1.5">
            {STATS.map((key) => (
              <button key={key} type="button" aria-pressed={ivs.includes(key)} onClick={() => toggleIv(key)} className={chipClass(ivs.includes(key))}>
                {t.statLabels[key]}
              </button>
            ))}
          </div>
        </Goal>
        <Goal on={Boolean(nature)} label={b.nature} note={b.natureNote} onToggle={() => onChange({ nature: nature ? undefined : 'adamant' })}>
          <FilterSelect id="breeding-nature" label={b.natureChoose} value={nature ?? ''} onChange={(value) => onChange({ nature: value })} options={natures} accent="orange" />
        </Goal>
        <Goal
          on={hidden && Boolean(plan.hidden)}
          label={b.parts.hidden}
          note={plan.hidden ? battle.abilities[plan.hidden.id]?.name ?? plan.hidden.id : b.noHidden}
          disabled={!plan.hidden}
          onToggle={() => onChange({ hidden: !hidden || undefined })}
        />
        <Goal on={shiny} label="Shiny" note={b.shinyNote} onToggle={() => onChange({ shiny: !shiny || undefined })}>
          <label className="flex min-h-9 items-center gap-2 text-xs text-slate-200 cursor-pointer">
            <input type="checkbox" checked={foreign} onChange={(e) => onChange({ foreign: e.target.checked || undefined })} className="h-4 w-4 accent-orange-400" />
            {b.foreign}
          </label>
        </Goal>
        <div className="sm:col-span-2">
          <Goal
            on={showMoves}
            label="Egg Move"
            note={hasMoves ? b.movesNote(moves.length, MAX_MOVES) : b.noMoves}
            disabled={!hasMoves}
            onToggle={() => {
              if (showMoves) onChange({ moves: undefined });
              setMovesOpen(!showMoves);
            }}
          >
            <div role="group" aria-label="Egg Move" className="flex flex-wrap gap-1.5">
              {plan.eggMoves.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={moves.includes(id)}
                  disabled={!moves.includes(id) && moves.length >= MAX_MOVES}
                  onClick={() => toggleMove(id)}
                  className={chipClass(moves.includes(id))}
                >
                  {battle.moves[id]?.name ?? id}
                </button>
              ))}
            </div>
          </Goal>
        </div>
      </div>
    </section>
  );
};
