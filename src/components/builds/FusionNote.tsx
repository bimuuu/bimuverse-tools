import React, { useContext } from 'react';
import { Combine } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import type { Evaluated } from '../../utils/evaluateMember';
import { getFusedOrigins, getFusions } from '../../utils/fusions';
import { OpenFormContext } from '../../utils/openItem';
import { getFormText } from '../pokemon/FormPicker';
import { HintButton } from '../HintButton';

/** Says that the chosen form has to be fused first, with the way to the steps; nothing for other forms. */
export const FusionNote: React.FC<{ evaluated: Pick<Evaluated, 'pokemon' | 'variant' | 'transform'>; t: Translations }> = ({ evaluated: { pokemon, variant, transform }, t }) => {
  const openForm = useContext(OpenFormContext);
  const fusion = transform ? undefined : getFusions(pokemon.dexId).find((f) => f.label === variant.label);
  const origins = transform ? getFusedOrigins(pokemon.dexId, transform.base?.label) : [];
  if (!fusion && !origins.length) return null;
  return (
    <div className="mb-4 flex flex-col gap-2.5 rounded-2xl bg-cyan-500/15 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4">
      <p className="text-sm leading-relaxed text-cyan-50">
        {fusion ? t.fusion.needs(pokemon.name, fusion.partner.name, fusion.item.name) : t.fusion.first(origins.map(({ label }) => getFormText(label, t)))}
      </p>
      <HintButton icon={Combine} text={t.fusion.howTo} onClick={() => openForm({ dexId: pokemon.dexId!, name: pokemon.name }, (fusion ?? transform)!.label)} strong className="shrink-0" />
    </div>
  );
};
