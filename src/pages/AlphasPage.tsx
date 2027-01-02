import React, { useDeferredValue, useMemo } from 'react';
import { Eye, PackageOpen, Search, Swords, TrendingUp, Users, type LucideIcon } from 'lucide-react';
import type { Language, PageTab, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { ALPHA_CATEGORIES, getAlphas, matchAlpha } from '../utils/alphas';
import { applyFilters } from '../utils/filterCounts';
import { parseTypePair, useFilter } from '../utils/pageFilters';
import { getCategoryChoices } from '../utils/pokemonCategories';
import { useAlphas } from '../utils/pokemonDetails';
import { PLACE_AREAS } from '../utils/places';
import { hasThai } from '../utils/searchName';
import { useShownCount } from '../utils/shownCount';
import { AlphaCard } from '../components/alphas/AlphaCard';
import { AlphaDetail } from '../components/alphas/AlphaDetail';
import { FightGuide } from '../components/alphas/FightGuide';
import { OtherWays } from '../components/alphas/OtherWays';
import { CATEGORY_TILES } from '../components/category/categoryLooks';
import { Choice } from '../components/Choices';
import { ClearButton } from '../components/ClearButton';
import { FilterBar, getResultsId, TileFilter, TypeFilter } from '../components/FilterParts';
import { AREA_ICONS, IconChoices } from '../components/IconChoices';
import { LoadError } from '../components/LoadError';
import { Modal } from '../components/Modal';
import { MoreButton } from '../components/MoreButton';
import { PageHeader } from '../components/PageHeader';
import { PageNotes } from '../components/PageNotes';
import { Panel } from '../components/Panel';
import { NoResults, SearchHints } from '../components/search/SearchHints';

interface AlphasPageProps {
  spawns: SpawnEntry[];
  /** Alpha whose window is open: "26" or "26-Alola". */
  selectedKey: string | null;
  onSelect: (key: string | null) => void;
  onOpenSpawn: (name: string) => void;
  onOpenPage: (tab: PageTab) => void;
  lang: Language;
  t: Translations;
}

const VIEWS = ['ways', 'fight'] as const;
const VIEW_ICONS: Record<'find' | (typeof VIEWS)[number], LucideIcon> = { find: Search, ways: PackageOpen, fight: Swords };
const SHOWN = 24;
const FILTERS_ID = 'alpha-filters';

/** Alphas: where one leads a herd, other ways to get one, and what to expect of the fight. */
export const AlphasPage: React.FC<AlphasPageProps> = ({ spawns, selectedKey, onSelect, onOpenSpawn, onOpenPage, lang, t }) => {
  const x = t.alphas;
  const { data, failed, retry } = useAlphas();
  const [view, setView] = useFilter('alphas', 'view', VIEWS);
  const [query, setQuery] = useFilter('alphas', 'q');
  const [category, setCategory] = useFilter('alphas', 'category', ALPHA_CATEGORIES);
  const [area, setArea] = useFilter('alphas', 'area', PLACE_AREAS);
  const [typeText, setType] = useFilter('alphas', 'type');
  const [visible, setVisible] = useShownCount('alphas', SHOWN);
  const type = parseTypePair(typeText)[0] ?? '';
  const text = useDeferredValue(query).trim();

  const alphas = useMemo(() => (data ? getAlphas(data, spawns) : []), [data, spawns]);
  const found = useMemo(
    () =>
      alphas
        .map((alpha) => ({ alpha, rank: text ? matchAlpha(alpha, text) : 0 }))
        .filter(({ rank }) => rank >= 0)
        .sort((a, b) => a.rank - b.rank)
        .map(({ alpha }) => alpha),
    [alphas, text],
  );
  const { list, counts } = useMemo(
    () => applyFilters(found, { category, area, type }, ({ row, entry }) => ({ category: getCategoryChoices(entry.name, row.dex), area: row.areas, type: row.types })),
    [found, category, area, type],
  );
  const chosen = Boolean(category || area || type);
  const selected = alphas.find(({ key }) => key === selectedKey);

  const change = (set: () => void) => {
    set();
    setVisible(SHOWN);
  };
  const clearChoices = () =>
    change(() => {
      setCategory('');
      setArea('');
      setType('');
    });

  /** In words, to take them off while the buttons are folded away. */
  const active = [
    category && { label: t.categoryNames[category], clear: () => change(() => setCategory('')) },
    area && { label: t.placesPage.areas[area], clear: () => change(() => setArea('')) },
    type && { label: t.typeNames[type], clear: () => change(() => setType('')) },
  ].filter((one) => one !== '');

  const facts: [LucideIcon, string, string, string][] = [
    [Eye, 'text-rose-300', ...x.facts.look],
    [Users, 'text-sky-300', ...x.facts.herd],
    [Search, 'text-emerald-300', ...x.facts.share(data?.share ?? 0.3)],
    [TrendingUp, 'text-amber-300', ...x.facts.level],
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} className="mb-4" />
      <div role="group" aria-label={x.show} className="grid grid-cols-3 gap-2 lg:max-w-2xl">
        {(['', ...VIEWS] as const).map((id) => {
          const Icon = VIEW_ICONS[id || 'find'];
          return (
            <Choice key={id} active={view === id} accent="violet" onClick={() => setView(id)} className="flex min-h-14 flex-col items-center justify-center gap-1 px-1 py-1.5 sm:flex-row sm:gap-2.5 sm:text-base">
              <Icon aria-hidden className="h-5 w-5 shrink-0" />
              {x.views[id || 'find']}
            </Choice>
          );
        })}
      </div>

      {failed ? (
        <LoadError onRetry={retry} className="mt-4" t={t} />
      ) : !data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : view === 'ways' ? (
        <OtherWays data={data} onOpenPage={onOpenPage} t={t} />
      ) : view === 'fight' ? (
        <FightGuide data={data} t={t} />
      ) : (
        <>
          <ul className="mt-4 grid grid-cols-2 gap-1.5 sm:gap-3 lg:grid-cols-4">
            {facts.map(([Icon, color, title, hint]) => (
              <li key={hint} className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/75 px-2.5 py-2 sm:gap-3 sm:rounded-2xl sm:p-3">
                <Icon aria-hidden className={`h-5 w-5 shrink-0 sm:h-8 sm:w-8 ${color}`} />
                <span className="min-w-0">
                  <span className="block text-[13px] font-extrabold leading-tight text-white sm:text-base">{title}</span>
                  <span className="mt-0.5 hidden text-xs font-medium leading-snug text-slate-300 sm:block">{hint}</span>
                </span>
              </li>
            ))}
          </ul>

          <Panel raised className="mt-4">
            <FilterBar id={FILTERS_ID} search={query} onSearch={(value) => change(() => setQuery(value))} placeholder={x.searchPlaceholder} active={active} accent="violet" found={list.length} t={t}>
              <TileFilter
                title={t.filterCategory}
                ids={ALPHA_CATEGORIES}
                labels={t.categoryNames}
                looks={CATEGORY_TILES}
                value={category}
                onChange={(id) => change(() => setCategory(id))}
                counts={counts.category}
                className="grid-cols-2 max-sm:[&>:last-child]:col-span-2 sm:grid-cols-3"
              />
              <div className="[&>h2]:mt-0">
                <IconChoices ids={PLACE_AREAS} icons={AREA_ICONS} labels={t.placesPage.areas} value={area} onChange={(id) => change(() => setArea(id))} title={t.placesPage.areaTitle} />
              </div>
              <TypeFilter value={type} onChange={(id) => change(() => setType(id))} counts={counts.type} narrow t={t} />
            </FilterBar>
            <SearchHints
              tab="alphas"
              query={query}
              onQuery={(name) => change(() => setQuery(name))}
              found={list.length}
              filtered={chosen}
              onClearFilters={clearChoices}
              countAll={() => found.length}
              lang={lang}
              t={t}
            />
          </Panel>

          <div id={getResultsId(FILTERS_ID)} tabIndex={-1} className="mb-3 mt-4 flex min-h-10 scroll-mt-32 flex-wrap items-center justify-between gap-2 outline-none">
            <p role="status" className="text-sm text-slate-300">
              {list.length > 0 && x.count(list.length)}
            </p>
            {(chosen || query) && (
              <ClearButton
                onClick={() => {
                  clearChoices();
                  setQuery('');
                }}
              >
                {t.resetFilters}
              </ClearButton>
            )}
          </div>
          {list.length === 0 && <NoResults query={text} title={x.none} />}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
            {list.slice(0, visible).map((alpha) => (
              <AlphaCard key={alpha.key} alpha={alpha} thai={hasThai(text)} onClick={() => onSelect(alpha.key)} t={t} />
            ))}
          </div>
          <MoreButton left={list.length - visible} onClick={() => setVisible(visible + SHOWN * 2)} accent="violet" t={t} />
        </>
      )}
      <PageNotes notes={x.notes[view || 'find']} className="mt-6" t={t} />

      {data && selected && (
        <Modal key={selected.key} label={selected.name} closeLabel={t.closeModal} onClose={() => onSelect(null)}>
          <AlphaDetail alpha={selected} data={data} spawns={spawns} onOpenSpawn={onOpenSpawn} lang={lang} t={t} />
        </Modal>
      )}
    </section>
  );
};
