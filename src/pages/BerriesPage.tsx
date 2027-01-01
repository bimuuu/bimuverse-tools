import React, { useMemo } from 'react';
import type { Berry, Language } from '../types';
import type { Translations } from '../i18n/translations';
import { useBerries } from '../utils/pokemonDetails';
import { BERRY_USES, BERRY_WAYS, biomesOfBerry, filterBerries, findBerry, planRoutes, searchBerries } from '../utils/berries';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { PageNotes } from '../components/PageNotes';
import { AreaCard } from '../components/AreaCard';
import { BERRY_LOOKS } from '../components/cardLooks';
import { BerryPicture } from '../components/berries/BerryPicture';
import { BerryModal } from '../components/berries/BerryModal';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { FilterBar, getResultsId } from '../components/FilterParts';
import { BerryFilters } from '../components/berries/BerryFilters';

interface BerriesPageProps {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onOpenFood: () => void;
  lang: Language;
  t: Translations;
}

export const BerriesPage: React.FC<BerriesPageProps> = ({ selectedId, onSelect, onOpenFood, lang, t }) => {
  const b = t.berries;
  const { data, failed, retry } = useBerries();
  const [search, setSearch] = useFilter('berries', 'q');
  const [use, setUse] = useFilter('berries', 'use', BERRY_USES);
  const [way, setWay] = useFilter('berries', 'way', BERRY_WAYS);
  const { list: results, counts } = useMemo(() => (data ? filterBerries(data, { use, way }, search) : { list: [], counts: { use: {}, way: {} } }), [data, use, way, search]);
  const routes = useMemo(() => data && planRoutes(data), [data]);
  const selected = data && findBerry(data, selectedId);

  /** In words, to take them off while the buttons are folded away. */
  const active = [use && { label: b.uses[use], clear: () => setUse('') }, way && { label: b.getWays[way], clear: () => setWay('') }].filter((x) => x !== '');
  const clearFilters = () => {
    setUse('');
    setWay('');
  };

  /** The easiest way in two short lines, or the one that was asked for. */
  const howToGet = (berry: Berry): [string, string] => {
    if (way === 'shop' && berry.shop) return [b.buy(t.items.price(berry.shop.price)), berry.shop[lang]];
    if (berry.wild === 'any') return [b.pickWild, b.anyBiome];
    if (berry.wild === 'mirage') return [b.pickWild, b.mirage];
    if (berry.wild) return [b.pickWild, biomesOfBerry(data!, berry).map((x) => x.name).join(', ')];
    if (berry.shop) return [b.buy(t.items.price(berry.shop.price)), berry.shop[lang]];
    const route = routes!.get(berry.id)!;
    const { a, b: other } = route[route.length - 1];
    return [b.crossTitle(route.length), [a, other].map((x) => x.name.replace(/ Berry$/, '')).join(' + ')];
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={b.title} subtitle={b.subtitle} />

      <Panel raised>
        <FilterBar id="berries-filters" search={search} onSearch={setSearch} placeholder={b.search} active={active} accent="blue" found={data ? results.length : undefined} t={t}>
          <BerryFilters use={use} onUse={setUse} way={way} onWay={setWay} counts={counts} t={t} />
        </FilterBar>
        <SearchHints
          tab="berries"
          query={search}
          onQuery={setSearch}
          found={data ? results.length : undefined}
          filtered={active.length > 0}
          onClearFilters={clearFilters}
          countAll={() => searchBerries(data!, search).length}
          lang={lang}
          t={t}
        />
      </Panel>

      {failed ? (
        <LoadError onRetry={retry} className="mt-4" t={t} />
      ) : !data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 grid animate-pulse grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }, (_, n) => (
            <div key={n} className="h-44 rounded-2xl bg-slate-800/60" />
          ))}
        </div>
      ) : (
        <>
          <div id={getResultsId('berries-filters')} tabIndex={-1} className="my-4 flex min-h-7 scroll-mt-32 outline-none items-center justify-between gap-2 text-xs font-medium text-slate-400">
            <span aria-live="polite">{results.length > 0 && b.count(results.length)}</span>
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
            <NoResults query={search} title={b.noResults} hint={active.length ? b.noResultsHint : undefined} />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((berry) => {
                const [how, where] = howToGet(berry);
                return (
                  <AreaCard
                    key={berry.id}
                    look={BERRY_LOOKS[berry.use]}
                    icon={BERRY_LOOKS[berry.use].icon}
                    picture={
                      <span className="relative shrink-0 rounded-xl bg-slate-950/50 p-2">
                        <BerryPicture berry={berry} className="h-16 w-16" />
                      </span>
                    }
                    title={berry.name}
                    subtitle={[lang === 'th' && berry.th, b.uses[berry.use]].filter(Boolean).join(' · ')}
                    star={{ id: berry.id, t }}
                    onClick={() => onSelect(berry.id)}
                  >
                    <span className="w-full rounded-xl bg-slate-800/80 px-3 py-2">
                      <span className="block text-xs font-bold text-amber-200">{how}</span>
                      <span className="block truncate text-sm font-semibold text-white">{where}</span>
                    </span>
                    <span className="line-clamp-2 min-h-8 px-1 text-xs leading-4 text-slate-200">{(lang === 'th' && berry.descTh) || berry.desc}</span>
                  </AreaCard>
                );
              })}
            </div>
          )}
        </>
      )}

      <PageNotes notes={b.rules} className="mt-6" t={t} />

      {data && routes && selected && (
        <BerryModal key={selected.id} data={data} berry={selected} routes={routes} onClose={() => onSelect(null)} onOpenBerry={onSelect} onOpenFood={onOpenFood} lang={lang} t={t} />
      )}
    </section>
  );
};
