import specialFormsJson from '../data/special-forms.json';
import type { SpecialForm, SpecialFormEntry } from '../types';
import { matchForm } from './formNames';
import { getItemForms } from './formWays';
import { getFusions } from './fusions';

const DATA = specialFormsJson as unknown as Record<string, SpecialFormEntry>;
/** Kyurem and Calyrex have fusions and nothing else. */
const ALL: Record<string, SpecialFormEntry> = {
  ...DATA,
  646: { name: 'Kyurem', forms: [], zMoves: [], fusions: getFusions(646) },
  800: { ...DATA[800], fusions: getFusions(800) },
  898: { name: 'Calyrex', forms: [], zMoves: [], fusions: getFusions(898) },
};

export type SpecialFormFilter = 'mega' | 'gmax' | 'fusion' | 'item' | 'zmove';
export const SPECIAL_FORM_FILTERS: SpecialFormFilter[] = ['mega', 'gmax', 'fusion', 'item', 'zmove'];

/** Forms unique to this species (Mega, Primal, Gigantamax, fusions, signature Z-Move), or null when it has none. */
export function getSpecialForms(dexId: number | null | undefined): SpecialFormEntry | null {
  return dexId ? ALL[String(dexId)] ?? null : null;
}

/** The same with the forms changed to with an item, for the Forms page; the cards of other pages leave these out. */
export function getFormsEntry({ dexId, name }: { dexId: number | null; name: string }): SpecialFormEntry | null {
  const itemForms = getItemForms(dexId);
  const special = getSpecialForms(dexId);
  return itemForms.length ? { ...(special ?? { name, forms: [], zMoves: [] }), itemForms } : special;
}

/** Mega, Primal and Ultra forms that can be used in battle: they replace the stats for the rest of the fight. */
export const getTransforms = (entry: SpecialFormEntry | null): SpecialForm[] =>
  (entry?.forms ?? []).filter((f) => f.kind !== 'gmax' && f.baseStats && (f.item || f.move));

/** Primal and Ultra count with Mega: all three replace the base stats. */
export function countSpecialForms(entry: SpecialFormEntry | null, filter: SpecialFormFilter): number {
  if (!entry) return 0;
  if (filter === 'zmove') return entry.zMoves.length;
  if (filter === 'item') return entry.itemForms?.length ?? 0;
  if (filter === 'fusion') return entry.fusions?.length ?? 0;
  return entry.forms.filter((f) => (filter === 'gmax' ? f.kind === 'gmax' : f.kind !== 'gmax')).length;
}

/** How well the text names one of the special forms; -1 none. */
export const matchSpecialForm = (pokemon: { name: string; th?: string }, entry: SpecialFormEntry | null, text: string): number =>
  Math.max(-1, ...[...(entry?.forms ?? []), ...(entry?.fusions ?? []), ...(entry?.itemForms ?? [])].map(({ label }) => matchForm(pokemon, label, text)));

/** Short badge texts, e.g. ["Mega ×2", "Gigantamax"]. */
export function getSpecialFormBadges(entry: SpecialFormEntry, fusion: string): { filter: SpecialFormFilter; text: string }[] {
  return SPECIAL_FORM_FILTERS.flatMap((filter) => {
    const count = countSpecialForms(entry, filter);
    if (!count) return [];
    const first = entry.forms[0];
    const name =
      filter === 'zmove' ? 'Z-Move' : filter === 'fusion' ? fusion : filter === 'gmax' ? 'Gigantamax' : first.kind === 'primal' ? first.label : 'Mega';
    return [{ filter, text: count > 1 ? `${name} ×${count}` : name }];
  });
}
