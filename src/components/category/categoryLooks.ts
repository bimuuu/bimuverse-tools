import { Atom, Baby, Bone, Crown, Hourglass, Mountain, Sparkles, Sprout, type LucideIcon } from 'lucide-react';
import type { PokemonCategory } from '../../types';

export interface CategoryLook {
  icon: LucideIcon;
  /** Solid colours of the badge. */
  pill: string;
  /** The rarest kinds change the whole card: gradient border with a glow, colour over the band, ring around the picture. */
  card?: { border: string; glow: string; band: string; ring: string; mark: string };
}

export const CATEGORY_LOOKS: Record<PokemonCategory, CategoryLook> = {
  legendary: {
    icon: Crown,
    pill: 'bg-gradient-to-r from-amber-200 to-yellow-400 text-slate-950',
    card: {
      border: 'from-amber-200 via-yellow-500 to-amber-700',
      glow: 'shadow-[0_0_22px_-4px_rgb(251_191_36/0.6)]',
      band: 'from-amber-300/65 via-amber-400/20 to-transparent',
      ring: 'ring-2 ring-amber-300 bg-[radial-gradient(circle,rgb(251_191_36/0.5),rgb(2_6_23/0.75)_72%)]',
      mark: 'text-amber-100',
    },
  },
  mythical: {
    icon: Sparkles,
    pill: 'bg-gradient-to-r from-pink-300 to-rose-400 text-slate-950',
    card: {
      border: 'from-pink-200 via-rose-500 to-fuchsia-500',
      glow: 'shadow-[0_0_22px_-4px_rgb(244_114_182/0.65)]',
      band: 'from-pink-400/70 via-rose-400/25 to-transparent',
      ring: 'ring-2 ring-pink-300 bg-[radial-gradient(circle,rgb(244_114_182/0.5),rgb(2_6_23/0.75)_72%)]',
      mark: 'text-pink-100',
    },
  },
  'ultra-beast': {
    icon: Atom,
    pill: 'bg-gradient-to-r from-cyan-200 to-sky-400 text-slate-950',
    card: {
      border: 'from-cyan-100 via-sky-500 to-indigo-500',
      glow: 'shadow-[0_0_22px_-4px_rgb(56_189_248/0.65)]',
      band: 'from-cyan-300/60 via-sky-400/20 to-transparent',
      ring: 'ring-2 ring-cyan-200 bg-[radial-gradient(circle,rgb(34_211_238/0.5),rgb(2_6_23/0.75)_72%)]',
      mark: 'text-cyan-100',
    },
  },
  paradox: {
    icon: Hourglass,
    pill: 'bg-gradient-to-r from-violet-300 to-purple-400 text-slate-950',
    card: {
      border: 'from-orange-400 via-violet-500 to-violet-300',
      glow: 'shadow-[0_0_22px_-4px_rgb(167_139_250/0.7)]',
      band: 'from-violet-400/75 via-violet-500/25 to-transparent',
      ring: 'ring-2 ring-violet-300 bg-[radial-gradient(circle,rgb(167_139_250/0.55),rgb(2_6_23/0.75)_72%)]',
      mark: 'text-violet-100',
    },
  },
  'pseudo-legendary': { icon: Mountain, pill: 'bg-indigo-300 text-slate-950' },
  fossil: { icon: Bone, pill: 'bg-orange-200 text-slate-950' },
  starter: { icon: Sprout, pill: 'bg-emerald-300 text-slate-950' },
  baby: { icon: Baby, pill: 'bg-pink-200 text-slate-950' },
};

/** Look of the whole card, for the kinds that have one. */
export const getCategoryCard = (categories: PokemonCategory[]): (CategoryLook & { card: NonNullable<CategoryLook['card']> }) | undefined => {
  for (const id of categories) {
    const { card, ...look } = CATEGORY_LOOKS[id];
    if (card) return { ...look, card };
  }
};
