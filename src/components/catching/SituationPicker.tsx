import React, { useState } from 'react';
import type { CatchSelection, CatchingData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { CATCH_HP, CATCH_STATUS, DEFAULT_LEVEL, toggleCondition, type PlaceCondition } from '../../utils/catching';

interface SituationPickerProps {
  selection: CatchSelection;
  onChange: (selection: CatchSelection) => void;
  /** Those that can apply to the Pokémon. */
  conditions: PlaceCondition[];
  meal: CatchingData['meal'];
  t: Translations;
}

const Choice: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`min-h-10 rounded-xl border px-2.5 py-1.5 text-[13px] font-semibold leading-tight transition-colors cursor-pointer ${
      active ? 'border-red-400 bg-red-400/15 text-red-100' : 'border-slate-700/80 bg-slate-950/60 text-slate-200 hover:border-red-400/60 hover:text-white'
    }`}
  >
    {children}
  </button>
);

const Row: React.FC<{ label: string; className: string; children: React.ReactNode }> = ({ label, className, children }) => (
  <div role="group" aria-label={label}>
    <p className="mb-1 text-[12px] font-medium text-slate-400">{label}</p>
    <div className={className}>{children}</div>
  </div>
);

/** Keeps what is typed; an empty or wrong level counts as not set. */
const LevelField: React.FC<{ id: string; label: string; value: number | undefined; empty: number; onChange: (value: number | undefined) => void }> = ({ id, label, value, empty, onChange }) => {
  const [text, setText] = useState(value ? String(value) : '');
  // Follows Back and the clear button.
  const shown = (Number(text) || undefined) === value ? text : value ? String(value) : '';
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[12px] font-medium text-slate-400">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={String(empty)}
        value={shown}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, 3);
          const next = digits ? String(Math.min(100, Math.max(1, Number(digits)))) : '';
          setText(next);
          onChange(next ? Number(next) : undefined);
        }}
        className="min-h-10 w-full rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-red-400"
      />
    </div>
  );
};

export const SituationPicker: React.FC<SituationPickerProps> = ({ selection: s, onChange, conditions, meal, t }) => {
  const c = t.catching;
  const more = (s.on ?? []).filter((x) => x !== 'meal').length + Number(Boolean(s.level)) + Number(Boolean(s.own));
  const changed = Boolean(more || s.hp || s.status || s.out || s.on?.length);
  const level = s.level ?? DEFAULT_LEVEL;
  const [open, setOpen] = useState(more > 0);

  return (
    <div className="mt-4 flex flex-col gap-3">
      <Row label={c.hpLabel} className="grid grid-cols-4 gap-1.5">
        {CATCH_HP.map((hp) => (
          <Choice key={hp} active={(s.hp ?? 'full') === hp} onClick={() => onChange({ ...s, hp: hp === 'full' ? undefined : hp })}>
            {c.hp[hp]}
          </Choice>
        ))}
      </Row>
      <Row label={c.statusLabel} className="grid grid-cols-3 gap-1.5">
        {CATCH_STATUS.map((status) => (
          <Choice key={status} active={(s.status ?? 'none') === status} onClick={() => onChange({ ...s, status: status === 'none' ? undefined : status })}>
            {c.status[status]}
          </Choice>
        ))}
      </Row>
      <Row label={c.whereLabel} className="grid grid-cols-2 gap-1.5">
        <Choice active={!s.out} onClick={() => onChange({ ...s, out: undefined })}>
          {c.inBattle}
        </Choice>
        <Choice active={Boolean(s.out)} onClick={() => onChange({ ...s, out: true })}>
          {c.outBattle}
        </Choice>
      </Row>
      <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="rounded-xl border border-slate-800 bg-slate-950/40 px-3">
        <summary className="flex min-h-10 cursor-pointer items-center text-sm font-semibold text-slate-200">
          {c.more}
          {more > 0 && <span className="ml-2 rounded-md bg-red-400 px-1.5 text-xs text-slate-950">{more}</span>}
        </summary>
        <div className="flex flex-col gap-3 pb-3">
          <div className="grid grid-cols-2 gap-3">
            <LevelField id="catch-level" label={c.level} value={s.level} empty={DEFAULT_LEVEL} onChange={(value) => onChange({ ...s, level: value })} />
            <LevelField id="catch-own" label={c.ownLevel} value={s.own} empty={level} onChange={(own) => onChange({ ...s, own })} />
          </div>
          <div role="group" aria-label={c.more} className="flex flex-wrap gap-1.5">
            {conditions.map((id) => (
              <Choice key={id} active={Boolean(s.on?.includes(id))} onClick={() => onChange(toggleCondition(s, id))}>
                {c.conditions[id]}
              </Choice>
            ))}
          </div>
        </div>
      </details>
      <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm text-slate-200">
        <input type="checkbox" checked={Boolean(s.on?.includes('meal'))} onChange={() => onChange(toggleCondition(s, 'meal'))} className="h-4 w-4 shrink-0 accent-red-400" />
        {c.meal(meal.name, meal.x)}
      </label>
      {changed && (
        <button
          type="button"
          onClick={() => onChange({ dexId: s.dexId, form: s.form })}
          className="min-h-10 w-fit rounded-lg border border-slate-700 bg-slate-800/80 px-3 text-xs font-semibold text-slate-200 hover:border-rose-500/50 hover:text-rose-200 cursor-pointer sm:min-h-8"
        >
          {c.reset}
        </button>
      )}
    </div>
  );
};
