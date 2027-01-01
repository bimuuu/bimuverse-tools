import React, { useState } from 'react';
import { BedDouble, BookOpenCheck, ChevronDown, CloudMoon, Droplet, Fish, Footprints, Heart, HeartHandshake, LightbulbOff, Moon, SlidersHorizontal, Smile, Swords, Timer, TreePine, Zap, type LucideIcon } from 'lucide-react';
import type { CatchHp, CatchSelection, CatchStatus, CatchingData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { CATCH_HP, CATCH_STATUS, DEFAULT_LEVEL, toggleCondition, type PlaceCondition } from '../../utils/catching';
import { BasicsTopicButton } from '../basics/BasicsButton';
import { Choice } from '../Choices';
import { ClearButton } from '../ClearButton';
import { FilterGroup } from '../FilterParts';
import { ItemIcon } from '../items/ItemIcon';
import { ToggleCard } from '../ToggleCard';

interface SituationPickerProps {
  selection: CatchSelection;
  onChange: (selection: CatchSelection) => void;
  /** Those that can apply to the Pokémon. */
  conditions: PlaceCondition[];
  meal: CatchingData['meal'];
  t: Translations;
}

/** How full the bar is, and its colour in the game. */
const HP_BARS: Record<CatchHp, string> = { full: 'w-full bg-emerald-400', half: 'w-1/2 bg-yellow-300', low: 'w-1/5 bg-red-400', one: 'w-[4%] bg-red-400' };
const STATUS_LOOKS: Record<CatchStatus, [LucideIcon, string]> = { none: [Smile, 'text-slate-200'], weak: [Zap, 'text-yellow-300'], sleep: [BedDouble, 'text-violet-300'] };
const CONDITION_LOOKS: Record<PlaceCondition, [LucideIcon, string]> = {
  late: [Timer, 'text-orange-300'],
  dim: [CloudMoon, 'text-indigo-300'],
  dark: [LightbulbOff, 'text-slate-300'],
  water: [Droplet, 'text-sky-300'],
  wilds: [TreePine, 'text-green-300'],
  moon: [Moon, 'text-yellow-200'],
  fished: [Fish, 'text-cyan-300'],
  caught: [BookOpenCheck, 'text-emerald-300'],
  mate: [Heart, 'text-pink-300'],
  twin: [HeartHandshake, 'text-pink-300'],
};

/** Keeps what is typed; an empty or wrong level counts as not set. */
const LevelField: React.FC<{ id: string; label: string; value: number | undefined; empty: number; onChange: (value: number | undefined) => void }> = ({ id, label, value, empty, onChange }) => {
  const [text, setText] = useState(value ? String(value) : '');
  // Follows Back and the clear button.
  const shown = (Number(text) || undefined) === value ? text : value ? String(value) : '';
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-white">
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
        className="h-11 w-full rounded-xl border-2 border-slate-700 bg-slate-950 px-3 text-base font-bold tabular-nums text-white placeholder-slate-400 outline-none transition-colors focus:border-red-300"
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

  const choice = (key: string, [Icon, color]: [LucideIcon, string], text: string, active: boolean, onClick: () => void, side = false) => (
    <Choice key={key} active={active} accent="red" onClick={onClick} className={`flex items-center gap-1.5 px-2 py-2 ${side ? 'text-left' : 'flex-col justify-center text-center'}`}>
      <Icon aria-hidden className={`h-5 w-5 shrink-0 ${active ? '' : color}`} />
      <span className="min-w-0">{text}</span>
    </Choice>
  );
  const set = [s.level && `${c.level}: ${s.level}`, s.own && `${c.ownLevel}: ${s.own}`, ...conditions.filter((id) => s.on?.includes(id)).map((id) => c.conditions[id])].filter(Boolean);

  return (
    <div className="mt-4 flex flex-col gap-4">
      <FilterGroup title={c.hpLabel}>
        <div role="group" aria-label={c.hpLabel} className="grid grid-cols-4 gap-1.5">
          {CATCH_HP.map((hp) => (
            <Choice key={hp} active={(s.hp ?? 'full') === hp} accent="red" onClick={() => onChange({ ...s, hp: hp === 'full' ? undefined : hp })} className="px-2 py-2">
              {c.hp[hp]}
              <span aria-hidden className="mt-1.5 block h-2 overflow-hidden rounded-full bg-slate-950">
                <span className={`block h-full ${HP_BARS[hp]}`} />
              </span>
            </Choice>
          ))}
        </div>
      </FilterGroup>
      <FilterGroup title={c.statusLabel}>
        <div role="group" aria-label={c.statusLabel} className="grid grid-cols-3 gap-1.5">
          {CATCH_STATUS.map((id) => choice(id, STATUS_LOOKS[id], c.status[id], (s.status ?? 'none') === id, () => onChange({ ...s, status: id === 'none' ? undefined : id })))}
        </div>
        <BasicsTopicButton topic="status" text={c.statusHow} className="mt-1" t={t} />
      </FilterGroup>
      <FilterGroup title={c.whereLabel}>
        <div role="group" aria-label={c.whereLabel} className="grid grid-cols-2 gap-1.5">
          {choice('in', [Swords, 'text-orange-300'], c.inBattle, !s.out, () => onChange({ ...s, out: undefined }), true)}
          {choice('out', [Footprints, 'text-lime-300'], c.outBattle, Boolean(s.out), () => onChange({ ...s, out: true }), true)}
        </div>
      </FilterGroup>
      <ToggleCard
        on={Boolean(s.on?.includes('meal'))}
        picture={<ItemIcon id={meal.id} className="h-11 w-11" />}
        label={c.meal}
        note={`${meal.name} (×${meal.x})`}
        accent="red"
        onToggle={() => onChange(toggleCondition(s, 'meal'))}
      />
      <div className={`rounded-xl border-2 ${set.length ? 'border-red-300 bg-red-300/10' : 'border-slate-700 bg-slate-800/60'}`}>
        <button type="button" aria-expanded={open} aria-controls="catch-more" onClick={() => setOpen(!open)} className="flex min-h-14 w-full items-center gap-3 px-2.5 py-2 text-left cursor-pointer">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-red-300 text-slate-950">
            <SlidersHorizontal aria-hidden className="h-5.5 w-5.5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-bold leading-tight text-white">{c.more}</span>
            <span className={`mt-0.5 block text-[13px] leading-snug ${set.length ? 'font-semibold text-white' : 'text-slate-300'}`}>{set.length ? set.join(' · ') : c.moreHint}</span>
          </span>
          <ChevronDown aria-hidden className={`h-5 w-5 shrink-0 text-slate-300 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <div id="catch-more" className="flex flex-col gap-3 px-2.5 pb-3 pt-1">
            <div className="grid grid-cols-2 items-end gap-3">
              <LevelField id="catch-level" label={c.level} value={s.level} empty={DEFAULT_LEVEL} onChange={(value) => onChange({ ...s, level: value })} />
              <LevelField id="catch-own" label={c.ownLevel} value={s.own} empty={level} onChange={(own) => onChange({ ...s, own })} />
            </div>
            <div role="group" aria-label={c.more} className="grid grid-cols-2 gap-1.5">
              {conditions.map((id) => choice(id, CONDITION_LOOKS[id], c.conditions[id], Boolean(s.on?.includes(id)), () => onChange(toggleCondition(s, id)), true))}
            </div>
          </div>
        )}
      </div>
      {changed && (
        <ClearButton onClick={() => onChange({ dexId: s.dexId, form: s.form })} className="w-fit">
          {c.reset}
        </ClearButton>
      )}
    </div>
  );
};
