import React from 'react';
import type { SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { toSetId } from '../../utils/buildAdvisor';
import type { Evaluated } from '../../utils/evaluateMember';
import { getSpecialForms, getTransforms } from '../../utils/specialForms';
import type { BuildOption } from '../../utils/teamAdvisor';
import { BigSprite } from '../BigSprite';
import { FilterSelect } from '../FilterSelect';

/** More forms than this (Arceus, Silvally) go in a dropdown instead of buttons. */
const MAX_FORM_BUTTONS = 8;

const getFormChoices = ({ pokemon, details, variant, transform }: Evaluated, t: Translations) => [
  ...details.forms.map((f) => ({
    label: f.label,
    text: f.label ? f.label.replace(/-/g, ' ') : t.normalForm,
    sprite: f.sprite,
    selected: !transform && f === variant,
    needs: undefined as string | undefined,
  })),
  ...getTransforms(getSpecialForms(pokemon.dexId)).map((f) => ({
    label: f.label as string | undefined,
    text: f.label,
    sprite: f.sprite,
    selected: f === transform,
    needs: f.item ?? (f.move && t.requiresMove(f.move)),
  })),
];

interface FormChoicesProps {
  evaluated: Evaluated;
  onChange: (form: string | undefined) => void;
  t: Translations;
}

/** Dropdown for a Pokémon with many forms; nothing for the others. */
export const FormSelect: React.FC<FormChoicesProps> = ({ evaluated, onChange, t }) => {
  const choices = getFormChoices(evaluated, t);
  if (choices.length <= MAX_FORM_BUTTONS) return null;
  return (
    <div className="relative w-full sm:w-52">
      <FilterSelect
        id="builds-form"
        label={t.builds.form}
        value={choices.find((c) => c.selected)?.label ?? ''}
        onChange={(v) => onChange(v || undefined)}
        options={choices.filter((c) => c.label).map((c) => ({ value: c.label!, label: c.text }))}
        allLabel={choices.some((c) => !c.label) ? t.normalForm : undefined}
        accent="teal"
      />
    </div>
  );
};

/** Buttons for a Pokémon with a few forms; nothing for the others. */
export const FormButtons: React.FC<FormChoicesProps> = ({ evaluated, onChange, t }) => {
  const choices = getFormChoices(evaluated, t);
  if (choices.length < 2 || choices.length > MAX_FORM_BUTTONS) return null;
  return (
    <div className="mb-4">
      <p id="builds-forms-label" className="mb-2 text-sm font-semibold text-slate-200">
        {t.builds.form}
      </p>
      <div role="group" aria-labelledby="builds-forms-label" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {choices.map((c) => (
          <button
            key={c.label ?? ''}
            type="button"
            aria-pressed={c.selected}
            onClick={() => onChange(c.label)}
            className={`flex min-h-12 items-center gap-2 rounded-xl border py-1 pl-1.5 pr-2 text-left text-xs font-semibold transition-colors sm:pr-3 sm:text-sm cursor-pointer ${
              c.selected
                ? 'border-teal-500/70 bg-teal-500/20 text-teal-100'
                : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600 hover:text-white'
            }`}
          >
            <BigSprite src={c.sprite ?? evaluated.pokemon.sprite} className="h-11 w-11 shrink-0 sm:h-12 sm:w-12" />
            <span className="min-w-0 leading-tight [overflow-wrap:anywhere]">
              {c.text}
              {c.needs && <span className="mt-0.5 block text-[12px] font-normal text-violet-200">{c.needs}</span>}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

/** Name of the final evolution a set was made for; ids of regional forms end with the region. */
export const getFinalName = (spawns: SpawnEntry[], id: string) =>
  spawns.filter((s) => id.startsWith(toSetId(s.name))).sort((x, y) => y.name.length - x.name.length)[0]?.name ?? id;

interface SetButtonsProps {
  options: BuildOption[];
  current: BuildOption;
  onChange: (option: BuildOption) => void;
  spawns: SpawnEntry[];
  /** An opponent is chosen: tell how many each set beats. */
  wins?: boolean;
  t: Translations;
}

export const SetButtons: React.FC<SetButtonsProps> = ({ options, current, onChange, spawns, wins, t }) => {
  // Eevee can become several Pokémon, so its buttons name the evolution too.
  const severalFinals = new Set(options.map((o) => o.build.borrowedFrom)).size > 1;
  return (
    <div role="group" aria-label={t.builds.setLabel} className="mb-3 flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.index}
          type="button"
          aria-pressed={o === current}
          onClick={() => onChange(o)}
          className={`min-h-9 rounded-lg border px-3 py-1 text-left text-sm font-semibold cursor-pointer ${
            o === current
              ? 'border-teal-500/70 bg-teal-500/20 text-teal-100'
              : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-600 hover:text-white'
          }`}
        >
          {o.build.role ? t.builds.roles[o.build.role] ?? o.build.role : t.builds.customRole}
          {severalFinals && o.build.borrowedFrom && <span className="font-normal"> · {getFinalName(spawns, o.build.borrowedFrom)}</span>}
          {wins && <span className="ml-1.5 text-xs font-normal">({t.builds.winsShort(o.wins, o.matchups.length)})</span>}
        </button>
      ))}
    </div>
  );
};
