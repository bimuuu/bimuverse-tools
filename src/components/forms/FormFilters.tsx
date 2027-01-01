import React from 'react';
import { Combine, Maximize2, Repeat, Sparkles, Zap, type LucideIcon } from 'lucide-react';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { FilterCounts, Generation } from '../../utils/filterCounts';
import { SPECIAL_FORM_FILTERS, type SpecialFormFilter } from '../../utils/specialForms';
import { GenFilter, TileFilter, TypePairFilter } from '../FilterParts';

/** The colours of the badges on the cards, solid. */
const KIND_LOOKS: Record<SpecialFormFilter, { icon: LucideIcon; tile: string }> = {
  mega: { icon: Sparkles, tile: 'bg-violet-300' },
  gmax: { icon: Maximize2, tile: 'bg-rose-300' },
  fusion: { icon: Combine, tile: 'bg-cyan-300' },
  item: { icon: Repeat, tile: 'bg-lime-300' },
  zmove: { icon: Zap, tile: 'bg-amber-300' },
};

interface FormFiltersProps {
  kind: SpecialFormFilter | '';
  onKind: (value: SpecialFormFilter | '') => void;
  gen: Generation | '';
  onGen: (value: Generation | '') => void;
  type: readonly PokemonType[];
  onType: (value: PokemonType[]) => void;
  counts: FilterCounts<'kind' | 'gen' | 'type'>;
  t: Translations;
}

/** The kind of form first, as that is what the page is about. */
export const FormFilters: React.FC<FormFiltersProps> = ({ kind, onKind, gen, onGen, type, onType, counts, t }) => (
  <>
    <div className="grid gap-3 lg:grid-cols-[3fr_2fr] lg:gap-5">
      <TileFilter title={t.formsFilterLabel} ids={SPECIAL_FORM_FILTERS} labels={t.formsFilters} looks={KIND_LOOKS} value={kind} onChange={onKind} counts={counts.kind} className="grid-cols-2 [&>*:last-child]:col-span-2" />
      <GenFilter value={gen} onChange={onGen} counts={counts.gen} accent="violet" t={t} />
    </div>
    <TypePairFilter value={type} onChange={onType} counts={counts.type} t={t} />
  </>
);
