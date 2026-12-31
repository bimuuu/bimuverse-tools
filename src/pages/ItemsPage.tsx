import React, { useEffect, useMemo, useState } from 'react';
import { Coins, RotateCcw, Search, X } from 'lucide-react';
import type { ItemGroup, Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { useItems } from '../utils/pokemonDetails';
import { ITEM_GROUPS, findItemId, getItemWays, searchItems } from '../utils/itemFinder';
import { PageNotes } from '../components/PageNotes';
import { ItemIcon } from '../components/items/ItemIcon';
import { ItemModal } from '../components/items/ItemModal';
import { getWayLine, type WayTexts } from '../components/items/WayDetails';
import { formatMoney } from '../utils/money';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';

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
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{i.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{i.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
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
          {(['', ...ITEM_GROUPS] as const).map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={group === g}
              onClick={() => setGroup(g)}
              className={`min-h-9 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                group === g ? 'border-amber-300 bg-amber-300 text-slate-950' : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              {g ? i.groups[g] : i.all}
            </button>
          ))}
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
      </div>

      {failed ? (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button type="button" onClick={retry} className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer">
            {t.retry}
          </button>
        </div>
      ) : !texts ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 grid animate-pulse grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }, (_, n) => (
            <div key={n} className="h-36 rounded-2xl bg-slate-800/60" />
          ))}
        </div>
      ) : (
        <>
          <div className="my-4 flex min-h-7 items-center justify-between gap-2 text-xs font-medium text-slate-400">
            <span aria-live="polite">{i.count(shown.length, results.length)}</span>
            {(search || group || buy) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setGroup('');
                  setBuy('');
                }}
                className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.resetFilters}
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <NoResults query={search} title={i.noResults} hint={i.noResultsHint} t={t} />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map(({ id, item }) => {
                const [best, ...others] = getItemWays(texts.data, item);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelect(id)}
                    className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-left transition-colors hover:border-slate-700 hover:bg-slate-900 cursor-pointer"
                  >
                    <span className="flex w-full items-center gap-3">
                      <span className="flex shrink-0 items-center justify-center rounded-xl border border-slate-700/70 bg-slate-950/70 p-1.5">
                        <ItemIcon id={id} className="h-16 w-16" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-base font-extrabold leading-tight text-white">{item.name}</span>
                        <span className="mt-0.5 block min-h-4 truncate text-xs text-slate-300">{(lang === 'th' && item.th) || i.groups[item.groups![0]]}</span>
                        {item.shops && (
                          <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-emerald-300 px-2 py-0.5 text-base font-extrabold tabular-nums text-slate-950">
                            <Coins className="h-4 w-4" />
                            <span className="sr-only">{i.ways.shop}</span>
                            {formatMoney(item.shops[0][1])}
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="w-full rounded-xl border border-slate-800/80 bg-slate-950/50 px-3 py-2">
                      <span className={`block text-[12px] font-semibold ${best && best.kind !== 'gacha' ? 'text-amber-200' : 'text-slate-400'}`}>{best ? i.ways[best.kind] : ' '}</span>
                      <span className="line-clamp-2 min-h-10 text-sm leading-5 text-slate-200">{best ? getWayLine(best, texts) : i.none}</span>
                    </span>
                    {others.length > 0 && <span className="mt-auto w-full border-t border-slate-800/70 pt-2.5 text-xs text-slate-300">{i.moreWays(others.length)}</span>}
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
