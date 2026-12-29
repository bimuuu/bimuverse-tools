import specialFormsJson from '../data/special-forms.json';
import type { SpecialFormEntry } from '../types';

const DATA = specialFormsJson as unknown as Record<string, SpecialFormEntry>;

export type SpecialFormFilter = 'mega' | 'gmax' | 'zmove';
export const SPECIAL_FORM_FILTERS: SpecialFormFilter[] = ['mega', 'gmax', 'zmove'];

/** Forms unique to this species (Mega, Primal, Gigantamax, signature Z-Move), or null when it has none. */
export function getSpecialForms(dexId: number | null | undefined): SpecialFormEntry | null {
  return dexId ? DATA[String(dexId)] ?? null : null;
}

/** Primal and Ultra count with Mega: all three replace the base stats. */
export function countSpecialForms(entry: SpecialFormEntry | null, filter: SpecialFormFilter): number {
  if (!entry) return 0;
  if (filter === 'zmove') return entry.zMoves.length;
  return entry.forms.filter((f) => (filter === 'gmax' ? f.kind === 'gmax' : f.kind !== 'gmax')).length;
}

/** Short badge texts, e.g. ["Mega ×2", "Gigantamax"]. */
export function getSpecialFormBadges(entry: SpecialFormEntry): { filter: SpecialFormFilter; text: string }[] {
  return SPECIAL_FORM_FILTERS.flatMap((filter) => {
    const count = countSpecialForms(entry, filter);
    if (!count) return [];
    const first = entry.forms[0];
    const name =
      filter === 'zmove' ? 'Z-Move' : filter === 'gmax' ? 'Gigantamax' : first.kind === 'primal' ? first.label : 'Mega';
    return [{ filter, text: count > 1 ? `${name} ×${count}` : name }];
  });
}
