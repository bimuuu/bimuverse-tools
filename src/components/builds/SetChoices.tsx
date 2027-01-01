import React from 'react';
import type { SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { toSetId } from '../../utils/buildAdvisor';
import type { Evaluated } from '../../utils/evaluateMember';
import { getFormWay } from '../../utils/formWays';
import { getFusions } from '../../utils/fusions';
import { getSpecialForms, getTransforms } from '../../utils/specialForms';
import type { BuildOption } from '../../utils/teamAdvisor';
import { Choice } from '../Choices';
import { FormPicker, getFormText } from '../pokemon/FormPicker';

interface FormChoicesProps {
  evaluated: Evaluated;
  onChange: (form: string | undefined) => void;
  className?: string;
  t: Translations;
}

/** Forms to fight in, with the battle-only ones and what they need; nothing for a Pokémon with one form. */
export const FormChoices: React.FC<FormChoicesProps> = ({ evaluated, onChange, className = 'mb-4', t }) => {
  const { pokemon, details, variant, transform } = evaluated;
  const fusions = getFusions(pokemon.dexId);
  const needed = (label?: string) => {
    const way = getFormWay(pokemon.dexId, label);
    return fusions.find((f) => f.label === label)?.item.name ?? (way && 'item' in way ? way.item.name : undefined);
  };
  const options = [
    ...details.forms.map((f) => ({ id: f.label ?? '', text: getFormText(f.label, t), types: f.types, sprite: f.sprite, needs: needed(f.label) })),
    ...getTransforms(getSpecialForms(pokemon.dexId)).map((f) => ({ id: f.label, text: f.label, types: f.types ?? variant.types, sprite: f.sprite, needs: f.item ?? (f.move && t.requiresMove(f.move)) })),
  ];
  const value = (transform ?? variant).label ?? '';
  // A new form drops the chosen set, so pressing the same one again must do nothing.
  return <FormPicker options={options} value={value} onChange={(id) => id !== value && onChange(id || undefined)} accent="teal" picture={pokemon.sprite} title={t.builds.form} className={className} t={t} />;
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
        <Choice key={o.index} active={o === current} accent="teal" onClick={() => o !== current && onChange(o)} className="px-3 py-1.5 text-left">
          {o.build.role ? t.builds.roles[o.build.role] ?? o.build.role : t.builds.customRole}
          {severalFinals && o.build.borrowedFrom && <span className="font-normal"> · {getFinalName(spawns, o.build.borrowedFrom)}</span>}
          {wins && <span className="ml-1.5 text-xs font-normal">({t.builds.winsShort(o.wins, o.matchups.length)})</span>}
        </Choice>
      ))}
    </div>
  );
};
