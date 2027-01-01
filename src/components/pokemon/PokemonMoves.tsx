import React, { useContext, useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import type { BattleData, Language, Learnset, MoveCategory, MoveInfo, MoveSource, PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getThaiEffect } from '../../utils/battleTerms';
import { OpenMoveContext } from '../../utils/openItem';
import { getMoveOrder, MOVE_ORDERS, type MoveOrder } from '../../utils/moves';
import { applyFilters } from '../../utils/filterCounts';
import { PriorityBadge } from '../moves/PriorityBadge';
import { TypeBadge } from '../TypeBadge';
import { ChoiceRow, withAll } from '../Choices';
import { FilterBar, TypeFilter } from '../FilterParts';
import { MoreButton } from '../MoreButton';

interface PokemonMovesProps {
  learnset: Learnset;
  battleData: BattleData;
  /** Types of the selected form, to mark moves that get the same-type bonus. */
  types: PokemonType[];
  lang: Language;
  t: Translations;
}

const SOURCES: MoveSource[] = ['level', 'tm', 'tutor', 'egg', 'legacy', 'special', 'form_change'];
const CATEGORIES: MoveCategory[] = ['physical', 'special', 'status'];
const CATEGORY_STYLES: Record<MoveCategory, string> = {
  physical: 'text-orange-300',
  special: 'text-sky-300',
  status: 'text-slate-300',
};
const SORTS = ['default', 'power', 'name'] as const;
const PAGE_SIZE = 40;

interface Row {
  id: string;
  move: MoveInfo;
  sources: MoveSource[];
  /** Lowest level at which it is learned by levelling up. */
  level?: number;
}

function toRows(learnset: Learnset, battleData: BattleData): Row[] {
  const rows = new Map<string, Row>();
  const add = (id: string, source: MoveSource, level?: number) => {
    const row = rows.get(id) ?? { id, move: battleData.moves[id], sources: [] };
    if (!row.sources.includes(source)) row.sources.push(source);
    if (level !== undefined) row.level = Math.min(level, row.level ?? level);
    rows.set(id, row);
  };
  for (const source of SOURCES) {
    if (source === 'level') learnset.level.forEach(([level, id]) => add(id, 'level', level));
    else learnset[source]?.forEach((id) => add(id, source));
  }
  return [...rows.values()];
}

export const PokemonMoves: React.FC<PokemonMovesProps> = ({ learnset, battleData, types, lang, t }) => {
  const openMovePage = useContext(OpenMoveContext);
  const [source, setSource] = useState<MoveSource | 'all'>('level');
  const [type, setType] = useState<PokemonType | ''>('');
  const [category, setCategory] = useState<MoveCategory | ''>('');
  const [order, setOrder] = useState<MoveOrder | ''>('');
  const [sort, setSort] = useState<(typeof SORTS)[number]>('default');
  const [search, setSearch] = useState('');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [openMove, setOpenMove] = useState<string | null>(null);

  const rows = useMemo(() => toRows(learnset, battleData), [learnset, battleData]);
  const counts = useMemo(
    () => new Map(SOURCES.map((s) => [s, rows.filter((r) => r.sources.includes(s)).length])),
    [rows],
  );
  const sources = SOURCES.filter((s) => counts.get(s));
  // Forms can differ in where their moves come from.
  const activeSource = source === 'all' || counts.get(source) ? source : 'all';

  const { filtered, left } = useMemo(() => {
    const q = search.trim().toLowerCase();
    const { list, counts: left } = applyFilters(
      rows.filter((r) => (activeSource === 'all' || r.sources.includes(activeSource)) && (!q || r.move.name.toLowerCase().includes(q))),
      { type, category, order },
      ({ move }) => ({ type: [move.type], category: [move.category], order: [getMoveOrder(move.priority)] }),
    );
    const byName = (a: Row, b: Row) => a.move.name.localeCompare(b.move.name);
    if (sort === 'power') list.sort((a, b) => (b.move.power ?? 0) - (a.move.power ?? 0) || byName(a, b));
    else if (sort === 'name' || activeSource !== 'level') list.sort(byName);
    else list.sort((a, b) => (a.level ?? 0) - (b.level ?? 0) || byName(a, b));
    return { filtered: list, left };
  }, [rows, activeSource, type, category, order, sort, search]);

  const update = (change: () => void) => {
    change();
    setVisible(PAGE_SIZE);
  };

  const all = t.moveSources.all;
  const active = [
    ...(type ? [{ label: t.typeNames[type], clear: () => update(() => setType('')) }] : []),
    ...(category ? [{ label: t.moveCategories[category], clear: () => update(() => setCategory('')) }] : []),
    ...(order ? [{ label: `${t.movePriorityLabel}: ${t.moveOrders[order]}`, clear: () => update(() => setOrder('')) }] : []),
    ...(sort === 'default' ? [] : [{ label: t.moveSorts[sort], clear: () => update(() => setSort('default')) }]),
  ];

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label={t.movesSourceLabel} className="flex flex-wrap gap-1.5">
        {(['all', ...sources] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={activeSource === s}
            onClick={() => update(() => setSource(s))}
            className={`min-h-10 rounded-xl border-2 px-2.5 text-[13px] font-bold cursor-pointer ${
              activeSource === s
                ? 'border-violet-300 bg-violet-300 text-slate-950'
                : 'border-slate-700 bg-slate-800/80 text-white hover:border-slate-400'
            }`}
          >
            {t.moveSources[s]} <span className={activeSource === s ? 'text-slate-800' : 'text-slate-300'}>{s === 'all' ? rows.length : counts.get(s)}</span>
          </button>
        ))}
      </div>

      <div>
        <FilterBar id="pokemon-move-filters" search={search} onSearch={(value) => update(() => setSearch(value))} placeholder={t.moveSearchPlaceholder} active={active} accent="violet" folded t={t}>
          <TypeFilter value={type} onChange={(value) => update(() => setType(value))} counts={left.type} narrow t={t} />
          <ChoiceRow label={t.moveCategoryLabel} value={category} options={withAll(CATEGORIES, t.moveCategories, all, left.category)} onChange={(value) => update(() => setCategory(value))} accent="violet" />
          <ChoiceRow label={t.movePriorityLabel} value={order} options={withAll(MOVE_ORDERS, t.moveOrders, all, left.order)} onChange={(value) => update(() => setOrder(value))} accent="violet" />
          <ChoiceRow label={t.moveSortLabel} value={sort} options={SORTS.map((id) => ({ id, label: t.moveSorts[id] }))} onChange={(value) => update(() => setSort(value))} accent="violet" />
        </FilterBar>
      </div>

      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">{t.movesNone}</p>
      ) : (
        <div>
          <div className="flex items-center gap-2 px-2.5 pb-1 text-[12px] text-slate-400" aria-hidden="true">
            <span className="flex-1">{t.movesCount(filtered.length)}</span>
            <span className="w-9 text-right">{t.movePower}</span>
            <span className="w-9 text-right">{t.moveAccuracy}</span>
            <span className="w-7 text-right">PP</span>
            <span className="w-3.5" />
          </div>
          <ul className="flex flex-col gap-1">
            {filtered.slice(0, visible).map(({ id, move, sources: from, level }) => {
              const open = openMove === id;
              const stab = move.category !== 'status' && types.includes(move.type);
              return (
                <li key={id} className="rounded-lg border border-slate-800 bg-slate-950/50">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenMove(open ? null : id)}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-slate-800/50 cursor-pointer"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-white">{move.name}</span>
                        <PriorityBadge priority={move.priority} t={t} />
                        {stab && (
                          <span
                            title={t.stabHint}
                            className="rounded border border-emerald-500/40 bg-emerald-500/15 px-1 text-[12px] font-bold text-emerald-300"
                          >
                            STAB
                          </span>
                        )}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-slate-400">
                        <TypeBadge type={move.type} label={t.typeNames[move.type]} />
                        <span className={CATEGORY_STYLES[move.category]}>{t.moveCategories[move.category]}</span>
                        <span>
                          {from
                            .map((s) => (s === 'level' ? t.moveLevel(level ?? 1) : t.moveSources[s]))
                            .join(' · ')}
                        </span>
                      </span>
                    </span>
                    <span className="w-9 text-right font-mono text-xs font-bold text-slate-100">{move.power ?? '–'}</span>
                    <span className="w-9 text-right font-mono text-xs text-slate-300">{move.accuracy ?? '–'}</span>
                    <span className="w-7 text-right font-mono text-xs text-slate-300">{move.pp}</span>
                    <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-slate-400 ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div className="border-t border-slate-800 px-2.5 py-2 text-xs leading-relaxed text-slate-300">
                      {(lang === 'th' && getThaiEffect('move', id)) || move.desc}
                      {move.priority ? <p className={`mt-1 font-semibold ${move.priority > 0 ? 'text-yellow-200' : 'text-rose-200'}`}>{t.movePriorityHint(move.priority)}</p> : null}
                      <button
                        type="button"
                        onClick={() => openMovePage(id)}
                        className="mt-2 flex min-h-10 items-center gap-1.5 rounded-lg border border-green-400/50 bg-green-400/10 px-2.5 text-xs font-semibold text-green-100 hover:bg-green-400/20 cursor-pointer sm:min-h-8"
                      >
                        {t.movesPage.open}
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <MoreButton left={filtered.length - visible} onClick={() => setVisible((n) => n + PAGE_SIZE)} accent="violet" className="mt-2" t={t} />
        </div>
      )}
    </div>
  );
};
