import React from 'react';
import type { Language, PokemonType, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getSpecialForms } from '../../utils/specialForms';
import { Modal } from '../Modal';
import { PokemonDetail, type DetailTab } from './PokemonDetail';

interface PokemonDetailModalProps {
  pokemon: SpawnEntry;
  /** Open on the first special form instead of the normal one. */
  startOnSpecial?: boolean;
  startTab?: DetailTab;
  /** Form to open on, by label; goes before `startOnSpecial`. */
  startForm?: string;
  onClose: () => void;
  onTypeClick: (type: PokemonType) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenFood: (dexId: number, form?: string) => void;
  onOpenLegendary: (dexId: number) => void;
  onOpenShiny: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

export const PokemonDetailModal: React.FC<PokemonDetailModalProps> = ({ pokemon, onClose, ...detail }) => (
  <Modal label={pokemon.name} closeLabel={detail.t.closeModal} onClose={onClose}>
    <PokemonDetail key={`${pokemon.id}/${detail.startForm ?? ''}`} pokemon={pokemon} special={getSpecialForms(pokemon.dexId)} {...detail} />
  </Modal>
);
