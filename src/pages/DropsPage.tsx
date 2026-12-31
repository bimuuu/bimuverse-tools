import React, { useMemo, useState } from 'react';
import { Box, Cherry, Package, Search, Sparkles, Tractor, X, type LucideIcon } from 'lucide-react';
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
} from '../utils/drops';
import { matchPokemon } from '../utils/searchName';
import { AreaCard } from '../components/AreaCard';
import { AREA_LOOKS, BERRY_LOOKS, RARITY_STYLES, TYPE_LOOKS, type CardLook } from '../components/cardLooks';
import { BigSprite } from '../components/BigSprite';
import { PastureNotes } from '../components/drops/DropTables';
import { ItemSourcesModal } from '../components/drops/ItemSourcesModal';
import { PastureJobCard } from '../components/drops/PastureJobCard';
import { PokemonDetailModal } from '../components/pokemon/PokemonDetailModal';
import { ItemIcon } from '../components/items/ItemIcon';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { useShownCount } from '../utils/shownCount';
import { BackToClose } from '../utils/pageHistory';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';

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
const VIEWS: ['items' | 'jobs', LucideIcon][] = [
  ['items', Package],
  ['jobs', Tractor],
];
const GROUP_LOOKS: Record<DropGroup, CardLook & { icon: LucideIcon }> = {
  evolution: { ...AREA_LOOKS.end, icon: Sparkles },
  berry: { ...BERRY_LOOKS.heal, icon: Cherry },
  cobblemon: { ...TYPE_LOOKS.water, icon: Package },
  minecraft: { ...AREA_LOOKS.desert, icon: Box },
};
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
  const [visibleCount, setVisibleCount] = useShownCount('drops', PAGE_SIZE, [search, group, way]);
  const [opened, setOpened] = useState<DropSource | null>(null);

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
      <PageHeader title={t.drops.title} subtitle={t.drops.subtitle} />

      <div role="group" aria-label={t.drops.title} className="mb-4 grid grid-cols-2 gap-2 sm:gap-3">
        {VIEWS.map(([view, Icon]) => {
          const on = selection.view === view;
          return (
            <button
              key={view}
              type="button"
              aria-pressed={on}
              onClick={() => onChange({ view })}
              className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 px-2 py-2 text-sm font-extrabold leading-tight sm:text-lg cursor-pointer ${
                on ? 'border-lime-300 bg-lime-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-lime-300/70'
              }`}
            >
              <Icon className={`h-6 w-6 shrink-0 ${on ? '' : 'text-lime-200'}`} />
              {t.drops.views[view]}
            </button>
          );
        })}
      </div>

      {selection.view === 'items' && (
        <Panel raised>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-300" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.drops.search}
              aria-label={t.drops.search}
              className="min-h-12 w-full rounded-xl border-2 border-slate-700 bg-slate-950/90 pl-11 pr-11 text-base text-white placeholder-slate-400 outline-none transition-colors focus:border-lime-300"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={t.clearSearch}
                className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
          <div role="group" aria-label={t.drops.groupLabel} className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {DROP_GROUPS.map((g) => {
              const { icon: Icon, tile } = GROUP_LOOKS[g];
              const on = group === g;
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setGroup(on ? '' : g)}
                  className={`flex min-h-12 items-center gap-2 rounded-xl border-2 px-2 py-1 text-left text-xs font-bold leading-tight sm:text-sm cursor-pointer ${
                    on ? 'border-lime-300 bg-lime-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-lime-300/70'
                  }`}
                >
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-950 ${on ? 'bg-white/60' : tile}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  {t.drops.groups[g]}
                </button>
              );
            })}
          </div>
          <div role="group" aria-labelledby="drops-way" className="mt-3 flex flex-wrap items-center gap-2">
            <span id="drops-way" className="w-full text-xs font-medium text-slate-300 sm:w-auto">
              {t.drops.wayLabel}
            </span>
            {DROP_WAYS.map((w) => (
              <button
                key={w}
                type="button"
                aria-pressed={way === w}
                onClick={() => setWay(way === w ? '' : w)}
                className={`min-h-10 rounded-xl border px-3 text-xs font-semibold sm:text-sm cursor-pointer ${
                  way === w ? 'border-lime-300 bg-lime-300 text-slate-950' : 'border-slate-700 bg-slate-950/60 text-slate-200 hover:border-lime-300/70'
                }`}
              >
                {t.drops.ways[w]}
              </button>
            ))}
          </div>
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
        </Panel>
      )}

      {failed ? (
        <LoadError onRetry={retry} className="mt-4" t={t} />
      ) : !data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 grid animate-pulse grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-800/60" />
          ))}
        </div>
      ) : selection.view === 'jobs' ? (
        <div className="flex flex-col gap-6">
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
          <PastureNotes data={data} t={t} />
        </div>
      ) : (
        <>
          <div className="my-4 flex min-h-7 items-center justify-between gap-2 text-xs font-medium text-slate-400">
            <span>{t.drops.count(shown.length, results.length)}</span>
            {hasFilters && (
              <ClearButton
                onClick={() => {
                  setSearch('');
                  setGroup('');
                  setWay('');
                }}
                compact
              >
                {t.resetFilters}
              </ClearButton>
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
                const others = new Set(item.sources.map((s) => s.pokemon.dexId)).size - 1;
                return (
                  <AreaCard
                    key={item.id}
                    look={GROUP_LOOKS[item.group]}
                    icon={GROUP_LOOKS[item.group].icon}
                    picture={
                      <span className="card-picture relative shrink-0 rounded-xl bg-slate-950/50 p-1.5">
                        <ItemIcon id={item.id} className="h-14 w-14" />
                      </span>
                    }
                    title={item.name}
                    subtitle={(lang === 'th' && item.th) || t.drops.groups[item.group]}
                    onClick={() => onChange({ view: 'items', item: item.id })}
                  >
                    <span className="flex w-full items-center gap-2.5">
                      {best ? (
                        <BigSprite src={best.pokemon.sprite} className="h-14 w-14 shrink-0" />
                      ) : (
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-800/80">
                          <Tractor className="h-7 w-7 text-lime-200" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs text-slate-300">{best ? t.drops.best : t.drops.ways.job}</span>
                        <span className="block break-words text-base font-extrabold leading-tight text-white">{best ? best.pokemon.name : job.group.text.text[lang].name}</span>
                        {best && (
                          <span className={`mt-1 inline-block rounded-md border px-1.5 text-[11px] font-semibold ${RARITY_STYLES[best.pokemon.rarity] ?? RARITY_STYLES.Unknown}`}>{t.rarityLabel(best.pokemon.rarity)}</span>
                        )}
                      </span>
                      <span className="shrink-0 text-right text-xs font-medium text-slate-200">
                        <span className={`block text-2xl font-extrabold leading-tight tabular-nums ${rate == null ? 'text-white' : 'text-lime-300'}`}>
                          {rate != null ? formatAmount(rate) : formatChance((best?.row ?? job.row)[1])}
                        </span>
                        {rate != null ? t.drops.perHour : best ? t.drops.ways.defeat : t.drops.perRoundShort}
                      </span>
                    </span>
                    {(others > 0 || (best && job)) && (
                      <span className="mt-auto block text-xs font-medium text-slate-300">
                        {[others > 0 && t.drops.moreSources(others), best && job && t.drops.ways.job].filter(Boolean).join(' · ')}
                      </span>
                    )}
                  </AreaCard>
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
