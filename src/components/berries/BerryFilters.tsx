import React from 'react';
import { Coins, Dna, Sprout, type LucideIcon } from 'lucide-react';
import type { BerryUse } from '../../types';
import type { Translations } from '../../i18n/translations';
import { BERRY_USES, BERRY_WAYS, type BerryWay } from '../../utils/berries';
import type { FilterCounts } from '../../utils/filterCounts';
import { BERRY_LOOKS } from '../cardLooks';
import { TileFilter } from '../FilterParts';

const WAY_LOOKS: Record<BerryWay, { icon: LucideIcon; tile: string }> = {
  wild: { icon: Sprout, tile: 'bg-lime-300' },
  shop: { icon: Coins, tile: 'bg-emerald-300' },
  cross: { icon: Dna, tile: 'bg-violet-300' },
};

interface BerryFiltersProps {
  use: BerryUse | '';
  onUse: (value: BerryUse | '') => void;
  way: BerryWay | '';
  onWay: (value: BerryWay | '') => void;
  counts: FilterCounts<'use' | 'way'>;
  t: Translations;
}

export const BerryFilters: React.FC<BerryFiltersProps> = ({ use, onUse, way, onWay, counts, t }) => (
  <>
    <TileFilter title={t.berries.useLabel} ids={BERRY_USES} labels={t.berries.uses} looks={BERRY_LOOKS} value={use} onChange={onUse} counts={counts.use} className="grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7" />
    <TileFilter title={t.berries.getTitle} ids={BERRY_WAYS} labels={t.berries.getWays} looks={WAY_LOOKS} value={way} onChange={onWay} counts={counts.way} className="grid-cols-2 sm:grid-cols-3" />
  </>
);
