import React, { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import type { Language, PokemonType, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { useDrops } from '../utils/pokemonDetails';
import {
  DROP_GROUPS,
  DROP_WAYS,
  formatAmount,
  formatChance,
  getDropItems,
  getJobGroups,
  getPastureRate,
  type DropGroup,
  type DropSource,
  type DropWay,
} from '../utils/drops';
import { matchPokemon } from '../utils/searchName';
import { FilterSelect } from '../components/FilterSelect';
import { BigSprite } from '../components/BigSprite';
import { PastureNotes } from '../components/drops/DropTables';
import { ItemSourcesModal } from '../components/drops/ItemSourcesModal';
import { PastureJobCard } from '../components/drops/PastureJobCard';
import { PokemonDetailModal } from '../components/pokemon/PokemonDetailModal';
import { ItemIcon } from '../components/items/ItemIcon';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { BackToClose } from '../utils/pageHistory';

export interface DropsSelection {
  view: 'items' | 'jobs';
  /** Item whose sources are open. */
  item?: string;
}

interface DropsPageProps {
  spawns: SpawnEntry[];
  selection: DropsSelection;
  onChange: (selection: DropsSelection) => void;
  onJumpToSpawnType: (type: PokemonType) => void;
  onJumpToPokemon: (name: string) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenFood: (dexId: number, form?: string) => void;
  onOpenLegendary: (dexId: number) => void;
  onOpenShiny: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const PAGE_SIZE = 48;
const VIEWS = ['items', 'jobs'] as const;
const JOB_KINDS = ['make', 'harvest', 'help'] as const;

export const DropsPage: React.FC<DropsPageProps> = ({
  spawns,
  selection,
  onChange,
  onJumpToSpawnType,
  onJumpToPokemon,
  onOpenBuilds,
  onOpenFood,
  onOpenLegendary,
  onOpenShiny,
  lang,
  t,
}) => {
  const { data, failed, retry } = useDrops();
  const [search, setSearch] = useFilter('drops', 'q');
  const [group, setGroup] = useFilter('drops', 'group', DROP_GROUPS);
  const [way, setWay] = useFilter('drops', 'way', DROP_WAYS);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [opened, setOpened] = useState<DropSource | null>(null);
  useEffect(() => setVisibleCount(PAGE_SIZE), [search, group, way]);

  const items = useMemo(() => (data ? getDropItems(data, spawns) : []), [data, spawns]);
  const [results, everywhere] = useMemo(() => {
    const query = search.trim().toLowerCase();
    // Also what a Pokémon drops, when its name is typed. Another spelling only counts if none starts that way.
    const ranked = query ? spawns.map((s) => ({ s, rank: matchPokemon(s, query) })) : [];
    const starting = ranked.filter(({ rank }) => rank === 0 || rank === 1);
    const dropping = new Set((starting.length ? starting : ranked.filter(({ rank }) => rank === 3)).map(({ s }) => s));
    const find = (list: typeof items) => {
      if (!query) return list;
      const byItem = list.filter((i) => i.name.toLowerCase().includes(query) || i.th?.includes(query));
      const byPokemon = list.filter((i) => !byItem.includes(i) && query.length > 2 && i.sources.some((s) => dropping.has(s.pokemon)));
      return [...byItem, ...byPokemon];
    };
    const filtered = items.filter(
      (item) =>
        (!group || item.group === group) &&
        (!way || (way === 'job' ? item.jobs.length > 0 : item.sources.length > 0 && (way === 'defeat' || !item.noPasture))),
    );
    return [find(filtered), () => find(items).length];
  }, [items, spawns, search, group, way]);

  const shown = results.slice(0, visibleCount);
  const selected = selection.item ? items.find((i) => i.id === selection.item) : undefined;
  const hasFilters = Boolean(search || group || way);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{t.drops.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{t.drops.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
        <div role="group" aria-label={t.drops.title} className="grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-950/60 p-1 sm:w-96">
          {VIEWS.map((view) => (
            <button
              key={view}
              type="button"
              aria-pressed={selection.view === view}
              onClick={() => onChange({ view })}
              className={`min-h-9 rounded-lg text-sm font-semibold cursor-pointer ${
                selection.view === view ? 'bg-lime-400 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.drops.views[view]}
            </button>
          ))}
        </div>

        {selection.view === 'items' && (
          <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-end">
            <div className="relative w-full lg:w-80 lg:shrink-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.drops.search}
                aria-label={t.drops.search}
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2 pl-9 pr-9 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-lime-500"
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
                id="drops-group"
                label={t.drops.groupLabel}
                value={group}
                onChange={(v) => setGroup(v as DropGroup | '')}
                options={DROP_GROUPS.map((g) => ({ value: g, label: t.drops.groups[g] }))}
                allLabel={t.allOption}
                accent="lime"
              />
              <FilterSelect
                id="drops-way"
                label={t.drops.wayLabel}
                value={way}
                onChange={(v) => setWay(v as DropWay | '')}
                options={DROP_WAYS.map((w) => ({ value: w, label: t.drops.ways[w] }))}
                allLabel={t.allOption}
                accent="lime"
              />
            </div>
          </div>
        )}
        {selection.view === 'items' && (
          <SearchHints
            tab="drops"
            query={search}
            onQuery={setSearch}
            found={data ? results.length : undefined}
            filtered={Boolean(group || way)}
            onClearFilters={() => {
              setGroup('');
              setWay('');
            }}
            countAll={everywhere}
            lang={lang}
            t={t}
          />
        )}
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
            <div key={i} className="h-32 rounded-2xl bg-slate-800/60" />
          ))}
        </div>
      ) : selection.view === 'jobs' ? (
        <div className="mt-6 flex flex-col gap-6">
          <PastureNotes data={data} t={t} />
          {JOB_KINDS.map((kind) => (
            <section key={kind}>
              <h2 className="mb-3 text-lg font-bold text-white">{t.drops.jobKinds[kind]}</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {getJobGroups(data)
                  .filter((g) => g.text.kind === kind)
                  .map((g) => (
                    <PastureJobCard key={g.text.ids[0]} group={g} data={data} onTypeClick={onJumpToSpawnType} lang={lang} t={t} />
                  ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <>
          <div className="my-4 flex min-h-7 items-center justify-between gap-2 text-xs font-medium text-slate-400">
            <span>{t.drops.count(shown.length, results.length)}</span>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setGroup('');
                  setWay('');
                }}
                className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.resetFilters}
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <NoResults query={search} title={t.drops.noItems} hint={t.drops.noItemsHint} t={t} />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((item) => {
                const best = item.sources[0];
                const rate = best && getPastureRate(data, best.row);
                const job = item.jobs[0];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChange({ view: 'items', item: item.id })}
                    className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-left transition-colors hover:border-slate-700 hover:bg-slate-900 cursor-pointer"
                  >
                    <span className="flex w-full items-center gap-3">
                      <span className="flex shrink-0 items-center justify-center rounded-xl border border-slate-700/70 bg-slate-950/70 p-1.5">
                        <ItemIcon id={item.id} className="h-16 w-16" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-base font-extrabold leading-tight text-white">{item.name}</span>
                        <span className="mt-0.5 block min-h-4 truncate text-xs text-slate-300">{lang === 'th' ? item.th : t.drops.groups[item.group]}</span>
                      </span>
                    </span>
                    <span className="flex w-full items-center gap-2 rounded-xl border border-slate-800/80 bg-slate-950/50 p-2">
                      {best ? (
                        <BigSprite src={best.pokemon.sprite} className="h-14 w-14 shrink-0" />
                      ) : (
                        <span className="h-14" />
                      )}
                      <span className="min-w-0 flex-1 text-sm">
                        <span className="block text-[12px] text-slate-400">{best ? `${t.drops.best} · ${t.rarityLabel(best.pokemon.rarity)}` : t.drops.ways.job}</span>
                        <span className="block truncate font-semibold text-slate-100">{best ? best.pokemon.name : job.group.text.text[lang].name}</span>
                      </span>
                      <span className="shrink-0 text-right text-xs font-medium text-slate-300">
                        <span className={`block text-xl font-extrabold leading-tight tabular-nums ${rate == null ? 'text-white' : 'text-lime-300'}`}>
                          {rate != null ? formatAmount(rate) : formatChance((best?.row ?? job.row)[1])}
                        </span>
                        {rate != null ? t.drops.perHour : best ? t.drops.ways.defeat : t.drops.perRoundShort}
                      </span>
                    </span>
                    <span className="mt-auto w-full border-t border-slate-800/70 pt-2.5 text-xs text-slate-400">
                      {[
                        item.sources.length > 0 && t.drops.sources(new Set(item.sources.map((s) => s.pokemon.dexId)).size),
                        item.noPasture && t.drops.defeatOnly,
                        best && job && t.drops.ways.job,
                      ]
                        .filter(Boolean)
                        .join(' · ') || t.drops.jobOnly}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {visibleCount < results.length && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-lime-500/60 hover:bg-slate-800 cursor-pointer"
              >
                {t.loadMore} ({results.length - visibleCount})
              </button>
            </div>
          )}
        </>
      )}

      {selected && data && (
        <ItemSourcesModal
          key={selected.id}
          item={selected}
          data={data}
          onClose={() => onChange({ view: 'items' })}
          onOpenPokemon={setOpened}
          onViewSpawn={onJumpToPokemon}
          lang={lang}
          t={t}
        />
      )}
      {opened && <BackToClose onClose={() => setOpened(null)} />}
      {opened && (
        <PokemonDetailModal
          pokemon={opened.pokemon}
          startTab="drops"
          startForm={opened.form}
          onOpenBuilds={onOpenBuilds}
          onOpenFood={onOpenFood}
          onOpenLegendary={onOpenLegendary}
          onOpenShiny={onOpenShiny}
          onClose={() => setOpened(null)}
          onTypeClick={onJumpToSpawnType}
          lang={lang}
          t={t}
        />
      )}
    </section>
  );
};
