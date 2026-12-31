/** Colours of the parts that every page shares; each page picks its own. Written out in full so that Tailwind finds them. */
export const ACCENTS = {
  emerald: { icon: 'text-emerald-300', border: 'border-emerald-300/50', focus: 'focus:border-emerald-300', hover: 'hover:border-emerald-300/60' },
  violet: { icon: 'text-violet-300', border: 'border-violet-300/50', focus: 'focus:border-violet-300', hover: 'hover:border-violet-300/60' },
  orange: { icon: 'text-orange-300', border: 'border-orange-300/50', focus: 'focus:border-orange-300', hover: 'hover:border-orange-300/60' },
  green: { icon: 'text-green-300', border: 'border-green-300/50', focus: 'focus:border-green-300', hover: 'hover:border-green-300/60' },
  red: { icon: 'text-red-300', border: 'border-red-300/50', focus: 'focus:border-red-300', hover: 'hover:border-red-300/60' },
  yellow: { icon: 'text-yellow-300', border: 'border-yellow-300/50', focus: 'focus:border-yellow-300', hover: 'hover:border-yellow-300/60' },
  teal: { icon: 'text-teal-300', border: 'border-teal-300/50', focus: 'focus:border-teal-300', hover: 'hover:border-teal-300/60' },
  cyan: { icon: 'text-cyan-300', border: 'border-cyan-300/50', focus: 'focus:border-cyan-300', hover: 'hover:border-cyan-300/60' },
  lime: { icon: 'text-lime-300', border: 'border-lime-300/50', focus: 'focus:border-lime-300', hover: 'hover:border-lime-300/60' },
  amber: { icon: 'text-amber-300', border: 'border-amber-300/50', focus: 'focus:border-amber-300', hover: 'hover:border-amber-300/60' },
  fuchsia: { icon: 'text-fuchsia-300', border: 'border-fuchsia-300/50', focus: 'focus:border-fuchsia-300', hover: 'hover:border-fuchsia-300/60' },
  rose: { icon: 'text-rose-300', border: 'border-rose-300/50', focus: 'focus:border-rose-300', hover: 'hover:border-rose-300/60' },
  blue: { icon: 'text-blue-300', border: 'border-blue-300/50', focus: 'focus:border-blue-300', hover: 'hover:border-blue-300/60' },
  pink: { icon: 'text-pink-300', border: 'border-pink-300/50', focus: 'focus:border-pink-300', hover: 'hover:border-pink-300/60' },
};
export type Accent = keyof typeof ACCENTS;
