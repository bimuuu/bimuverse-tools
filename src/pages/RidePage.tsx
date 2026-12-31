import React, { useDeferredValue, useMemo } from 'react';
import { Gauge, Leaf, Search, Users, X, type LucideIcon } from 'lucide-react';
import type { Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { useFilter } from '../utils/pageFilters';
import { useRide } from '../utils/pokemonDetails';
import { getRarityRank, getRideRows, getSortSpeed, isEasy, readWays, RIDE_WAYS, toggleWay, WAY_CHOICES } from '../utils/ride';
import { useShownCount } from '../utils/shownCount';
import { hasThai, matchPokemon } from '../utils/searchName';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { PageNotes } from '../components/PageNotes';
import { Panel } from '../components/Panel';
import { JuiceMaker } from '../components/ride/JuiceMaker';
import { RideCard } from '../components/ride/RideCard';
import { RideDetail } from '../components/ride/RideDetail';
import { WAY_LOOKS } from '../components/ride/rideLooks';
import { NoResults, SearchHints } from '../components/search/SearchHints';

interface RidePageProps {
  spawns: SpawnEntry[];
  /** Pokémon whose window is open. */
  selectedDexId: number | null;
  onSelect: (dexId: number | null) => void;
  onOpenSpawn: (name: string) => void;
  lang: Language;
  t: Translations;
}

const SHOWN = 24;

export const RidePage: React.FC<RidePageProps> = ({ spawns, selectedDexId, onSelect, onOpenSpawn, lang, t }) => {
  const x = t.ridePage;
  const ride = useRide();
  const { data } = ride;
  const [query, setQuery] = useFilter('ride', 'q');
  const [way, setWay] = useFilter('ride', 'way', WAY_CHOICES);
  const [easy, setEasy] = useFilter('ride', 'easy', ['1']);
  const [group, setGroup] = useFilter('ride', 'group', ['1']);
  const [sort, setSort] = useFilter('ride', 'sort', ['fast']);
  const [visible, setVisible] = useShownCount('ride', SHOWN);
  const text = useDeferredValue(query).trim();
  const wanted = useMemo(() => readWays(way), [way]);
  const chosen = Boolean(way || easy || group);

  const rows = useMemo(() => (data ? getRideRows(data, spawns) : []), [data, spawns]);
  const list = useMemo(
    () =>
      rows
        .map((row) => ({ row, rank: text ? matchPokemon(row.entry, text) : 0, speed: getSortSpeed(row.riding, wanted.filter((w) => row.riding.ways[w])) }))
        .filter(({ row, rank }) => rank >= 0 && wanted.every((w) => row.riding.ways[w]) && (!easy || isEasy(row.entry)) && (!group || row.riding.seats > 1))
        .sort((a, b) => a.rank - b.rank || (sort ? 0 : getRarityRank(a.row.entry.rarity) - getRarityRank(b.row.entry.rarity)) || b.speed - a.speed || a.row.entry.dexId! - b.row.entry.dexId!)
        .map(({ row }) => row),
    [rows, text, wanted, easy, group, sort],
  );
  const selected = rows.find((row) => row.entry.dexId === selectedDexId);

  const change = (set: () => void) => {
    set();
    setVisible(SHOWN);
  };
  const clearChoices = () =>
    change(() => {
      setWay('');
      setEasy('');
      setGroup('');
    });

  const extra = (label: string, Icon: LucideIcon, color: string, on: boolean, toggle: () => void) => (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => change(toggle)}
      className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 px-2.5 py-1.5 text-sm font-bold leading-tight cursor-pointer ${
        on ? 'border-amber-300 bg-amber-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-amber-300/70'
      }`}
    >
      <Icon className={`h-5 w-5 shrink-0 ${on ? '' : color}`} />
      {label}
    </button>
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} className="mb-4 sm:mb-6" />

      <Panel raised>
        <h2 className="mb-2 text-sm font-bold text-white">{x.waysTitle}</h2>
        <div role="group" aria-label={x.waysTitle} className="grid grid-cols-3 gap-2 sm:gap-3">
          {RIDE_WAYS.map((id) => {
            const { icon: Icon, text: color, active } = WAY_LOOKS[id];
            const on = wanted.includes(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => change(() => setWay(toggleWay(way, id)))}
                className={`flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-2 py-2.5 text-base font-extrabold leading-tight sm:flex-row sm:gap-3 sm:text-lg cursor-pointer ${
                  on ? active : 'border-slate-700 bg-slate-800/80 text-white hover:border-slate-400'
                }`}
              >
                <Icon className={`h-8 w-8 shrink-0 ${on ? '' : color}`} />
                {x.ways[id]}
              </button>
            );
          })}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:mt-3 sm:gap-3">
          {extra(x.easy, Leaf, 'text-emerald-300', Boolean(easy), () => setEasy(easy ? '' : '1'))}
          {extra(x.group, Users, 'text-amber-300', Boolean(group), () => setGroup(group ? '' : '1'))}
        </div>
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-cyan-300" />
          <input
            type="text"
            value={query}
            onChange={(e) => change(() => setQuery(e.target.value))}
            placeholder={x.searchPlaceholder}
            aria-label={x.searchPlaceholder}
            autoComplete="off"
            className="h-12 w-full rounded-xl border-2 border-cyan-300/50 bg-slate-950 pl-11 pr-11 text-base text-white placeholder-slate-400 outline-none focus:border-cyan-300"
          />
          {query && (
            <button type="button" onClick={() => change(() => setQuery(''))} aria-label={t.clearSearch} className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <SearchHints
          tab="ride"
          query={query}
          onQuery={(name) => change(() => setQuery(name))}
          found={data ? list.length : undefined}
          filtered={chosen}
          onClearFilters={clearChoices}
          countAll={() => rows.filter((row) => matchPokemon(row.entry, text) >= 0).length}
          lang={lang}
          t={t}
        />
      </Panel>

      {ride.failed ? (
        <LoadError onRetry={ride.retry} className="mt-4" t={t} />
      ) : !data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <>
          <Panel as="section" border="border-2 border-pink-400/50" className="mt-4">
            <h2 className="text-lg font-bold text-white">{x.juiceTitle}</h2>
            <p className="mb-3 mt-0.5 text-sm text-slate-300">{x.juiceHint}</p>
            <JuiceMaker data={data} t={t} />
          </Panel>

          <div className="mb-3 mt-4 flex min-h-10 flex-wrap items-center justify-between gap-2">
            <p role="status" className="text-sm text-slate-300">
              {x.count(list.length)}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {(chosen || query) && (
                <ClearButton
                  onClick={() => {
                    clearChoices();
                    setQuery('');
                  }}
                >
                  {t.movesPage.clear}
                </ClearButton>
              )}
              <button
                type="button"
                aria-pressed={Boolean(sort)}
                onClick={() => change(() => setSort(sort ? '' : 'fast'))}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold cursor-pointer sm:min-h-9 ${sort ? 'border-pink-300 bg-pink-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-pink-300/70'}`}
              >
                <Gauge className="h-4 w-4" />
                {x.fastest}
              </button>
            </div>
          </div>
          {list.length === 0 && <NoResults query={text} title={x.none} t={t} />}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
            {list.slice(0, visible).map((row) => (
              <RideCard key={row.entry.id} row={row} wanted={wanted} thai={hasThai(text)} onClick={() => onSelect(row.entry.dexId)} t={t} />
            ))}
          </div>
          {list.length > visible && (
            <button type="button" onClick={() => setVisible(visible + SHOWN * 2)} className="mt-4 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 text-sm font-semibold text-slate-200 hover:border-cyan-300/60 hover:text-white cursor-pointer">
              {t.loadMore} ({list.length - visible})
            </button>
          )}
          <PageNotes notes={x.notes} className="mt-6" t={t} />

          {selected && (
            <Modal key={selectedDexId} label={selected.entry.name} closeLabel={t.closeModal} onClose={() => onSelect(null)}>
              <RideDetail row={selected} data={data} onOpenSpawn={onOpenSpawn} t={t} />
            </Modal>
          )}
        </>
      )}
    </section>
  );
};
