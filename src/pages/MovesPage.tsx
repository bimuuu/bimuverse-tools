import React, { useDeferredValue, useMemo, useState } from 'react';
import { ArrowLeftRight, Bomb, CloudSun, Flame, Heart, Moon, Search, Shield, Skull, TrendingDown, TrendingUp, X, Zap, ZapOff, type LucideIcon } from 'lucide-react';
import type { BreedingSelection, Language, MoveCategory, MoveGoal, MoveInfo, PokemonType, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { getThaiEffect } from '../utils/battleTerms';
import { getMoveOrder, MOVE_GOALS, MOVE_ORDERS, MOVE_SORTS, type MoveOrder, type MoveSort } from '../utils/moves';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { useBattleData, useMoves } from '../utils/pokemonDetails';
import { hasThai, matchPokemon } from '../utils/searchName';
import { useShownCount } from '../utils/shownCount';
import { ALL_TYPES } from '../utils/typeEffectiveness';
import { TYPE_LOOKS } from '../components/cardLooks';
import { FilterToggle } from '../components/FilterToggle';
import { Modal } from '../components/Modal';
import { MoveDetail } from '../components/moves/MoveDetail';
import { MoveBoxes, MoveKind } from '../components/moves/MoveNumbers';
import { PriorityBadge } from '../components/moves/PriorityBadge';
import { PageNotes } from '../components/PageNotes';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { TypeButtons } from '../components/TypeButtons';

interface MovesPageProps {
  spawns: SpawnEntry[];
  /** Move whose window is open. */
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onOpenSpawn: (name: string) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenBreeding: (selection: BreedingSelection) => void;
  lang: Language;
  t: Translations;
}

const SHOWN = 24;
const CATEGORIES: MoveCategory[] = ['physical', 'special', 'status'];
const GOAL_ICONS: Record<MoveGoal, [LucideIcon, string]> = {
  first: [Zap, 'text-yellow-300'],
  heal: [Heart, 'text-pink-300'],
  up: [TrendingUp, 'text-emerald-300'],
  down: [TrendingDown, 'text-rose-300'],
  sleep: [Moon, 'text-indigo-300'],
  par: [ZapOff, 'text-amber-300'],
  brn: [Flame, 'text-orange-400'],
  psn: [Skull, 'text-fuchsia-300'],
  protect: [Shield, 'text-sky-300'],
  hazard: [Bomb, 'text-stone-300'],
  swap: [ArrowLeftRight, 'text-teal-300'],
  field: [CloudSun, 'text-cyan-300'],
};

/** A few choices side by side, with one for all of them. */
function Choice<T extends string>({ label, value, options, names, onChange, t }: { label: string; value: T | ''; options: readonly T[]; names: Record<T, string>; onChange: (value: T | '') => void; t: Translations }) {
  return (
    <div role="group" aria-label={label}>
      <p aria-hidden className="mb-1 text-[12px] font-medium text-slate-400">
        {label}
      </p>
      <div className="grid grid-cols-4 gap-1 rounded-xl border border-slate-700/80 bg-slate-950/90 p-1">
        {(['', ...options] as (T | '')[]).map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            onClick={() => onChange(o)}
            className={`min-h-9 rounded-lg px-0.5 text-xs font-semibold cursor-pointer sm:min-h-7 ${value === o ? 'bg-green-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
          >
            {o ? names[o] : t.moveSources.all}
          </button>
        ))}
      </div>
    </div>
  );
}

export const MovesPage: React.FC<MovesPageProps> = ({ spawns, selectedId, onSelect, onOpenSpawn, onOpenBuilds, onOpenBreeding, lang, t }) => {
  const x = t.movesPage;
  const moves = useMoves();
  const battle = useBattleData();
  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId!, s])), [spawns]);
  const [query, setQuery] = useFilter('moves', 'q');
  const [goal, setGoal] = useFilter<MoveGoal>('moves', 'goal', MOVE_GOALS);
  const [type, setType] = useFilter<PokemonType>('moves', 'type', ALL_TYPES);
  const [category, setCategory] = useFilter<MoveCategory>('moves', 'category', CATEGORIES);
  const [order, setOrder] = useFilter<MoveOrder>('moves', 'priority', MOVE_ORDERS);
  const [sort, setSort] = useFilter<MoveSort>('moves', 'sort', MOVE_SORTS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visible, setVisible] = useShownCount('moves', SHOWN);
  const text = useDeferredValue(query).trim();
  const filtered = Boolean(query || goal || type || category || order);

  const list = useMemo(() => {
    if (!moves.data || !battle.data) return [];
    const infos = battle.data.moves;
    // Moves that never miss are the most accurate; those without a target have no accuracy at all.
    const by = ({ move, info }: { move: { count: number }; info: MoveInfo }) =>
      sort === 'power' ? (info.power ?? 0) : sort === 'accuracy' ? (info.accuracy ?? (info.category === 'status' ? 0 : 101)) : sort === 'learners' ? move.count : 0;
    return Object.entries(moves.data.moves)
      .map(([id, move]) => ({ id, move, info: infos[id], chance: goal ? (move.goals?.[goal] ?? 0) : 100, rank: text ? matchPokemon({ name: infos[id].name, th: move.th }, text) : 0 }))
      .filter((m) => m.chance > 0 && m.rank >= 0 && (!type || m.info.type === type) && (!category || m.info.category === category) && (!order || getMoveOrder(m.info.priority) === order))
      .sort(
        (a, b) =>
          by(b) - by(a) ||
          a.rank - b.rank ||
          b.chance - a.chance ||
          // The most extreme come first.
          (order ? Math.abs(b.info.priority ?? 0) - Math.abs(a.info.priority ?? 0) : 0) ||
          // Without a wish, the moves that most Pokémon can use come first.
          (goal || type || category || order || sort ? (b.info.power ?? 0) - (a.info.power ?? 0) : 0) ||
          b.move.count - a.move.count ||
          a.info.name.localeCompare(b.info.name),
      );
  }, [moves.data, battle.data, goal, type, category, order, sort, text]);

  const change = (set: () => void) => {
    set();
    setVisible(SHOWN);
  };
  const clear = () =>
    change(() => {
      setQuery('');
      setGoal('');
      setType('');
      setCategory('');
      setOrder('');
    });
  const failed = moves.failed || battle.failed;
  const open = selectedId && moves.data?.moves[selectedId] && battle.data ? selectedId : null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} className="mb-4 sm:mb-6" />

      <Panel raised>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-green-300" />
          <input
            type="text"
            value={query}
            onChange={(e) => change(() => setQuery(e.target.value))}
            placeholder={x.searchPlaceholder}
            aria-label={x.searchPlaceholder}
            autoComplete="off"
            className="h-12 w-full rounded-xl border-2 border-green-400/50 bg-slate-950 pl-11 pr-11 text-base text-white placeholder-slate-400 outline-none focus:border-green-400"
          />
          {query && (
            <button type="button" onClick={() => change(() => setQuery(''))} aria-label={t.clearSearch} className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <SearchHints
          tab="moves"
          query={query}
          onQuery={(name) => change(() => setQuery(name))}
          found={moves.data && battle.data ? list.length : undefined}
          filtered={Boolean(goal || type || category || order)}
          onClearFilters={() =>
            change(() => {
              setGoal('');
              setType('');
              setCategory('');
              setOrder('');
            })}
          countAll={() => Object.entries(moves.data!.moves).filter(([id, move]) => matchPokemon({ name: battle.data!.moves[id].name, th: move.th }, text) >= 0).length}
          lang={lang}
          t={t}
        />

        <h2 className="mb-2 mt-4 text-sm font-bold text-white">{x.goalsTitle}</h2>
        <div role="group" aria-label={x.goalsTitle} className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {MOVE_GOALS.map((id) => {
            const [Icon, color] = GOAL_ICONS[id];
            const active = goal === id;
            return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => change(() => setGoal(active ? '' : id))}
                  className={`flex min-h-12 items-center gap-2 rounded-xl border-2 px-2.5 py-1.5 text-left text-[13px] font-semibold leading-tight cursor-pointer ${
                    active ? 'border-green-400 bg-green-400 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-green-400/70'
                  }`}
                >
                  <Icon className={`h-5 w-5 shrink-0 ${active ? '' : color}`} />
                  {x.goals[id]}
                </button>
            );
          })}
        </div>

        <div className="mt-3 sm:hidden">
          <FilterToggle open={filtersOpen} onToggle={() => setFiltersOpen(!filtersOpen)} count={[type, category, order].filter(Boolean).length} controls="move-filters" t={t} />
        </div>
        <div id="move-filters" className={`mt-4 flex-col gap-3 sm:flex ${filtersOpen ? 'flex' : 'hidden'}`}>
          <div>
            <p aria-hidden className="mb-1.5 text-sm font-bold text-white">
              {x.moveType}
            </p>
            <TypeButtons
              selected={type ? [type] : []}
              onToggle={(value) => change(() => setType(type === value ? '' : value))}
              label={x.moveType}
              stacked
              className="grid-cols-3 md:grid-cols-6 lg:grid-cols-9 xl:grid-cols-[repeat(18,minmax(0,1fr))]"
              t={t}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Choice label={t.moveCategoryLabel} value={category} options={CATEGORIES} names={t.moveCategories} onChange={(value) => change(() => setCategory(value))} t={t} />
            <Choice label={t.movePriorityLabel} value={order} options={MOVE_ORDERS} names={t.moveOrders} onChange={(value) => change(() => setOrder(value))} t={t} />
          </div>
        </div>
      </Panel>

      {failed ? (
        <LoadError onRetry={() => [moves, battle].forEach((s) => s.failed && s.retry())} className="mt-4" t={t} />
      ) : !moves.data || !battle.data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <>
          <div className="mb-3 mt-4 flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <p role="status" className="text-sm text-slate-300">
              {t.movesCount(list.length)}
            </p>
            {filtered && (
              <ClearButton onClick={clear}>{x.clear}</ClearButton>
            )}
            <div role="group" aria-label={x.sortLabel} className="flex w-full flex-wrap items-center gap-1.5 md:ml-auto md:w-auto">
              <span className="mr-1 text-xs text-slate-400">{x.sortLabel}</span>
              {(['', ...MOVE_SORTS] as const).map((o) => (
                <button
                  key={o}
                  type="button"
                  aria-pressed={sort === o}
                  onClick={() => change(() => setSort(o))}
                  className={`min-h-10 rounded-lg border px-2.5 text-xs font-semibold cursor-pointer sm:min-h-9 sm:px-3 ${
                    sort === o ? 'border-green-400 bg-green-400 text-slate-950' : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  {x.sorts[o]}
                </button>
              ))}
            </div>
          </div>
          {list.length === 0 && <NoResults query={text} title={x.noMoves} t={t} />}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.slice(0, visible).map(({ id, move, info, chance }) => {
              const { icon: TypeIcon, tile } = TYPE_LOOKS[info.type];
              return (
                <Panel
                  as="button"
                  key={id}
                  type="button"
                  onClick={() => onSelect(id)}
                  className="flex flex-col gap-2.5 text-left transition-colors hover:border-green-400/60 hover:bg-slate-900 cursor-pointer"
                >
                  <span className="flex w-full flex-wrap items-center gap-x-2.5 gap-y-1.5">
                    <span aria-hidden className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-950 ${tile}`}>
                      <TypeIcon className="h-6 w-6" />
                    </span>
                    <span className="min-w-24 flex-1">
                      <span className="block text-base font-bold leading-tight text-white">{info.name}</span>
                      {hasThai(text) && move.th && <span className="block text-xs text-slate-400">{move.th}</span>}
                      <span className="mt-1 block">
                        <MoveKind info={info} t={t} />
                      </span>
                    </span>
                    <span className="ml-auto flex shrink-0 flex-col items-end gap-1">
                      <PriorityBadge priority={info.priority} t={t} />
                      {chance < 100 && <span className="rounded-lg bg-green-400/15 px-2 py-0.5 text-xs font-bold text-green-200">{x.chance(Math.round(chance))}</span>}
                    </span>
                  </span>
                  <MoveBoxes info={info} t={t} />
                  <span className="line-clamp-2 min-h-11 text-sm leading-relaxed text-slate-300">{(lang === 'th' && getThaiEffect('move', id)) || info.desc}</span>
                  <span className="mt-auto text-xs font-semibold text-green-200">{x.learners(move.count)}</span>
                </Panel>
              );
            })}
          </div>
          {list.length > visible && (
            <button type="button" onClick={() => setVisible(visible + SHOWN * 2)} className="mt-4 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 text-sm font-semibold text-slate-200 hover:border-green-400/60 hover:text-white cursor-pointer">
              {t.loadMore} ({list.length - visible})
            </button>
          )}
          <PageNotes notes={x.notes} className="mt-6" t={t} />

          {open && (
            <Modal key={open} label={battle.data.moves[open].name} closeLabel={t.closeModal} onClose={() => onSelect(null)}>
              <MoveDetail id={open} data={moves.data} info={battle.data.moves[open]} byDex={byDex} onOpenSpawn={onOpenSpawn} onOpenBuilds={onOpenBuilds} onOpenBreeding={onOpenBreeding} lang={lang} t={t} />
            </Modal>
          )}
        </>
      )}
    </section>
  );
};
