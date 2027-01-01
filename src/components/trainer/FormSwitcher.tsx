import React from 'react';
import type { BattleForm, BattleFormKind } from '../../types';
import type { Translations } from '../../i18n/translations';
import { NORMAL_FORM } from '../../utils/battleForms';
import type { PowerId } from '../../utils/powers';
import { HowToButton } from '../powers/HowToButton';

const FORM_ACTIVE_STYLES: Record<BattleFormKind, string> = {
  mega: 'border-violet-500/70 bg-violet-500/20 text-violet-200',
  dynamax: 'border-rose-500/70 bg-rose-500/20 text-rose-200',
  gmax: 'border-rose-500/70 bg-rose-500/20 text-rose-200',
  tera: 'border-cyan-500/70 bg-cyan-500/20 text-cyan-200',
  zmove: 'border-amber-500/70 bg-amber-500/20 text-amber-200',
};

const POWER_OF: Record<BattleFormKind, PowerId> = { mega: 'mega', dynamax: 'dynamax', gmax: 'dynamax', tera: 'tera', zmove: 'zmove' };

const buttonClass = (activeClass: string | null) =>
  `min-h-10 sm:min-h-8 rounded-md border px-2.5 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
    activeClass ?? 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-600 hover:text-white'
  }`;

interface FormSwitcherProps {
  forms: BattleForm[];
  /** Index into `forms`, or NORMAL_FORM. */
  selected: number;
  onSelect: (index: number) => void;
  /** Read out before the group's name, for lists with several switchers. */
  owner?: string;
  t: Translations;
}

/** Mega / Dynamax / Tera / Z-Move buttons for a trainer's Pokémon, and where to read about the chosen one. */
export const FormSwitcher: React.FC<FormSwitcherProps> = ({ forms, selected, onSelect, owner, t }) => (
  <div
    role="group"
    aria-label={owner ? `${owner}: ${t.battleFormLabel}` : t.battleFormLabel}
    className="flex flex-wrap content-start gap-1.5"
  >
    <button
      type="button"
      aria-pressed={!forms[selected]}
      onClick={() => onSelect(NORMAL_FORM)}
      className={buttonClass(forms[selected] ? null : 'border-slate-500 bg-slate-700/60 text-white')}
    >
      {t.normalForm}
    </button>
    {forms.map((form, idx) => (
      <button
        key={form.kind}
        type="button"
        aria-pressed={idx === selected}
        onClick={() => onSelect(idx)}
        className={buttonClass(idx === selected ? FORM_ACTIVE_STYLES[form.kind] : null)}
      >
        {form.label}
        {form.kind === 'tera' && form.types && ` ${t.typeNames[form.types[0]]}`}
      </button>
    ))}
    {forms[selected] && <HowToButton power={POWER_OF[forms[selected].kind]} className="-my-1 basis-full" t={t} />}
  </div>
);
