import React, { useDeferredValue, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import type { Language, PlaceArea, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { findBiomes, findCard, getCardStars } from '../utils/biomes';
import { findGroup } from '../utils/biomeGroups';
import { useFilter } from '../utils/pageFilters';
import { PLACE_AREAS } from '../utils/places';
import { useShownCount } from '../utils/shownCount';
import { useBiomes } from '../utils/pokemonDetails';
import { AreaCard, CardPicture, CardPictures } from '../components/AreaCard';
import { BigSprite } from '../components/BigSprite';
import { GroupBanner } from '../components/biomes/GroupBanner';
import { getBiomeLook, isRiver } from '../components/biomes/biomeLooks';
import { BiomeDetail } from '../components/biomes/BiomeDetail';
import { AREA_ICONS, IconChoices } from '../components/IconChoices';
import { Modal } from '../components/Modal';
import { PageNotes } from '../components/PageNotes';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';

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
const STARS = 3;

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
  const [forDex, setForDex] = useFilter('biomes', 'for');
  const [visible, setVisible] = useShownCount('biomes', SHOWN);
  const text = useDeferredValue(query).trim();
  const list = useMemo(() => (data ? findBiomes(data, { text, area }) : []), [data, text, area]);
  const group = useMemo(() => (data && text ? findGroup(data, text) : null), [data, text]);
  const count = list.reduce((sum, { members }) => sum + members.length, 0);
  const change = (set: () => void) => {
    set();
    setForDex('');
    setVisible(SHOWN);
  };
  const select = (id: string | null) => {
    // In a group the Pokémon stays the same for the next biome.
    if (!group) setForDex('');
    onSelect(id);
  };
  const selected = data && selectedId ? findCard(data, selectedId) : undefined;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} className="mb-4 sm:mb-6" />

      <Panel raised>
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
      </Panel>

      {failed ? (
        <LoadError onRetry={retry} className="mt-4" t={t} />
      ) : !data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <>
          {group && <GroupBanner group={group} count={count} lang={lang} t={t} />}
          <div className={`mb-3 flex min-h-10 items-center gap-2 ${group ? 'mt-2 justify-end' : 'mt-4 justify-between'}`}>
            {!group && (
              <p role="status" className="text-sm text-slate-300">
                {x.count(count)}
              </p>
            )}
            {(query || area) && (
              <ClearButton onClick={() => change(() => { setQuery(''); setArea(''); })} className="shrink-0">{t.movesPage.clear}</ClearButton>
            )}
          </div>
          {list.length === 0 && <NoResults query={text} title={t.noResults} t={t} />}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.slice(0, visible).map(({ index, members }) => {
              const biome = data.biomes[index];
              const { look, icon } = getBiomeLook(biome.id);
              const stars = getCardStars(data, index, STARS).flatMap((r) => byDex.get(r.dex) ?? []);
              return (
                <AreaCard
                  key={biome.id}
                  look={look}
                  icon={icon}
                  title={members.map((b) => b.name).join(' / ')}
                  subtitle={(lang === 'th' && members.map((b) => b.th).filter(Boolean).join(' / ')) || (isRiver(biome.id) ? t.fishing.waters.river : t.placesPage.areas[biome.area])}
                  badge={biome.hoenn && x.hoenn}
                  onClick={() => select(biome.id)}
                >
                  <CardPictures>
                    {stars.map((p, i) => (
                      <CardPicture key={`${p.id}${i}`} picture={<BigSprite src={p.sprite} className="h-18 w-18 sm:h-20 sm:w-20" />} name={p.name} />
                    ))}
                  </CardPictures>
                </AreaCard>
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
            <Modal key={selectedId + forDex} label={selected.members[0].name} closeLabel={t.closeModal} onClose={() => select(null)}>
              <BiomeDetail card={selected} lookedFor={byDex.get(Number(forDex))} data={data} byDex={byDex} onOpenSpawn={onOpenSpawn} lang={lang} t={t} />
            </Modal>
          )}
        </>
      )}
    </section>
  );
};
