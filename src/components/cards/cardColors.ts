import type { CardRarity } from '../../utils/cards';

/** Background of each rarity, for dark text. */
export const RARITY_FILL: Record<CardRarity, string> = {
  common: 'bg-slate-300',
  uncommon: 'bg-emerald-400',
  rare: 'bg-sky-400',
  epic: 'bg-violet-400',
  legendary: 'bg-amber-300',
  mythic: 'bg-rose-400',
};
