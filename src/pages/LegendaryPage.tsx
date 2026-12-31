import React, { useContext, useMemo, useState } from 'react';
import { BarChart3, Route, Search, X } from 'lucide-react';
import type { Language, LegendaryRegion, LegendaryWay, PokemonType, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { LEGENDARY_REGIONS, LEGENDARY_WAYS } from '../utils/legendary';
import { useLegendary } from '../utils/pokemonDetails';
import { matchPokemon } from '../utils/searchName';
import { HuntBar } from '../components/hunt/HuntBar';
import { LegendaryCardBody } from '../components/legendary/LegendaryCardBody';
import { LegendaryModal } from '../components/legendary/LegendaryModal';
import { WAY_LOOKS } from '../components/legendary/wayLooks';
import { PlanButtons } from '../components/pokemon/PlanButtons';
import { PokemonCard } from '../components/pokemon/PokemonCard';
import { PokemonDetailModal } from '../components/pokemon/PokemonDetailModal';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { useShownCount } from '../utils/shownCount';
import { HuntContext } from '../utils/openItem';
import { BackToClose } from '../utils/pageHistory';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';

interface LegendaryPageProps {
  spawns: SpawnEntry[];
  /** Pokémon whose steps are open, if any. */
  selectedDexId: number | null;
  onSelect: (dexId: number | null) => void;
  onJumpToSpawnType: (type: PokemonType) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenFood: (dexId: number, form?: string) => void;
  onOpenShiny: (dexId: number) => void;
  onOpenRaid: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const PAGE_SIZE = 30;

export const LegendaryPage: React.FC<LegendaryPageProps> = ({ spawns, selectedDexId, onSelect, onJumpToSpawnType, onOpenBuilds, onOpenFood, onOpenShiny, onOpenRaid, lang, t }) => {
  const l = t.legendary;
  const { data, failed, retry } = useLegendary();
  const [search, setSearch] = useFilter('legendary', 'q');
  const [way, setWay] = useFilter('legendary', 'way', LEGENDARY_WAYS);
  const [region, setRegion] = useFilter('legendary', 'region', LEGENDARY_REGIONS);
  const [visibleCount, setVisibleCount] = useShownCount('legendary', PAGE_SIZE, [search, way, region]);
  const [statsId, setStatsId] = useState<number | null>(null);
  const hunt = useContext(HuntContext);
  /** Something was put in the plan here, so the way to it is shown. */
  const [hunting, setHunting] = useState(false);
  const handleHunt = (dexId: number) => {
    hunt.toggle({ dexId });
    setHunting(true);
  };

  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId, s])), [spawns]);
  const found = useMemo(() => {
    const query = search.trim();
    return (data?.list ?? []).filter((e) => !query || matchPokemon(byDex.get(e.dexId)!, query) >= 0);
  }, [data, byDex, search]);
  const pick = (w: LegendaryWay | '', r: LegendaryRegion | '') => found.filter((e) => (!w || e.way === w) && (!r || e.region === r));
  const results = pick(way, region);
  /** How many a button would show, once loaded. */
  const countOf = (w: LegendaryWay | '', r: LegendaryRegion | '') => (data ? pick(w, r).length : undefined);

  const selected = data?.list.find((e) => e.dexId === selectedDexId);
  const stats = statsId === null ? undefined : byDex.get(statsId);
  const hasFilters = Boolean(search || way || region);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={l.title} subtitle={l.subtitle} />

      <Panel raised>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-fuchsia-300" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={l.search}
            aria-label={l.search}
            className="h-12 w-full rounded-xl border border-slate-700/80 bg-slate-950/90 pl-11 pr-11 text-base text-white placeholder-slate-400 outline-none transition-colors focus:border-fuchsia-400"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label={t.clearSearch}
              className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div role="group" aria-label={l.wayLabel} className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {LEGENDARY_WAYS.map((id) => {
            const { icon: Icon, tile, active } = WAY_LOOKS[id];
            const on = way === id;
            const count = countOf(id, region);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                disabled={!on && count === 0}
                onClick={() => setWay(on ? '' : id)}
                className={`flex min-h-14 min-w-0 items-center gap-2.5 rounded-xl border-2 p-2 text-left cursor-pointer disabled:cursor-default disabled:opacity-40 ${
                  on ? `${active} text-slate-950` : 'border-slate-700 bg-slate-800/80 text-white enabled:hover:border-slate-400'
                }`}
              >
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-950 max-[399px]:hidden ${on ? 'bg-slate-950/15' : tile}`}>
                  <Icon aria-hidden className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1 text-sm font-bold leading-tight">{l.ways[id]}</span>
                {count !== undefined && <span className={`shrink-0 text-sm font-extrabold tabular-nums ${on ? '' : 'text-slate-300'}`}>{count}</span>}
              </button>
            );
          })}
        </div>
        <p id="legendary-region" className="mb-1.5 mt-3 text-sm font-semibold text-slate-200">
          {l.regionLabel}
        </p>
        <div role="group" aria-labelledby="legendary-region" className="grid grid-cols-4 gap-2">
          {LEGENDARY_REGIONS.map((id) => {
            const on = region === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                disabled={!on && countOf(way, id) === 0}
                onClick={() => setRegion(on ? '' : id)}
                className={`min-h-11 min-w-0 rounded-xl border-2 px-1 text-sm font-semibold leading-tight cursor-pointer disabled:cursor-default disabled:opacity-40 ${
                  on ? 'border-fuchsia-300 bg-fuchsia-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white enabled:hover:border-fuchsia-300/70'
                }`}
              >
                {id === 'kanto' ? l.anyRegion : l.regions[id]}
              </button>
            );
          })}
        </div>
        <SearchHints
          tab="legendary"
          query={search}
          onQuery={setSearch}
          found={data ? results.length : undefined}
          filtered={Boolean(way || region)}
          onClearFilters={() => {
            setWay('');
            setRegion('');
          }}
          countAll={() => data!.list.filter((e) => matchPokemon(byDex.get(e.dexId)!, search) >= 0).length}
          lang={lang}
          t={t}
        />
      </Panel>

      {failed ? (
        <LoadError onRetry={retry} className="mt-4" t={t} />
      ) : !data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 grid animate-pulse grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} className="h-56 rounded-2xl bg-slate-800/60" />
          ))}
        </div>
      ) : (
        <>
          <div className="my-4 flex min-h-7 items-center justify-between gap-2 text-xs font-medium text-slate-400">
            <span>{l.count(Math.min(visibleCount, results.length), results.length)}</span>
            {hasFilters && (
              <ClearButton
                onClick={() => {
                  setSearch('');
                  setWay('');
                  setRegion('');
                }}
                compact
              >
                {t.resetFilters}
              </ClearButton>
            )}
          </div>

          {results.length === 0 ? (
            <NoResults query={search} title={l.noResults} hint={l.noResultsHint} t={t} />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.slice(0, visibleCount).map((entry) => {
                return (
                  <PokemonCard
                    key={entry.dexId}
                    entry={byDex.get(entry.dexId)!}
                    onTypeClick={onJumpToSpawnType}
                    onOpenDetail={onSelect}
                    openLabel={l.open}
                    openIcon={Route}
                    withoutStats
                    body={<LegendaryCardBody entry={entry} data={data} lang={lang} t={t} />}
                    action={
                      <button
                        type="button"
                        onClick={() => setStatsId(entry.dexId)}
                        className="relative z-10 min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 py-1 text-[12px] font-semibold text-slate-300 hover:border-violet-400/60 hover:text-violet-200 cursor-pointer"
                      >
                        <BarChart3 className="h-3.5 w-3.5" />
                        {t.detailOpen}
                      </button>
                    }
                    shortcuts={<PlanButtons dexId={entry.dexId} name={byDex.get(entry.dexId)!.name} onOpenBuilds={onOpenBuilds} onHunt={handleHunt} t={t} />}
                    t={t}
                  />
                );
              })}
            </div>
          )}

          {visibleCount < results.length && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-fuchsia-400/60 hover:bg-slate-800 cursor-pointer"
              >
                {t.loadMore} ({results.length - visibleCount})
              </button>
            </div>
          )}
        </>
      )}

      {hunting && hunt.count > 0 && <HuntBar t={t} />}

      {selected && data && (
        <LegendaryModal
          key={selected.dexId}
          pokemon={byDex.get(selected.dexId)!}
          entry={selected}
          data={data}
          onClose={() => onSelect(null)}
          onOpenStats={() => setStatsId(selected.dexId)}
          onOpenBuilds={onOpenBuilds}
          onHunt={handleHunt}
          onOpenFood={onOpenFood}
          onOpenShiny={onOpenShiny}
          onOpenRaid={onOpenRaid}
          lang={lang}
          t={t}
        />
      )}
      {stats && <BackToClose onClose={() => setStatsId(null)} />}
      {stats && (
        <PokemonDetailModal
          pokemon={stats}
          onOpenBuilds={onOpenBuilds}
          onOpenFood={onOpenFood}
          onOpenShiny={onOpenShiny}
          onOpenLegendary={(dexId) => {
            setStatsId(null);
            onSelect(dexId);
          }}
          onClose={() => setStatsId(null)}
          onTypeClick={onJumpToSpawnType}
          lang={lang}
          t={t}
        />
      )}
    </section>
  );
};
