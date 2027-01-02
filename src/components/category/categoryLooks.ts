import { Atom, Baby, Bone, Crown, Hourglass, Mountain, PawPrint, Sparkles, Sprout, type LucideIcon } from 'lucide-react';
import type { PokemonCategory } from '../../types';
import { ALL_CATEGORIES, type CategoryChoice } from '../../utils/pokemonCategories';

export interface CategoryLook {
  icon: LucideIcon;
  /** Solid colours of the badge. */
  pill: string;
  /** The rarest kinds change the whole card: gradient border with a glow, a band that is dark behind the name and picture, ring around the picture. */
  card?: { border: string; glow: string; band: string; ring: string; mark: string };
}

export const CATEGORY_LOOKS: Record<PokemonCategory, CategoryLook> = {
  legendary: {
    icon: Crown,
    pill: 'bg-gradient-to-r from-amber-200 to-yellow-400 text-slate-950',
    card: {
      border: 'from-amber-300/80 via-yellow-600/60 to-amber-800/70',
      glow: 'shadow-[0_0_14px_-6px_rgb(251_191_36/0.5)] hover:shadow-[0_0_30px_-2px_rgb(251_191_36/0.65)]',
      band: 'from-slate-950 via-slate-950/90 to-amber-500/45',
      ring: 'bg-slate-900 ring-1 ring-amber-300/50 group-hover/card:ring-amber-300',
      mark: 'text-amber-100',
    },
  },
  mythical: {
    icon: Sparkles,
    pill: 'bg-gradient-to-r from-pink-300 to-rose-400 text-slate-950',
    card: {
      border: 'from-pink-300/80 via-rose-600/60 to-fuchsia-700/70',
      glow: 'shadow-[0_0_14px_-6px_rgb(244_114_182/0.5)] hover:shadow-[0_0_30px_-2px_rgb(244_114_182/0.65)]',
      band: 'from-slate-950 via-slate-950/90 to-pink-500/45',
      ring: 'bg-slate-900 ring-1 ring-pink-300/50 group-hover/card:ring-pink-300',
      mark: 'text-pink-100',
    },
  },
  'ultra-beast': {
    icon: Atom,
    pill: 'bg-gradient-to-r from-cyan-200 to-sky-400 text-slate-950',
    card: {
      border: 'from-cyan-200/80 via-sky-600/60 to-indigo-600/70',
      glow: 'shadow-[0_0_14px_-6px_rgb(56_189_248/0.5)] hover:shadow-[0_0_30px_-2px_rgb(56_189_248/0.65)]',
      band: 'from-slate-950 via-slate-950/90 to-sky-500/45',
      ring: 'bg-slate-900 ring-1 ring-cyan-300/50 group-hover/card:ring-cyan-300',
      mark: 'text-cyan-100',
    },
  },
  paradox: {
    icon: Hourglass,
    pill: 'bg-gradient-to-r from-violet-300 to-purple-400 text-slate-950',
    card: {
      border: 'from-orange-400/80 via-violet-600/60 to-violet-400/70',
      glow: 'shadow-[0_0_14px_-6px_rgb(167_139_250/0.5)] hover:shadow-[0_0_30px_-2px_rgb(167_139_250/0.65)]',
      band: 'from-slate-950 via-slate-950/90 to-violet-500/50',
      ring: 'bg-slate-900 ring-1 ring-violet-300/50 group-hover/card:ring-violet-300',
      mark: 'text-violet-100',
    },
  },
  'pseudo-legendary': { icon: Mountain, pill: 'bg-indigo-300 text-slate-950' },
  fossil: { icon: Bone, pill: 'bg-orange-200 text-slate-950' },
  starter: { icon: Sprout, pill: 'bg-emerald-300 text-slate-950' },
  baby: { icon: Baby, pill: 'bg-pink-200 text-slate-950' },
};

/** For the buttons of a filter. */
export const CATEGORY_TILES = {
  ...Object.fromEntries(ALL_CATEGORIES.map((id) => [id, { icon: CATEGORY_LOOKS[id].icon, tile: CATEGORY_LOOKS[id].pill }])),
  ordinary: { icon: PawPrint, tile: 'bg-slate-200 text-slate-950' },
} as Record<CategoryChoice, { icon: LucideIcon; tile: string }>;

/** Look of the whole card, for the kinds that have one. */
export const getCategoryCard = (categories: PokemonCategory[]): (CategoryLook & { card: NonNullable<CategoryLook['card']> }) | undefined => {
  for (const id of categories) {
    const { card, ...look } = CATEGORY_LOOKS[id];
    if (card) return { ...look, card };
  }
};
