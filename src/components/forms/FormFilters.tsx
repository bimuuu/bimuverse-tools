import React from 'react';
import { Maximize2, Sparkles, Zap, type LucideIcon } from 'lucide-react';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { isDeadEnd, type FilterCounts, type Generation } from '../../utils/filterCounts';
import { SPECIAL_FORM_FILTERS, type SpecialFormFilter } from '../../utils/specialForms';
import { FILTER_BUTTON, FILTER_IDLE, FilterGroup, GenFilter, TypeFilter } from '../FilterParts';

/** The colours of the badges on the cards, solid. */
const KIND_LOOKS: Record<SpecialFormFilter, { icon: LucideIcon; tile: string; active: string }> = {
  mega: { icon: Sparkles, tile: 'bg-violet-300', active: 'border-violet-300 bg-violet-300' },
  gmax: { icon: Maximize2, tile: 'bg-rose-300', active: 'border-rose-300 bg-rose-300' },
  zmove: { icon: Zap, tile: 'bg-amber-300', active: 'border-amber-300 bg-amber-300' },
};

interface FormFiltersProps {
  kind: SpecialFormFilter | '';
  onKind: (value: SpecialFormFilter | '') => void;
  gen: Generation | '';
  onGen: (value: Generation | '') => void;
  type: PokemonType | '';
  onType: (value: PokemonType | '') => void;
  counts: FilterCounts<'kind' | 'gen' | 'type'>;
  t: Translations;
}

/** The kind of form first, as that is what the page is about. */
export const FormFilters: React.FC<FormFiltersProps> = ({ kind, onKind, gen, onGen, type, onType, counts, t }) => (
  <>
    <div className="grid gap-3 lg:grid-cols-[3fr_2fr] lg:gap-5">
      <FilterGroup title={t.formsFilterLabel}>
        <div role="group" aria-label={t.formsFilterLabel} className="grid gap-1.5 sm:grid-cols-3">
          {SPECIAL_FORM_FILTERS.map((id) => {
            const { icon: Icon, tile, active } = KIND_LOOKS[id];
            const on = kind === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                disabled={isDeadEnd(kind, counts.kind, id)}
                onClick={() => onKind(on ? '' : id)}
                className={`flex items-center gap-2 px-1.5 pr-2.5 text-left ${FILTER_BUTTON} ${on ? `text-slate-950 ${active}` : FILTER_IDLE}`}
              >
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-950 ${on ? 'bg-slate-950/15' : tile}`}>
                  <Icon aria-hidden className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">{t.formsFilters[id]}</span>
                <span className={`shrink-0 tabular-nums ${on ? '' : 'text-slate-300'}`}>{counts.kind[id] ?? 0}</span>
              </button>
            );
          })}
        </div>
      </FilterGroup>
      <GenFilter value={gen} onChange={onGen} counts={counts.gen} accent="violet" t={t} />
    </div>
    <TypeFilter value={type} onChange={onType} counts={counts.type} t={t} />
  </>
);
