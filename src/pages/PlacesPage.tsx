import React, { useDeferredValue, useMemo, useState } from 'react';
import { CircleDot, Crown, Disc3, Flame, Gem, HeartPulse, Mountain, Orbit, Pickaxe, RotateCcw, Search, Snowflake, Sparkles, Sun, Swords, TreePine, Waves, Wheat, X, Cherry, Box, type LucideIcon } from 'lucide-react';
import type { Language, Place, PlaceArea, PlaceWant, Region, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { formatChance } from '../utils/drops';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { PLACE_AREAS, PLACE_WANTS, findPlaces, getPlaceBiomes } from '../utils/places';
import { usePlaces } from '../utils/pokemonDetails';
import { ItemIcon } from '../components/items/ItemIcon';
import { PlaceDetail } from '../components/places/PlaceDetail';
import { Modal } from '../components/Modal';
import { PageNotes } from '../components/PageNotes';
import { PokemonSprite } from '../components/TypeBadge';

interface PlacesPageProps {
  spawns: SpawnEntry[];
  /** Place whose window is open. */
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onOpenSpawn: (name: string) => void;
  onOpenLegendary: (dexId: number) => void;
  onOpenJourney: (region: Region) => void;
  lang: Language;
  t: Translations;
}

const SHOWN = 24;
const AREA_ICONS: Record<PlaceArea, [LucideIcon, string]> = {
  plains: [Wheat, 'text-lime-300'],
  forest: [TreePine, 'text-green-400'],
  desert: [Sun, 'text-amber-300'],
  snow: [Snowflake, 'text-sky-200'],
  mountain: [Mountain, 'text-stone-300'],
  ocean: [Waves, 'text-blue-400'],
  cave: [Pickaxe, 'text-orange-300'],
  nether: [Flame, 'text-red-400'],
  end: [Orbit, 'text-violet-300'],
};
const WANT_ICONS: Record<PlaceWant, [LucideIcon, string]> = {
  evolution: [Gem, 'text-cyan-300'],
  ball: [CircleDot, 'text-red-300'],
  battle: [Swords, 'text-orange-400'],
  care: [HeartPulse, 'text-pink-300'],
  berry: [Cherry, 'text-blue-300'],
  forms: [Sparkles, 'text-violet-300'],
  legendary: [Crown, 'text-fuchsia-300'],
  tm: [Disc3, 'text-emerald-300'],
  minecraft: [Box, 'text-amber-400'],
};

/** Every place worth a trip: what is in it and how to get there. */
export const PlacesPage: React.FC<PlacesPageProps> = ({ spawns, selectedId, onSelect, lang, t, ...open }) => {
  const x = t.placesPage;
  const { data, failed, retry } = usePlaces();
  const byDex = useMemo(() => {
    const map = new Map<number, SpawnEntry>();
    for (const s of spawns) if (s.dexId && !map.has(s.dexId)) map.set(s.dexId, s);
    return map;
  }, [spawns]);
  const [query, setQuery] = useFilter('places', 'q');
  const [area, setArea] = useFilter<PlaceArea>('places', 'area', PLACE_AREAS);
  const [want, setWant] = useFilter<PlaceWant>('places', 'want', PLACE_WANTS);
  const [visible, setVisible] = useState(SHOWN);
  const text = useDeferredValue(query).trim();
  const list = useMemo(() => (data ? findPlaces(data, { text, area, want }) : []), [data, text, area, want]);

  const change = (set: () => void) => {
    set();
    setVisible(SHOWN);
  };
  const clear = () =>
    change(() => {
      setQuery('');
      setArea('');
      setWant('');
    });
  const selected = data && selectedId ? data.places[selectedId] : undefined;
  const match = list.find((m) => m.id === selectedId);
  const typeLabel = (place: Place) => (place.type === 'gym' ? `${x.types[place.league ? 'league' : 'gym']} · ${t.journey.regions[place.region!]}` : x.types[place.type]);

  function choices<T extends string>(ids: readonly T[], icons: Record<T, [LucideIcon, string]>, labels: Record<T, string>, value: T | '', set: (id: T | '') => void, title: string) {
    return (
      <>
        <h2 className="mb-2 mt-4 text-sm font-bold text-white">{title}</h2>
        <div role="group" aria-label={title} className="grid grid-cols-3 gap-2 lg:grid-cols-9">
          {ids.map((id) => {
            const [Icon, color] = icons[id];
            const active = value === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => change(() => set(active ? '' : id))}
                className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 py-1.5 text-center text-xs font-semibold leading-tight cursor-pointer sm:text-[13px] ${
                  active ? 'border-teal-300 bg-teal-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-teal-300/70'
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 ${active ? '' : color}`} />
                <span className="min-w-0">{labels[id]}</span>
              </button>
            );
          })}
        </div>
      </>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{x.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{x.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-teal-300" />
          <input
            type="text"
            value={query}
            onChange={(e) => change(() => setQuery(e.target.value))}
            placeholder={x.searchPlaceholder}
            aria-label={x.searchPlaceholder}
            autoComplete="off"
            className="h-12 w-full rounded-xl border-2 border-teal-300/50 bg-slate-950 pl-11 pr-11 text-base text-white placeholder-slate-400 outline-none focus:border-teal-300"
          />
          {query && (
            <button type="button" onClick={() => change(() => setQuery(''))} aria-label={t.clearSearch} className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <SearchHints
          tab="places"
          query={query}
          onQuery={(name) => change(() => setQuery(name))}
          found={data ? list.length : undefined}
          filtered={Boolean(area || want)}
          onClearFilters={() =>
            change(() => {
              setArea('');
              setWant('');
            })}
          countAll={() => findPlaces(data!, { text, area: '', want: '' }).length}
          lang={lang}
          t={t}
        />
        {choices(PLACE_AREAS, AREA_ICONS, x.areas, area, setArea, x.areaTitle)}
        {choices(PLACE_WANTS, WANT_ICONS, x.wants, want, setWant, x.wantTitle)}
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
              {x.count(list.length)}
              {want && list.length > 0 && <span className="text-slate-400"> · {x.sorted}</span>}
            </p>
            {(query || area || want) && (
              <button type="button" onClick={clear} className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-semibold text-slate-200 hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer sm:min-h-9">
                <RotateCcw className="h-3.5 w-3.5" />
                {t.movesPage.clear}
              </button>
            )}
          </div>
          {list.length === 0 && <NoResults query={text} title={x.none} t={t} />}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.slice(0, visible).map(({ id, place, index, rows }) => {
              const kind = place.kinds[index];
              const legends = (kind.legends ?? []).flatMap((dex) => byDex.get(dex) ?? []);
              const mons = (kind.mons ?? []).flatMap(([dex]) => byDex.get(dex) ?? []);
              const top = rows.slice(0, legends.length ? 2 : 3);
              const biomes = getPlaceBiomes(data, kind, area).slice(0, 2).map((b) => (lang === 'th' && b.th) || b.en);
              const more = (kind.biomes?.length ?? 0) - biomes.length;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelect(id)}
                  className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-left transition-colors hover:border-teal-300/60 hover:bg-slate-900 cursor-pointer"
                >
                  <span className="flex w-full items-start justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block text-base font-bold leading-tight text-white">{place.en}</span>
                      <span className="mt-0.5 block text-xs text-slate-400">{(lang === 'th' && place.th) || typeLabel(place)}</span>
                    </span>
                    <span className="flex max-w-28 shrink-0 flex-wrap justify-end gap-1">
                      {kind.areas.map((a) => {
                        const [Icon, color] = AREA_ICONS[a];
                        return (
                          <span key={a} title={x.areas[a]} className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-800">
                            <Icon className={`h-4 w-4 ${color}`} aria-label={x.areas[a]} />
                          </span>
                        );
                      })}
                    </span>
                  </span>
                  <span className="mt-1.5 block text-xs leading-relaxed text-slate-300">
                    {(area || want) && place.kinds.length > 1 && <strong className="text-teal-200">{(lang === 'th' && kind.th) || kind.en} · </strong>}
                    {kind.everywhere || (kind.cave && more > 58) ? x.everywhere : `${biomes.join(', ')}${more > 0 ? ` ${x.moreBiomes(more)}` : ''}`}
                  </span>
                  <span className="mt-auto flex w-full flex-col gap-1 pt-3">
                    {legends.length > 0 && (
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-fuchsia-200">
                        {legends.map((p) => (
                          <PokemonSprite key={p.id} src={p.sprite} alt="" className="h-9 w-9 shrink-0" />
                        ))}
                        <span className="min-w-0 truncate">{legends.map((p) => p.name).join(', ')}</span>
                      </span>
                    )}
                    {top.map(({ id: item, chance }) => (
                      <span key={item} className="flex items-center gap-2 text-sm">
                        <ItemIcon id={item} className="h-7 w-7" />
                        <span className="min-w-0 flex-1 truncate font-semibold text-slate-100">{data.items[item].name}</span>
                        <span className="shrink-0 text-xs font-bold tabular-nums text-teal-200">{chance === undefined ? x.lying : formatChance(chance)}</span>
                      </span>
                    ))}
                    {!top.length && kind.blocks && (
                      <span className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                        <Pickaxe className="h-5 w-5 shrink-0 text-teal-300" />
                        {x.mine(kind.blocks.map((b) => b.name).join(', '))}
                      </span>
                    )}
                    {!top.length && !kind.blocks && !legends.length && mons.length > 0 && (
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-100">
                        {mons.slice(0, 3).map((p) => (
                          <PokemonSprite key={p.id} src={p.sprite} alt="" className="h-9 w-9 shrink-0" />
                        ))}
                        <span className="min-w-0 truncate">{mons.map((p) => p.name).join(', ')}</span>
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          {list.length > visible && (
            <button type="button" onClick={() => setVisible(visible + SHOWN * 2)} className="mt-4 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 text-sm font-semibold text-slate-200 hover:border-teal-300/60 hover:text-white cursor-pointer">
              {t.loadMore} ({list.length - visible})
            </button>
          )}
          <PageNotes notes={x.notes} className="mt-6" t={t} />

          {selected && (
            <Modal key={selectedId} label={selected.en} closeLabel={t.closeModal} onClose={() => onSelect(null)}>
              <PlaceDetail id={selectedId!} startKind={match?.index ?? 0} area={area} wanted={want && match ? match.rows.map((r) => r.id) : []} data={data} byDex={byDex} {...open} lang={lang} t={t} />
            </Modal>
          )}
        </>
      )}
    </section>
  );
};
