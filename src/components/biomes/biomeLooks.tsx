import React from 'react';
import { Globe2, Waves, type LucideIcon } from 'lucide-react';
import biomeAreas from '../../data/biome-areas.json';
import type { PlaceArea } from '../../types';
import { AREA_LOOKS, type CardLook } from '../cardLooks';
import { AREA_ICONS } from '../IconChoices';

export interface BiomeLook {
  look: CardLook;
  icon: LucideIcon;
}

const ofArea = (area: PlaceArea): BiomeLook => ({ look: AREA_LOOKS[area], icon: AREA_ICONS[area][0] });
const WATER: BiomeLook = { look: AREA_LOOKS.ocean, icon: Waves };
const WORLD: BiomeLook = {
  look: { frame: 'border-teal-400/50 hover:border-teal-300', band: 'from-teal-600/70 to-teal-600/20', tile: 'bg-teal-300', mark: 'text-teal-200' },
  icon: Globe2,
};

const GROUP_AREAS: Record<string, PlaceArea> = {
  forest: 'forest', jungle: 'forest', taiga: 'forest', swamp: 'forest', plains: 'plains', savanna: 'plains', desert: 'desert', badlands: 'desert',
  hills: 'mountain', mountain: 'mountain', snowy: 'snow', ocean: 'ocean', beach: 'ocean', cave: 'cave', nether: 'nether', end: 'end',
};

/** Rivers lie in the plains, but nobody looks for them in the colour of grass. */
export const isRiver = (id: string): boolean => /^(warm_)?river$/.test(id);

export const getBiomeLook = (id: string): BiomeLook => (isRiver(id) ? WATER : ofArea((biomeAreas as Record<string, PlaceArea>)[id] ?? 'plains'));

export const getGroupLook = (id: string): BiomeLook => (id === 'river' ? WATER : GROUP_AREAS[id] ? ofArea(GROUP_AREAS[id]) : WORLD);

/** The icon tile of a biome in a list. */
export const BiomeTile: React.FC<{ biome: BiomeLook }> = ({ biome: { look, icon: Icon } }) => (
  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-950 ${look.tile}`}>
    <Icon className="h-4.5 w-4.5" />
  </span>
);
