import React, { useEffect, useMemo, useState } from 'react';
import { Coins, Search, X } from 'lucide-react';
import type { ItemGroup, Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { useItems } from '../utils/pokemonDetails';
import { ITEM_GROUPS, findItemId, getItemWays, searchItems } from '../utils/itemFinder';
import { PageNotes } from '../components/PageNotes';
import { ItemIcon } from '../components/items/ItemIcon';
import { ItemModal } from '../components/items/ItemModal';
import { getWayLine, placeName, type WayTexts } from '../components/items/WayDetails';
import { formatMoney } from '../utils/money';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { AreaCard } from '../components/AreaCard';
import { ITEM_LOOKS } from '../components/cardLooks';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';

interface ItemsPageProps {
  spawns: SpawnEntry[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onOpenDrops: (id: string) => void;
  onOpenEvolution: (id: string) => void;
  onOpenBreeding: () => void;
  onOpenMoney: (goal: number, item: string) => void;
  onOpenLegendary: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const PAGE_SIZE = 48;

export const ItemsPage: React.FC<ItemsPageProps> = ({ spawns, selectedId, onSelect, onOpenDrops, onOpenEvolution, onOpenBreeding, onOpenMoney, onOpenLegendary, lang, t }) => {
  const i = t.items;
  const { data, failed, retry } = useItems();
  const [search, setSearch] = useFilter('items', 'q');
  const [group, setGroup] = useFilter('items', 'group', ITEM_GROUPS);
  const [buy, setBuy] = useFilter('items', 'buy', ['1']);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  useEffect(() => setVisibleCount(PAGE_SIZE), [search, group, buy]);

  const results = useMemo(() => (data ? searchItems(data, group, search).filter(({ item }) => !buy || item.shops) : []), [data, group, search, buy]);
  const byDex = useMemo(() => {
    const map = new Map<number, SpawnEntry>();
    for (const s of spawns) if (s.dexId && !map.has(s.dexId)) map.set(s.dexId, s);
    return map;
  }, [spawns]);
  const texts: WayTexts | null = data && { data, pokemonOf: (dex) => byDex.get(dex), lang, t };
  const selected = data && selectedId ? findItemId(data, selectedId) : undefined;
  const shown = results.slice(0, visibleCount);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={i.title} subtitle={i.subtitle} />

      <Panel raised>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={i.search}
            aria-label={i.search}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2.5 pl-9 pr-9 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-amber-300"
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
        <SearchHints
          tab="items"
          query={search}
          onQuery={setSearch}
          found={data ? results.length : undefined}
          filtered={Boolean(group || buy)}
          onClearFilters={() => {
            setGroup('');
            setBuy('');
          }}
          countAll={() => searchItems(data!, '', search).length}
          lang={lang}
          t={t}
        />
        <div role="group" aria-label={i.groupLabel} className="mt-3 flex flex-wrap gap-1.5">
          {(['', ...ITEM_GROUPS] as const).map((g) => {
            const look = g && ITEM_LOOKS[g];
            return (
              <button
                key={g}
                type="button"
                aria-pressed={group === g}
                onClick={() => setGroup(g)}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer sm:min-h-9 ${
                  group === g ? 'border-amber-300 bg-amber-300 text-slate-950' : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                {look && <look.icon className={`h-4 w-4 ${group === g ? '' : look.mark}`} />}
                {g ? i.groups[g] : i.all}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-pressed={Boolean(buy)}
          onClick={() => setBuy(buy ? '' : '1')}
          className={`mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
            buy ? 'border-emerald-400 bg-emerald-400 text-slate-950' : 'border-emerald-400/50 bg-emerald-400/10 text-emerald-200 hover:bg-emerald-400/20'
          }`}
        >
          <Coins className="h-3.5 w-3.5" />
          {i.canBuy}
        </button>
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
          <div className="my-4 flex min-h-7 items-center justify-between gap-2 text-xs font-medium text-slate-400">
            <span aria-live="polite">{i.count(shown.length, results.length)}</span>
            {(search || group || buy) && (
              <ClearButton
                onClick={() => {
                  setSearch('');
                  setGroup('');
                  setBuy('');
                }}
                compact
              >
                {t.resetFilters}
              </ClearButton>
            )}
          </div>

          {results.length === 0 ? (
            <NoResults query={search} title={i.noResults} hint={i.noResultsHint} t={t} />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map(({ id, item }) => {
                const [best, ...others] = getItemWays(texts.data, item);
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

          {visibleCount < results.length && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-amber-300/60 hover:bg-slate-800 cursor-pointer"
              >
                {t.loadMore} ({results.length - visibleCount})
              </button>
            </div>
          )}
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
          onOpenLegendary={onOpenLegendary}
        />
      )}
    </section>
  );
};
