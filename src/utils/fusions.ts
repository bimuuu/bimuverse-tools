import type { Fusion } from '../types';

const FUSIONS: Record<number, Fusion[]> = {
  646: [
    { label: 'White', total: 700, item: { id: 'mega_showdown:dna_splicer', name: 'DNA Splicers' }, partner: { dexId: 643, name: 'Reshiram' } },
    { label: 'Black', total: 700, item: { id: 'mega_showdown:dna_splicer', name: 'DNA Splicers' }, partner: { dexId: 644, name: 'Zekrom' } },
  ],
  800: [
    { label: 'Dusk-Mane', total: 680, item: { id: 'mega_showdown:n_solarizer', name: 'N Solarizer' }, partner: { dexId: 791, name: 'Solgaleo' } },
    { label: 'Dawn-Wings', total: 680, item: { id: 'mega_showdown:n_lunarizer', name: 'N Lunarizer' }, partner: { dexId: 792, name: 'Lunala' } },
  ],
  898: [
    { label: 'Ice', total: 680, item: { id: 'mega_showdown:reins_of_unity', name: 'Reins of Unity' }, partner: { dexId: 896, name: 'Glastrier' } },
    { label: 'Shadow', total: 680, item: { id: 'mega_showdown:reins_of_unity', name: 'Reins of Unity' }, partner: { dexId: 897, name: 'Spectrier' } },
  ],
};

/** Forms a Pokémon gets by being fused with another one; none for most. */
export const getFusions = (dexId: number | null | undefined): Fusion[] => (dexId && FUSIONS[dexId]) || [];

/** The fused forms a battle form can come from: Ultra Necrozma from either. The data of the form names only one of them. */
export const getFusedOrigins = (dexId: number | null | undefined, baseLabel: string | undefined): Fusion[] => {
  const fusions = getFusions(dexId);
  return fusions.some((f) => f.label === baseLabel) ? fusions : [];
};
