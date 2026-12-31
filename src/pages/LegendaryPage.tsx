import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, MapPin, Package, Repeat, RotateCcw, Route, Search, X } from 'lucide-react';
import type { Language, LegendaryRegion, LegendaryWay, PokemonType, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { LEGENDARY_REGIONS, LEGENDARY_WAYS, WAY_STYLES, getLevels, getPlaceLabel } from '../utils/legendary';
import { useLegendary } from '../utils/pokemonDetails';
import { matchPokemon } from '../utils/searchName';
import { FilterSelect } from '../components/FilterSelect';
import { LegendaryModal } from '../components/legendary/LegendaryModal';
import { PokemonCard } from '../components/pokemon/PokemonCard';
import { PokemonDetailModal } from '../components/pokemon/PokemonDetailModal';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { BackToClose } from '../utils/pageHistory';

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
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  useEffect(() => setVisibleCount(PAGE_SIZE), [search, way, region]);
  const [statsId, setStatsId] = useState<number | null>(null);

  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId, s])), [spawns]);
  const results = useMemo(() => {
    const query = search.trim();
    return (data?.list ?? []).filter(
      (e) => (!way || e.way === way) && (!region || e.region === region) && (!query || matchPokemon(byDex.get(e.dexId)!, query) >= 0),
    );
  }, [data, byDex, search, way, region]);

  const selected = data?.list.find((e) => e.dexId === selectedDexId);
  const stats = statsId === null ? undefined : byDex.get(statsId);
  const hasFilters = Boolean(search || way || region);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{l.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{l.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="relative w-full lg:w-80 lg:shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={l.search}
            aria-label={l.search}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2 pl-9 pr-9 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-fuchsia-400"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label={t.clearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="grid flex-1 grid-cols-2 gap-2.5">
          <FilterSelect
            id="legendary-way"
            label={l.wayLabel}
            value={way}
            onChange={(v) => setWay(v as LegendaryWay | '')}
            options={LEGENDARY_WAYS.map((w) => ({ value: w, label: l.ways[w] }))}
            allLabel={t.allOption}
            accent="fuchsia"
          />
          <FilterSelect
            id="legendary-region"
            label={l.regionLabel}
            value={region}
            onChange={(v) => setRegion(v as LegendaryRegion | '')}
            options={LEGENDARY_REGIONS.map((r) => ({ value: r, label: l.regions[r] }))}
            allLabel={t.allOption}
            accent="fuchsia"
          />
        </div>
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
      </div>

      {failed ? (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button type="button" onClick={retry} className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer">
            {t.retry}
          </button>
        </div>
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
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setWay('');
                  setRegion('');
                }}
                className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.resetFilters}
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <NoResults query={search} title={l.noResults} hint={l.noResultsHint} t={t} />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.slice(0, visibleCount).map((entry) => {
                const levels = getLevels(entry);
                const needs = entry.need?.map(([id, n]) => `${data.items[id].en}${n > 1 ? ` ×${n}` : ''}`).join(', ');
                return (
                  <PokemonCard
                    key={entry.dexId}
                    entry={byDex.get(entry.dexId)!}
                    onTypeClick={onJumpToSpawnType}
                    onOpenDetail={onSelect}
                    openLabel={l.open}
                    openIcon={Route}
                    body={
                      <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                        <div className="flex flex-wrap gap-1.5">
                          <span className={`rounded-md border px-1.5 py-0.5 text-[12px] font-semibold ${WAY_STYLES[entry.way]}`}>{l.ways[entry.way]}</span>
                          {levels && <span className="rounded-md border border-slate-700/80 bg-slate-950/80 px-1.5 py-0.5 text-[12px] font-semibold">{l.levels(...levels)}</span>}
                          {entry.region !== 'kanto' && (
                            <span className="rounded-md border border-slate-700/80 bg-slate-950/80 px-1.5 py-0.5 text-[12px] font-semibold">{l.regions[entry.region]}</span>
                          )}
                        </div>
                        <p className="flex items-start gap-2">
                          <MapPin className="mt-px h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          <span className="line-clamp-1">{getPlaceLabel(data, entry, lang, t)}</span>
                        </p>
                        {needs && (
                          <p className="flex items-start gap-2">
                            <Package className="mt-px h-3.5 w-3.5 shrink-0 text-fuchsia-300" />
                            <span className="line-clamp-1">{needs}</span>
                          </p>
                        )}
                        {entry.again && (
                          <p className="flex items-start gap-2">
                            <Repeat className="mt-px h-3.5 w-3.5 shrink-0 text-yellow-300" />
                            <span className="line-clamp-1">{t.shiny.again[entry.again.kind].label}</span>
                          </p>
                        )}
                      </div>
                    }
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

      {selected && data && (
        <LegendaryModal
          key={selected.dexId}
          pokemon={byDex.get(selected.dexId)!}
          entry={selected}
          data={data}
          onClose={() => onSelect(null)}
          onOpenStats={() => setStatsId(selected.dexId)}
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
