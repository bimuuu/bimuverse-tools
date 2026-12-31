import React, { useContext, useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, Search } from 'lucide-react';
import type { BattleData, Language, Learnset, MoveCategory, MoveInfo, MoveSource, PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getThaiEffect } from '../../utils/battleTerms';
import { OpenMoveContext } from '../../utils/openItem';
import { getMoveOrder, MOVE_ORDERS, type MoveOrder } from '../../utils/moves';
import { ALL_TYPES } from '../../utils/typeEffectiveness';
import { PriorityBadge } from '../moves/PriorityBadge';
import { TypeBadge } from '../TypeBadge';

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

const selectClass =
  'min-h-9 w-full rounded-lg border border-slate-700/80 bg-slate-950/90 px-2 text-xs text-white outline-none focus:border-violet-500 cursor-pointer';

export const PokemonMoves: React.FC<PokemonMovesProps> = ({ learnset, battleData, types, lang, t }) => {
  const openMovePage = useContext(OpenMoveContext);
  const [source, setSource] = useState<MoveSource | 'all'>('level');
  const [type, setType] = useState<PokemonType | ''>('');
  const [category, setCategory] = useState<MoveCategory | ''>('');
  const [order, setOrder] = useState<MoveOrder | ''>('');
  const [sort, setSort] = useState<'default' | 'power' | 'name'>('default');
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = rows.filter(
      (r) =>
        (activeSource === 'all' || r.sources.includes(activeSource)) &&
        (!type || r.move.type === type) &&
        (!category || r.move.category === category) &&
        (!order || getMoveOrder(r.move.priority) === order) &&
        (!q || r.move.name.toLowerCase().includes(q)),
    );
    const byName = (a: Row, b: Row) => a.move.name.localeCompare(b.move.name);
    if (sort === 'power') return list.sort((a, b) => (b.move.power ?? 0) - (a.move.power ?? 0) || byName(a, b));
    if (sort === 'name' || activeSource !== 'level') return list.sort(byName);
    return list.sort((a, b) => (a.level ?? 0) - (b.level ?? 0) || byName(a, b));
  }, [rows, activeSource, type, category, order, sort, search]);

  const update = (change: () => void) => {
    change();
    setVisible(PAGE_SIZE);
  };

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label={t.movesSourceLabel} className="flex flex-wrap gap-1.5">
        {(['all', ...sources] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={activeSource === s}
            onClick={() => update(() => setSource(s))}
            className={`min-h-10 sm:min-h-8 rounded-lg border px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeSource === s
                ? 'border-violet-500/70 bg-violet-500/20 text-violet-100'
                : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600 hover:text-white'
            }`}
          >
            {t.moveSources[s]} <span className="font-normal text-slate-400">{s === 'all' ? rows.length : counts.get(s)}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div className="relative col-span-2">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => update(() => setSearch(e.target.value))}
            placeholder={t.moveSearchPlaceholder}
            aria-label={t.moveSearchPlaceholder}
            className="min-h-9 w-full rounded-lg border border-slate-700/80 bg-slate-950/90 pl-8 pr-2 text-xs text-white placeholder-slate-500 outline-none focus:border-violet-500"
          />
        </div>
        <select
          value={type}
          onChange={(e) => update(() => setType(e.target.value as PokemonType | ''))}
          aria-label={t.filterType}
          className={selectClass}
        >
          <option value="">{t.moveAllTypes}</option>
          {ALL_TYPES.map((x) => (
            <option key={x} value={x}>
              {t.typeNames[x]}
            </option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => update(() => setCategory(e.target.value as MoveCategory | ''))}
          aria-label={t.moveCategoryLabel}
          className={selectClass}
        >
          <option value="">{t.moveAllCategories}</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {t.moveCategories[c]}
            </option>
          ))}
        </select>
        <select value={order} onChange={(e) => update(() => setOrder(e.target.value as MoveOrder | ''))} aria-label={t.movePriorityLabel} className={selectClass}>
          <option value="">{t.movesPage.allPriorities}</option>
          {MOVE_ORDERS.map((o) => (
            <option key={o} value={o}>
              {t.movePriorityLabel}: {t.moveOrders[o]}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => update(() => setSort(e.target.value as typeof sort))}
          aria-label={t.moveSortLabel}
          className={selectClass}
        >
          <option value="default">{t.moveSorts.default}</option>
          <option value="power">{t.moveSorts.power}</option>
          <option value="name">{t.moveSorts.name}</option>
        </select>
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
          {visible < filtered.length && (
            <button
              type="button"
              onClick={() => setVisible((n) => n + PAGE_SIZE)}
              className="mt-2 min-h-9 w-full rounded-lg border border-slate-700 bg-slate-900 text-xs font-semibold text-slate-200 hover:border-violet-500/60 cursor-pointer"
            >
              {t.loadMore} ({filtered.length - visible})
            </button>
          )}
        </div>
      )}
    </div>
  );
};
