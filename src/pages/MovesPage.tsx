import React, { useDeferredValue, useMemo } from 'react';
import type { BreedingSelection, Language, MoveCategory, MoveGoal, MoveInfo, PokemonType, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { applyFilters } from '../utils/filterCounts';
import { getMoveOrder, MOVE_CATEGORIES, MOVE_GOALS, MOVE_ORDERS, MOVE_SORTS, type MoveOrder, type MoveSort } from '../utils/moves';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { useBattleData, useMoves } from '../utils/pokemonDetails';
import { hasThai, matchPokemon } from '../utils/searchName';
import { useShownCount } from '../utils/shownCount';
import { ALL_TYPES } from '../utils/typeEffectiveness';
import { FilterBar, getResultsId } from '../components/FilterParts';
import { Choice } from '../components/Choices';
import { Modal } from '../components/Modal';
import { MoveDetail } from '../components/moves/MoveDetail';
import { MoveCard } from '../components/moves/MoveCard';
import { MoveFilters } from '../components/moves/MoveFilters';
import { PageNotes } from '../components/PageNotes';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { MoreButton } from '../components/MoreButton';
import { useByDex } from '../utils/byDex';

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

export const MovesPage: React.FC<MovesPageProps> = ({ spawns, selectedId, onSelect, onOpenSpawn, onOpenBuilds, onOpenBreeding, lang, t }) => {
  const x = t.movesPage;
  const moves = useMoves();
  const battle = useBattleData();
  const byDex = useByDex(spawns);
  const [query, setQuery] = useFilter('moves', 'q');
  const [goal, setGoal] = useFilter<MoveGoal>('moves', 'goal', MOVE_GOALS);
  const [type, setType] = useFilter<PokemonType>('moves', 'type', ALL_TYPES);
  const [category, setCategory] = useFilter<MoveCategory>('moves', 'category', MOVE_CATEGORIES);
  const [order, setOrder] = useFilter<MoveOrder>('moves', 'priority', MOVE_ORDERS);
  const [sort, setSort] = useFilter<MoveSort>('moves', 'sort', MOVE_SORTS);
  const [visible, setVisible] = useShownCount('moves', SHOWN);
  const text = useDeferredValue(query).trim();

  const { list, counts } = useMemo(() => {
    if (!moves.data || !battle.data) return { list: [], counts: { goal: {}, type: {}, category: {}, order: {} } };
    const infos = battle.data.moves;
    // Moves that never miss are the most accurate; those without a target have no accuracy at all.
    const by = ({ move, info }: { move: { count: number }; info: MoveInfo }) =>
      sort === 'power' ? (info.power ?? 0) : sort === 'accuracy' ? (info.accuracy ?? (info.category === 'status' ? 0 : 101)) : sort === 'learners' ? move.count : 0;
    const found = Object.entries(moves.data.moves)
      .map(([id, move]) => ({ id, move, info: infos[id], chance: goal ? (move.goals?.[goal] ?? 0) : 100, rank: text ? matchPokemon({ name: infos[id].name, th: move.th }, text) : 0 }))
      .filter((m) => m.rank >= 0);
    const { list, counts } = applyFilters(found, { goal, type, category, order }, ({ move, info }) => ({
      goal: Object.keys(move.goals ?? {}),
      type: [info.type],
      category: [info.category],
      order: [getMoveOrder(info.priority)],
    }));
    list.sort(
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
    return { list, counts };
  }, [moves.data, battle.data, goal, type, category, order, sort, text]);

  const change = (set: () => void) => {
    set();
    setVisible(SHOWN);
  };
  /** In words, to take them off while the buttons are folded away. */
  const active = [
    goal && { label: x.goals[goal], clear: () => change(() => setGoal('')) },
    type && { label: t.typeNames[type], clear: () => change(() => setType('')) },
    category && { label: t.moveCategories[category], clear: () => change(() => setCategory('')) },
    order && { label: `${t.movePriorityLabel}: ${t.moveOrders[order]}`, clear: () => change(() => setOrder('')) },
  ].filter((f) => f !== '');
  const clearFilters = () => active.forEach((f) => f.clear());
  const failed = moves.failed || battle.failed;
  const open = selectedId && moves.data?.moves[selectedId] && battle.data ? selectedId : null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} className="mb-4 sm:mb-6" />

      <Panel raised>
        <FilterBar id="moves-filters" search={query} onSearch={(value) => change(() => setQuery(value))} placeholder={x.searchPlaceholder} active={active} accent="green" found={moves.data && battle.data ? list.length : undefined} t={t}>
          <MoveFilters
            goal={goal}
            onGoal={(value) => change(() => setGoal(value))}
            type={type}
            onType={(value) => change(() => setType(value))}
            category={category}
            onCategory={(value) => change(() => setCategory(value))}
            order={order}
            onOrder={(value) => change(() => setOrder(value))}
            counts={counts}
            t={t}
          />
        </FilterBar>
        <SearchHints
          tab="moves"
          query={query}
          onQuery={(name) => change(() => setQuery(name))}
          found={moves.data && battle.data ? list.length : undefined}
          filtered={active.length > 0}
          onClearFilters={clearFilters}
          countAll={() => Object.entries(moves.data!.moves).filter(([id, move]) => matchPokemon({ name: battle.data!.moves[id].name, th: move.th }, text) >= 0).length}
          lang={lang}
          t={t}
        />
      </Panel>

      {failed ? (
        <LoadError onRetry={() => [moves, battle].forEach((s) => s.failed && s.retry())} className="mt-4" t={t} />
      ) : !moves.data || !battle.data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <>
          <div id={getResultsId('moves-filters')} tabIndex={-1} className="mb-3 mt-4 flex min-h-10 scroll-mt-32 outline-none flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <p role="status" className="text-sm text-slate-300">
              {list.length > 0 && t.movesCount(list.length)}
            </p>
            {(query || active.length > 0) && (
              <ClearButton
                onClick={() => {
                  change(() => setQuery(''));
                  clearFilters();
                }}
              >
                {t.resetFilters}
              </ClearButton>
            )}
            <div className={`${list.length ? 'flex' : 'hidden'} w-full flex-col gap-1.5 md:ml-auto md:w-auto md:flex-row md:items-center md:gap-2.5`}>
              <span aria-hidden className="text-sm font-bold text-white">
                {x.sortLabel}
              </span>
              <div role="group" aria-label={x.sortLabel} className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {(['', ...MOVE_SORTS] as const).map((o) => (
                  <Choice key={o} active={sort === o} accent="green" onClick={() => change(() => setSort(o))}>
                    {x.sorts[o]}
                  </Choice>
                ))}
              </div>
            </div>
          </div>
          {list.length === 0 && <NoResults query={text} title={x.noMoves} />}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.slice(0, visible).map(({ id, move, info }) => (
              <MoveCard key={id} id={id} move={move} info={info} withThai={hasThai(text)} onClick={() => onSelect(id)} lang={lang} t={t} />
            ))}
          </div>
          <MoreButton left={list.length - visible} onClick={() => setVisible(visible + SHOWN * 2)} accent="green" t={t} />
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
