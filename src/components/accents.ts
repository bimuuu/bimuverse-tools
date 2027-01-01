/** Colours of the parts that every page shares; each page picks its own. `active` is for what is chosen, `soft` for a large box around it. Written out in full so that Tailwind finds them. */
export const ACCENTS = {
  emerald: { icon: 'text-emerald-300', border: 'border-emerald-300/50', focus: 'focus:border-emerald-300', hover: 'hover:border-emerald-300/60', active: 'border-emerald-300 bg-emerald-300', soft: 'border-emerald-300 bg-emerald-300/10' },
  violet: { icon: 'text-violet-300', border: 'border-violet-300/50', focus: 'focus:border-violet-300', hover: 'hover:border-violet-300/60', active: 'border-violet-300 bg-violet-300', soft: 'border-violet-300 bg-violet-300/10' },
  orange: { icon: 'text-orange-300', border: 'border-orange-300/50', focus: 'focus:border-orange-300', hover: 'hover:border-orange-300/60', active: 'border-orange-300 bg-orange-300', soft: 'border-orange-300 bg-orange-300/10' },
  green: { icon: 'text-green-300', border: 'border-green-300/50', focus: 'focus:border-green-300', hover: 'hover:border-green-300/60', active: 'border-green-300 bg-green-300', soft: 'border-green-300 bg-green-300/10' },
  red: { icon: 'text-red-300', border: 'border-red-300/50', focus: 'focus:border-red-300', hover: 'hover:border-red-300/60', active: 'border-red-300 bg-red-300', soft: 'border-red-300 bg-red-300/10' },
  yellow: { icon: 'text-yellow-300', border: 'border-yellow-300/50', focus: 'focus:border-yellow-300', hover: 'hover:border-yellow-300/60', active: 'border-yellow-300 bg-yellow-300', soft: 'border-yellow-300 bg-yellow-300/10' },
  teal: { icon: 'text-teal-300', border: 'border-teal-300/50', focus: 'focus:border-teal-300', hover: 'hover:border-teal-300/60', active: 'border-teal-300 bg-teal-300', soft: 'border-teal-300 bg-teal-300/10' },
  cyan: { icon: 'text-cyan-300', border: 'border-cyan-300/50', focus: 'focus:border-cyan-300', hover: 'hover:border-cyan-300/60', active: 'border-cyan-300 bg-cyan-300', soft: 'border-cyan-300 bg-cyan-300/10' },
  sky: { icon: 'text-sky-300', border: 'border-sky-300/50', focus: 'focus:border-sky-300', hover: 'hover:border-sky-300/60', active: 'border-sky-300 bg-sky-300', soft: 'border-sky-300 bg-sky-300/10' },
  lime: { icon: 'text-lime-300', border: 'border-lime-300/50', focus: 'focus:border-lime-300', hover: 'hover:border-lime-300/60', active: 'border-lime-300 bg-lime-300', soft: 'border-lime-300 bg-lime-300/10' },
  amber: { icon: 'text-amber-300', border: 'border-amber-300/50', focus: 'focus:border-amber-300', hover: 'hover:border-amber-300/60', active: 'border-amber-300 bg-amber-300', soft: 'border-amber-300 bg-amber-300/10' },
  fuchsia: { icon: 'text-fuchsia-300', border: 'border-fuchsia-300/50', focus: 'focus:border-fuchsia-300', hover: 'hover:border-fuchsia-300/60', active: 'border-fuchsia-300 bg-fuchsia-300', soft: 'border-fuchsia-300 bg-fuchsia-300/10' },
  rose: { icon: 'text-rose-300', border: 'border-rose-300/50', focus: 'focus:border-rose-300', hover: 'hover:border-rose-300/60', active: 'border-rose-300 bg-rose-300', soft: 'border-rose-300 bg-rose-300/10' },
  blue: { icon: 'text-blue-300', border: 'border-blue-300/50', focus: 'focus:border-blue-300', hover: 'hover:border-blue-300/60', active: 'border-blue-300 bg-blue-300', soft: 'border-blue-300 bg-blue-300/10' },
  pink: { icon: 'text-pink-300', border: 'border-pink-300/50', focus: 'focus:border-pink-300', hover: 'hover:border-pink-300/60', active: 'border-pink-300 bg-pink-300', soft: 'border-pink-300 bg-pink-300/10' },
  indigo: { icon: 'text-indigo-300', border: 'border-indigo-300/50', focus: 'focus:border-indigo-300', hover: 'hover:border-indigo-300/60', active: 'border-indigo-300 bg-indigo-300', soft: 'border-indigo-300 bg-indigo-300/10' },
};
export type Accent = keyof typeof ACCENTS;
