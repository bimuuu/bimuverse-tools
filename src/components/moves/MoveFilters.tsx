import React from 'react';
import { ChevronsDown, ChevronsUp, CircleDashed, Equal, Sparkles, Swords, type LucideIcon } from 'lucide-react';
import type { MoveCategory, MoveGoal, PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { FilterCounts } from '../../utils/filterCounts';
import { MOVE_CATEGORIES, MOVE_GOALS, MOVE_ORDERS, type MoveOrder } from '../../utils/moves';
import { MOVE_GOAL_LOOKS } from '../cardLooks';
import { TileFilter, TypeFilter } from '../FilterParts';

const CATEGORY_LOOKS: Record<MoveCategory, { icon: LucideIcon; tile: string }> = {
  physical: { icon: Swords, tile: 'bg-orange-300' },
  special: { icon: Sparkles, tile: 'bg-sky-300' },
  status: { icon: CircleDashed, tile: 'bg-slate-300' },
};
const ORDER_LOOKS: Record<MoveOrder, { icon: LucideIcon; tile: string }> = {
  first: { icon: ChevronsUp, tile: 'bg-yellow-300' },
  normal: { icon: Equal, tile: 'bg-slate-300' },
  last: { icon: ChevronsDown, tile: 'bg-rose-300' },
};

interface MoveFiltersProps {
  goal: MoveGoal | '';
  onGoal: (value: MoveGoal | '') => void;
  type: PokemonType | '';
  onType: (value: PokemonType | '') => void;
  category: MoveCategory | '';
  onCategory: (value: MoveCategory | '') => void;
  order: MoveOrder | '';
  onOrder: (value: MoveOrder | '') => void;
  counts: FilterCounts<'goal' | 'type' | 'category' | 'order'>;
  t: Translations;
}

export const MoveFilters: React.FC<MoveFiltersProps> = ({ goal, onGoal, type, onType, category, onCategory, order, onOrder, counts, t }) => (
  <>
    <TileFilter title={t.movesPage.goalsTitle} ids={MOVE_GOALS} labels={t.movesPage.goals} looks={MOVE_GOAL_LOOKS} value={goal} onChange={onGoal} counts={counts.goal} className="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6" />
    <TypeFilter title={t.movesPage.moveType} value={type} onChange={onType} counts={counts.type} t={t} />
    <div className="grid gap-3 lg:grid-cols-2">
      <TileFilter title={t.moveCategoryLabel} ids={MOVE_CATEGORIES} labels={t.moveCategories} looks={CATEGORY_LOOKS} value={category} onChange={onCategory} counts={counts.category} className="grid-cols-2 sm:grid-cols-3" />
      <TileFilter title={t.movePriorityLabel} ids={MOVE_ORDERS} labels={t.moveOrders} looks={ORDER_LOOKS} value={order} onChange={onOrder} counts={counts.order} className="grid-cols-2 sm:grid-cols-3" />
    </div>
  </>
);
