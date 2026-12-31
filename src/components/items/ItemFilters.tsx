import React from 'react';
import { Archive, Coins, Hammer, PawPrint, type LucideIcon } from 'lucide-react';
import type { ItemGroup } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { FilterCounts } from '../../utils/filterCounts';
import { ITEM_GROUPS, ITEM_WAYS, type ItemWayFilter } from '../../utils/itemFinder';
import { ITEM_LOOKS } from '../cardLooks';
import { TileFilter } from '../FilterParts';

const WAY_LOOKS: Record<ItemWayFilter, { icon: LucideIcon; tile: string }> = {
  shop: { icon: Coins, tile: 'bg-emerald-300' },
  craft: { icon: Hammer, tile: 'bg-orange-300' },
  drop: { icon: PawPrint, tile: 'bg-rose-300' },
  chest: { icon: Archive, tile: 'bg-amber-300' },
};

interface ItemFiltersProps {
  group: ItemGroup | '';
  onGroup: (value: ItemGroup | '') => void;
  way: ItemWayFilter | '';
  onWay: (value: ItemWayFilter | '') => void;
  counts: FilterCounts<'group' | 'way'>;
  t: Translations;
}

export const ItemFilters: React.FC<ItemFiltersProps> = ({ group, onGroup, way, onWay, counts, t }) => (
  <>
    <TileFilter title={t.items.groupLabel} ids={ITEM_GROUPS} labels={t.items.groups} looks={ITEM_LOOKS} value={group} onChange={onGroup} counts={counts.group} className="grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6" />
    <TileFilter title={t.berries.getTitle} ids={ITEM_WAYS} labels={t.items.ways} looks={WAY_LOOKS} value={way} onChange={onWay} counts={counts.way} className="grid-cols-2 md:grid-cols-4" />
  </>
);
