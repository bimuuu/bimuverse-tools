import React from 'react';
import { Archive, Backpack, BedDouble, Milestone, Radar, type LucideIcon } from 'lucide-react';
import { TOOL_RECIPES, type ToolId } from '../../utils/tools';
import { TYPE_LOOKS, type CardLook } from '../cardLooks';
import { GuideCard } from '../items/GuideCard';
import type { WayTexts } from '../items/WayDetails';

const LOOKS: Record<ToolId, CardLook & { icon: LucideIcon }> = {
  waystone: { ...TYPE_LOOKS.psychic, icon: Milestone },
  pokenav: { ...TYPE_LOOKS.water, icon: Radar },
  backpack: { ...TYPE_LOOKS.ground, icon: Backpack },
  storage: { ...TYPE_LOOKS.grass, icon: Archive },
  sleeping: { ...TYPE_LOOKS.ghost, icon: BedDouble },
};

/** One thing that makes playing easier: what it does, how to use it and how to make it. */
export const ToolCard: React.FC<{ tool: ToolId; texts: WayTexts }> = ({ tool, texts }) => {
  const x = texts.t.tools;
  const recipes = TOOL_RECIPES[tool].map(({ item, recipe }) => ({
    item,
    recipe,
    note: recipe.parts.some(([id]) => id === 'cobblenav:pokenav_item_old') ? x.fromOld : undefined,
  }));
  return <GuideCard id={`tool-${tool}`} look={LOOKS[tool]} {...x.entries[tool]} craft={x.craft} recipes={recipes} texts={texts} />;
};
