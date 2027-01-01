import React from 'react';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { Accent } from '../accents';
import { BigSprite } from '../BigSprite';
import { Choice } from '../Choices';
import { TypeButtons } from '../TypeButtons';

export interface FormOption {
  id: string;
  text: string;
  types: PokemonType[];
  sprite?: string | null;
  /** What it takes to get this form. */
  needs?: string;
}

interface FormPickerProps {
  options: FormOption[];
  value: string;
  onChange: (id: string) => void;
  accent: Accent;
  /** Shows a picture on each button: that of the form, or this one. */
  picture?: string;
  title?: string;
  className?: string;
  /** Columns when there is a form for each type. */
  typeColumns?: string;
  t: Translations;
}

/** More forms than this only exist as one per type (Arceus, Silvally). */
export const ONE_PER_TYPE = 17;

/** What to call a form. */
export const getFormText = (label: string | undefined, t: Translations) => label?.replace(/-/g, ' ') ?? t.normalForm;

/** The forms of a Pokémon as buttons; nothing for those with a single one. */
export const FormPicker: React.FC<FormPickerProps> = ({ options, value, onChange, accent, picture, title, className = '', typeColumns, t }) => {
  if (options.length < 2) return null;
  const chosen = options.find((o) => o.id === value);
  const label = title ?? t.battleFormLabel;
  return (
    <div className={className}>
      {title && (
        <p aria-hidden className="mb-1.5 text-sm font-bold text-white">
          {title}
        </p>
      )}
      {options.length > ONE_PER_TYPE ? (
        <TypeButtons
          types={options.map((o) => o.types[0])}
          selected={chosen ? [chosen.types[0]] : []}
          onToggle={(type) => onChange(options.find((o) => o.types[0] === type)!.id)}
          label={label}
          className={typeColumns}
          t={t}
        />
      ) : (
        <div role="group" aria-label={label} className={picture === undefined ? 'flex flex-wrap gap-1.5' : 'grid grid-cols-2 gap-2 sm:flex sm:flex-wrap'}>
          {options.map((o) => (
            <Choice key={o.id} active={o.id === value} accent={accent} onClick={() => onChange(o.id)} className={picture === undefined ? 'px-3 py-1.5' : 'grid grid-cols-[auto_1fr] items-center gap-x-2 gap-y-1 py-1 pl-1.5 pr-2 text-left sm:pr-3'}>
              {picture !== undefined && <BigSprite src={o.sprite ?? picture} className="h-11 w-11 shrink-0 sm:h-12 sm:w-12" />}
              <span className="min-w-0 [overflow-wrap:anywhere]">{o.text}</span>
              {/* Across the whole button: names of items are longer than the space beside the picture. */}
              {o.needs && <span className={`col-span-2 block pb-1 pl-1 text-xs font-semibold ${o.id === value ? 'text-slate-800' : 'text-violet-200'}`}>{o.needs}</span>}
            </Choice>
          ))}
        </div>
      )}
    </div>
  );
};
