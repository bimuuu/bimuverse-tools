import React, { useMemo } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import type { Berry, Language } from '../types';
import type { Translations } from '../i18n/translations';
import { useBerries } from '../utils/pokemonDetails';
import { BERRY_USES, biomesOfBerry, findBerry, planRoutes, searchBerries } from '../utils/berries';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { PageNotes } from '../components/PageNotes';
import { AreaCard } from '../components/AreaCard';
import { BERRY_LOOKS } from '../components/cardLooks';
import { BerryPicture } from '../components/berries/BerryPicture';
import { BerryModal } from '../components/berries/BerryModal';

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
  const results = useMemo(() => (data ? searchBerries(data, use, search) : []), [data, use, search]);
  const routes = useMemo(() => data && planRoutes(data), [data]);
  const selected = data && findBerry(data, selectedId);

  /** The easiest way in two short lines. */
  const howToGet = (berry: Berry): [string, string] => {
    if (berry.wild === 'any') return [b.pickWild, b.anyBiome];
    if (berry.wild === 'mirage') return [b.pickWild, b.mirage];
    if (berry.wild) return [b.pickWild, biomesOfBerry(data!, berry).map((x) => (lang === 'th' && x.th) || x.name).join(', ')];
    if (berry.shop) return [b.buy(t.items.price(berry.shop.price)), berry.shop[lang]];
    const route = routes!.get(berry.id)!;
    const { a, b: other } = route[route.length - 1];
    return [b.crossTitle(route.length), [a, other].map((x) => x.name.replace(/ Berry$/, '')).join(' + ')];
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{b.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{b.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={b.search}
            aria-label={b.search}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2.5 pl-9 pr-9 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-blue-400"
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
          tab="berries"
          query={search}
          onQuery={setSearch}
          found={data ? results.length : undefined}
          filtered={Boolean(use)}
          onClearFilters={() => setUse('')}
          countAll={() => searchBerries(data!, '', search).length}
          lang={lang}
          t={t}
        />
        <p id="berry-uses" className="mt-3 text-xs font-semibold text-slate-300">
          {b.useLabel}
        </p>
        <div role="group" aria-labelledby="berry-uses" className="mt-1.5 flex flex-wrap gap-1.5">
          {(['', ...BERRY_USES] as const).map((u) => {
            const look = u && BERRY_LOOKS[u];
            return (
              <button
                key={u}
                type="button"
                aria-pressed={use === u}
                onClick={() => setUse(u)}
                className={`inline-flex min-h-10 sm:min-h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                  use === u ? 'border-blue-400 bg-blue-400 text-slate-950' : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                {look && <look.icon className={`h-4 w-4 ${use === u ? '' : look.mark}`} />}
                {u ? b.uses[u] : t.items.all}
              </button>
            );
          })}
        </div>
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
          {Array.from({ length: 9 }, (_, n) => (
            <div key={n} className="h-44 rounded-2xl bg-slate-800/60" />
          ))}
        </div>
      ) : (
        <>
          <div className="my-4 flex min-h-7 items-center justify-between gap-2 text-xs font-medium text-slate-400">
            <span aria-live="polite">{b.count(results.length)}</span>
            {(search || use) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setUse('');
                }}
                className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.resetFilters}
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <NoResults query={search} title={b.noResults} hint={use ? b.noResultsHint : undefined} t={t} />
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
