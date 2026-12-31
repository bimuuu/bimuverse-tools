import React, { useDeferredValue, useMemo, useState } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import type { Language, PlaceArea, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { findBiomes, findCard, getCardStars } from '../utils/biomes';
import { useFilter } from '../utils/pageFilters';
import { PLACE_AREAS } from '../utils/places';
import { useBiomes } from '../utils/pokemonDetails';
import { BiomeDetail } from '../components/biomes/BiomeDetail';
import { AREA_ICONS, IconChoices } from '../components/IconChoices';
import { Modal } from '../components/Modal';
import { PageNotes } from '../components/PageNotes';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { PokemonSprite } from '../components/TypeBadge';

interface BiomesPageProps {
  spawns: SpawnEntry[];
  /** Biome whose window is open. */
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onOpenSpawn: (name: string) => void;
  lang: Language;
  t: Translations;
}

const SHOWN = 24;
const STARS = 5;

/** Standing in a biome: what comes here? */
export const BiomesPage: React.FC<BiomesPageProps> = ({ spawns, selectedId, onSelect, onOpenSpawn, lang, t }) => {
  const x = t.biomesPage;
  const { data, failed, retry } = useBiomes();
  const byDex = useMemo(() => {
    const map = new Map<number, SpawnEntry>();
    for (const s of spawns) if (s.dexId && !map.has(s.dexId)) map.set(s.dexId, s);
    return map;
  }, [spawns]);
  const [query, setQuery] = useFilter('biomes', 'q');
  const [area, setArea] = useFilter<PlaceArea>('biomes', 'area', PLACE_AREAS);
  const [visible, setVisible] = useState(SHOWN);
  const text = useDeferredValue(query).trim();
  const list = useMemo(() => (data ? findBiomes(data, { text, area }) : []), [data, text, area]);
  const change = (set: () => void) => {
    set();
    setVisible(SHOWN);
  };
  const selected = data && selectedId ? findCard(data, selectedId) : undefined;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{x.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{x.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-green-300" />
          <input
            type="text"
            value={query}
            onChange={(e) => change(() => setQuery(e.target.value))}
            placeholder={x.searchPlaceholder}
            aria-label={x.searchPlaceholder}
            autoComplete="off"
            className="h-12 w-full rounded-xl border-2 border-green-300/50 bg-slate-950 pl-11 pr-11 text-base text-white placeholder-slate-400 outline-none focus:border-green-300"
          />
          {query && (
            <button type="button" onClick={() => change(() => setQuery(''))} aria-label={t.clearSearch} className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <SearchHints
          tab="biomes"
          query={query}
          onQuery={(name) => change(() => setQuery(name))}
          found={data ? list.length : undefined}
          filtered={Boolean(area)}
          onClearFilters={() => change(() => setArea(''))}
          countAll={() => findBiomes(data!, { text, area: '' }).length}
          lang={lang}
          t={t}
        />
        <IconChoices ids={PLACE_AREAS} icons={AREA_ICONS} labels={t.placesPage.areas} value={area} onChange={(id) => change(() => setArea(id))} title={t.placesPage.areaTitle} />
      </div>

      {failed ? (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button type="button" onClick={retry} className="min-h-10 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer sm:min-h-0">
            {t.retry}
          </button>
        </div>
      ) : !data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <>
          <div className="mb-3 mt-4 flex min-h-10 items-center justify-between gap-2">
            <p role="status" className="text-sm text-slate-300">
              {x.count(list.reduce((sum, { members }) => sum + members.length, 0))}
            </p>
            {(query || area) && (
              <button type="button" onClick={() => change(() => { setQuery(''); setArea(''); })} className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-semibold text-slate-200 hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer sm:min-h-9">
                <RotateCcw className="h-3.5 w-3.5" />
                {t.movesPage.clear}
              </button>
            )}
          </div>
          {list.length === 0 && <NoResults query={text} title={t.noResults} t={t} />}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.slice(0, visible).map(({ index, members }) => {
              const biome = data.biomes[index];
              const [Icon, color] = AREA_ICONS[biome.area];
              const stars = getCardStars(data, index, STARS).flatMap((r) => byDex.get(r.dex) ?? []);
              return (
                <button
                  key={biome.id}
                  type="button"
                  onClick={() => onSelect(biome.id)}
                  className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-left transition-colors hover:border-green-300/60 hover:bg-slate-900 cursor-pointer"
                >
                  <span className="flex w-full items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800">
                      <Icon className={`h-5 w-5 ${color}`} aria-label={t.placesPage.areas[biome.area]} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-bold leading-tight text-white">{members.map((b) => b.name).join(' / ')}</span>
                      <span className="mt-0.5 block text-xs text-slate-400">{(lang === 'th' && members.map((b) => b.th).filter(Boolean).join(' / ')) || t.placesPage.areas[biome.area]}</span>
                    </span>
                    {biome.hoenn && <span className="shrink-0 rounded-md bg-amber-300 px-1.5 py-0.5 text-[11px] font-bold text-slate-950">{x.hoenn}</span>}
                  </span>
                  <span className="mt-auto block w-full pt-3">
                    <span className="flex justify-between gap-1">
                      {stars.map((p, i) => (
                        <PokemonSprite key={`${p.id}${i}`} src={p.sprite} alt="" className="h-12 w-12 min-w-0 shrink" />
                      ))}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-slate-200">{stars.map((p) => p.name).join(', ')}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {list.length > visible && (
            <button type="button" onClick={() => setVisible(visible + SHOWN * 2)} className="mt-4 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 text-sm font-semibold text-slate-200 hover:border-green-300/60 hover:text-white cursor-pointer">
              {t.loadMore} ({list.length - visible})
            </button>
          )}
          <PageNotes notes={x.notes} className="mt-6" t={t} />

          {selected && (
            <Modal key={selectedId} label={selected.members[0].name} closeLabel={t.closeModal} onClose={() => onSelect(null)}>
              <BiomeDetail card={selected} data={data} byDex={byDex} onOpenSpawn={onOpenSpawn} lang={lang} t={t} />
            </Modal>
          )}
        </>
      )}
    </section>
  );
};
