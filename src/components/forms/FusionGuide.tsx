import React, { useContext } from 'react';
import { Combine, PackageSearch, Plus } from 'lucide-react';
import type { Fusion } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getFormName } from '../../utils/formNames';
import { OpenItemContext } from '../../utils/openItem';
import { ItemIcon } from '../items/ItemIcon';
import { HintButton } from '../HintButton';
import { PokemonSprite } from '../TypeBadge';

const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

interface FusionGuideProps {
  fusion: Fusion;
  /** The Pokémon the form is of, before it is fused. */
  pokemon: { name: string; dexId: number };
  t: Translations;
}

/** What makes a fused form, in the order the item is used. */
export const FusionGuide: React.FC<FusionGuideProps> = ({ fusion: { label, item, partner }, pokemon, t }) => {
  const f = t.fusion;
  const openItem = useContext(OpenItemContext);
  const parts = [
    { name: partner.name, icon: <PokemonSprite src={`${SPRITES}/${partner.dexId}.png`} alt="" className="h-14 w-14" /> },
    { name: item.name, icon: <ItemIcon id={item.id} className="h-10 w-10" /> },
    { name: pokemon.name, icon: <PokemonSprite src={`${SPRITES}/${pokemon.dexId}.png`} alt="" className="h-14 w-14" /> },
  ];
  return (
    <section className="rounded-xl bg-cyan-500/15 p-3">
      <h3 className="flex items-center gap-2 text-base font-bold text-white">
        <Combine aria-hidden className="h-5 w-5 shrink-0 text-cyan-300" />
        {f.title(getFormName(pokemon.name, label))}
      </h3>
      <ul className="my-3 flex items-start justify-center gap-1 sm:gap-3">
        {parts.map(({ name, icon }, i) => (
          <React.Fragment key={name}>
            {i > 0 && <Plus aria-hidden className="mt-5 h-4 w-4 shrink-0 text-slate-400" />}
            <li className="flex w-24 min-w-0 flex-col items-center text-center text-[13px] font-semibold leading-tight text-white">
              <span className="flex h-14 items-center">{icon}</span>
              {name}
            </li>
          </React.Fragment>
        ))}
      </ul>
      <ol className="flex flex-col gap-2 text-sm leading-relaxed text-slate-100">
        {f.steps(item.name, partner.name, pokemon.name).map((step, i) => (
          <li key={step} className="flex gap-2.5">
            <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-300 text-xs font-bold text-slate-950">{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>
      <p className="mt-2.5 text-[13px] leading-relaxed text-slate-300">{f.undo(partner.name)}</p>
      <HintButton icon={PackageSearch} text={f.item(item.name)} onClick={() => openItem(item.id)} strong className="mt-3 w-full sm:w-auto" />
    </section>
  );
};
