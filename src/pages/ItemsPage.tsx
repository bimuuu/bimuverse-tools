import React, { useMemo } from 'react';
import { Coins } from 'lucide-react';
import type { Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { useItems } from '../utils/pokemonDetails';
import { filterItems, findItemId, getItemWays, ITEM_GROUPS, ITEM_WAYS, searchItems } from '../utils/itemFinder';
import { PageNotes } from '../components/PageNotes';
import { ItemIcon } from '../components/items/ItemIcon';
import { ItemModal } from '../components/items/ItemModal';
import { getWayLine, placeName, type WayTexts } from '../components/items/WayDetails';
import { formatMoney } from '../utils/money';
import { useShownCount } from '../utils/shownCount';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { AreaCard } from '../components/AreaCard';
import { ITEM_LOOKS } from '../components/cardLooks';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { FilterBar, getResultsId } from '../components/FilterParts';
import { ItemFilters } from '../components/items/ItemFilters';
import { MoreButton } from '../components/MoreButton';
import { useByDex } from '../utils/byDex';

interface ItemsPageProps {
  spawns: SpawnEntry[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onOpenDrops: (id: string) => void;
  onOpenEvolution: (id: string) => void;
  onOpenBreeding: () => void;
  onOpenMoney: (goal: number, item: string) => void;
  onOpenBasket: () => void;
  onOpenLegendary: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const PAGE_SIZE = 48;

export const ItemsPage: React.FC<ItemsPageProps> = ({ spawns, selectedId, onSelect, onOpenDrops, onOpenEvolution, onOpenBreeding, onOpenMoney, onOpenBasket, onOpenLegendary, lang, t }) => {
  const i = t.items;
  const { data, failed, retry } = useItems();
  const [search, setSearch] = useFilter('items', 'q');
  const [group, setGroup] = useFilter('items', 'group', ITEM_GROUPS);
  const [way, setWay] = useFilter('items', 'way', ITEM_WAYS);
  const [visibleCount, setVisibleCount] = useShownCount('items', PAGE_SIZE, [search, group, way]);

  const { list: results, counts } = useMemo(() => (data ? filterItems(data, { group, way }, search) : { list: [], counts: { group: {}, way: {} } }), [data, group, way, search]);
  const byDex = useByDex(spawns);
  const texts: WayTexts | null = data && { data, pokemonOf: (dex) => byDex.get(dex), lang, t };
  const selected = data && selectedId ? findItemId(data, selectedId) : undefined;
  const shown = results.slice(0, visibleCount);
  /** In words, to take them off while the buttons are folded away. */
  const active = [group && { label: i.groups[group], clear: () => setGroup('') }, way && { label: i.ways[way], clear: () => setWay('') }].filter((x) => x !== '');
  const clearFilters = () => {
    setGroup('');
    setWay('');
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={i.title} subtitle={i.subtitle} />

      <Panel raised>
        <FilterBar id="items-filters" search={search} onSearch={setSearch} placeholder={i.search} active={active} accent="amber" found={data ? results.length : undefined} t={t}>
          <ItemFilters group={group} onGroup={setGroup} way={way} onWay={setWay} counts={counts} t={t} />
        </FilterBar>
        <SearchHints
          tab="items"
          query={search}
          onQuery={setSearch}
          found={data ? results.length : undefined}
          filtered={active.length > 0}
          onClearFilters={clearFilters}
          countAll={() => searchItems(data!, '', search).length}
          lang={lang}
          t={t}
        />
      </Panel>

      {failed ? (
        <LoadError onRetry={retry} className="mt-4" t={t} />
      ) : !texts ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 grid animate-pulse grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }, (_, n) => (
            <div key={n} className="h-48 rounded-2xl bg-slate-800/60" />
          ))}
        </div>
      ) : (
        <>
          <div id={getResultsId('items-filters')} tabIndex={-1} className="my-4 flex min-h-7 scroll-mt-32 outline-none items-center justify-between gap-2 text-xs font-medium text-slate-400">
            <span aria-live="polite">{results.length > 0 && i.count(shown.length, results.length)}</span>
            {(search || active.length > 0) && (
              <ClearButton
                onClick={() => {
                  setSearch('');
                  clearFilters();
                }}
                compact
              >
                {t.resetFilters}
              </ClearButton>
            )}
          </div>

          {results.length === 0 ? (
            <NoResults query={search} title={i.noResults} hint={i.noResultsHint} />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map(({ id, item }) => {
                const ways = getItemWays(texts.data, item);
                // The way that was asked for, or else the easiest.
                const best = ways.find((w) => w.kind === way) ?? ways[0];
                const others = ways.filter((w) => w !== best);
                const kind = group || item.groups![0];
                const look = ITEM_LOOKS[kind];
                return (
                  <AreaCard
                    key={id}
                    look={look}
                    icon={look.icon}
                    picture={
                      <span className="relative shrink-0 rounded-xl bg-slate-950/50 p-2">
                        <ItemIcon id={id} className="card-picture h-14 w-14" />
                      </span>
                    }
                    title={item.name}
                    subtitle={[lang === 'th' && item.th, i.groups[kind]].filter(Boolean).join(' · ')}
                    star={{ id, t }}
                    onClick={() => onSelect(id)}
                  >
                    <span className="w-full rounded-xl bg-slate-800/80 px-3 py-2">
                      <span className="flex min-h-7 items-center justify-between gap-2">
                        <span className={`text-xs font-bold ${best && best.kind !== 'gacha' ? 'text-amber-200' : 'text-slate-300'}`}>{best && i.ways[best.kind]}</span>
                        {item.shops && (
                          <span className="flex shrink-0 items-center gap-1 rounded-lg bg-emerald-300 px-2 py-0.5 text-sm font-extrabold tabular-nums text-slate-950">
                            <Coins className="h-4 w-4" />
                            <span className="sr-only">{i.ways.shop}</span>
                            {formatMoney(item.shops[0][1])}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-white">
                        {!best ? i.none : best.kind === 'shop' ? placeName(texts, best.shops[0][0]) : getWayLine(best, texts)}
                      </span>
                    </span>
                    {others.length > 0 && (
                      <span className="mt-auto w-full truncate px-1 text-xs text-slate-300">
                        {i.moreWays(others.length)} · {others.map((w) => i.ways[w.kind]).join(', ')}
                      </span>
                    )}
                  </AreaCard>
                );
              })}
            </div>
          )}

          <MoreButton left={results.length - visibleCount} onClick={() => setVisibleCount((c) => c + PAGE_SIZE)} accent="amber" className="mt-8" t={t} />
        </>
      )}

      <PageNotes notes={i.rules} className="mt-6" t={t} />

      {selected && texts && (
        <ItemModal
          key={selected}
          id={selected}
          texts={texts}
          onClose={() => onSelect(null)}
          onOpenItem={onSelect}
          onOpenDrops={onOpenDrops}
          onOpenEvolution={onOpenEvolution}
          onOpenBreeding={onOpenBreeding}
          onOpenMoney={onOpenMoney}
          onOpenBasket={onOpenBasket}
          onOpenLegendary={onOpenLegendary}
        />
      )}
    </section>
  );
};
