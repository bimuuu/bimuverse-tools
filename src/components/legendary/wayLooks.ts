import { Egg, Landmark, Leaf, MapPinned, type LucideIcon } from 'lucide-react';
import type { LegendaryWay } from '../../types';

/** Each way to get one has a colour and a picture of its own, on cards, filters and in the window. */
export const WAY_LOOKS: Record<LegendaryWay, { icon: LucideIcon; strip: string; tile: string; active: string }> = {
  summon: { icon: Landmark, strip: 'bg-fuchsia-400/20 text-fuchsia-50', tile: 'bg-fuchsia-300', active: 'border-fuchsia-300 bg-fuchsia-300' },
  place: { icon: MapPinned, strip: 'bg-amber-400/20 text-amber-50', tile: 'bg-amber-300', active: 'border-amber-300 bg-amber-300' },
  wild: { icon: Leaf, strip: 'bg-emerald-400/20 text-emerald-50', tile: 'bg-emerald-300', active: 'border-emerald-300 bg-emerald-300' },
  other: { icon: Egg, strip: 'bg-sky-400/20 text-sky-50', tile: 'bg-sky-300', active: 'border-sky-300 bg-sky-300' },
};
