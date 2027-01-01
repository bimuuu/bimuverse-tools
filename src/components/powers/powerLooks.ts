import { Gem, Maximize2, Sparkles, Zap, type LucideIcon } from 'lucide-react';
import type { PowerId } from '../../utils/powers';
import { TYPE_LOOKS, type CardLook } from '../cardLooks';

/** Colour, symbol and item picture of each power. */
export const POWER_LOOKS: Record<PowerId, CardLook & { icon: LucideIcon; picture: string }> = {
  mega: { ...TYPE_LOOKS.ghost, icon: Sparkles, picture: 'mega_showdown:mega_bracelet' },
  dynamax: { ...TYPE_LOOKS.psychic, icon: Maximize2, picture: 'mega_showdown:dynamax_band' },
  zmove: { ...TYPE_LOOKS.electric, icon: Zap, picture: 'mega_showdown:z_ring' },
  tera: { ...TYPE_LOOKS.ice, icon: Gem, picture: 'mega_showdown:tera_orb' },
};
