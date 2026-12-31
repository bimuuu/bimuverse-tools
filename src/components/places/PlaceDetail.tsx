import React, { useContext, useState } from 'react';
import { Backpack, Compass, Crown, Flag, Map as MapIcon, PawPrint, Pickaxe, Shovel, Store } from 'lucide-react';
import type { Language, PlaceArea, PlacesData, Region, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatChance } from '../../utils/drops';
import { formatMoney } from '../../utils/money';
import { OpenBiomeContext, OpenItemContext, OpenPlaceContext } from '../../utils/openItem';
import { getPlaceBiomes, getPlaceRows, type LookedFor, type LookedForWay, type PlaceRow } from '../../utils/places';
import { ItemIcon } from '../items/ItemIcon';
import { BigSprite } from '../BigSprite';
import { AREA_LOOKS } from '../cardLooks';
import { CameFor, Fold, WindowHeader, WindowTabs, type WindowTab } from '../WindowParts';
import { getPlaceIcon, getPlaceTheme } from './placeLook';

interface PlaceDetailProps {
  id: string;
  /** Kind to open on. */
  startKind: number;
  /** Item whose link led here. */
  lookedFor?: LookedFor;
  /** What the page is filtered by, to show first. */
  wanted: string[];
  area: PlaceArea | '';
  data: PlacesData;
  byDex: Map<number, SpawnEntry>;
  onOpenSpawn: (name: string) => void;
  onOpenLegendary: (dexId: number) => void;
  onOpenJourney: (region: Region) => void;
  lang: Language;
  t: Translations;
}

type Part = 'loot' | 'how' | 'shop' | 'mons';
const TOP = 6;
const BIOMES = 6;
const MONS = 9;
const CHIP = 'inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/50 px-2.5 py-1 text-left text-xs font-semibold text-slate-100 hover:border-teal-300/70 hover:text-white cursor-pointer';
const BOX = 'rounded-xl border border-slate-700/70 bg-slate-950/50 p-3';

/** How to get to a place, what is in it, and the Pokémon that come there. */
export const PlaceDetail: React.FC<PlaceDetailProps> = ({ id, startKind, lookedFor, wanted, area, data, byDex, onOpenSpawn, onOpenLegendary, onOpenJourney, lang, t }) => {
  const x = t.placesPage;
  const place = data.places[id];
  const [index, setIndex] = useState(startKind);
  const [allBiomes, setAllBiomes] = useState(false);
  const [allMons, setAllMons] = useState(false);
  const [chosenPart, setPart] = useState<Part>(lookedFor ? 'how' : 'loot');
  const openItem = useContext(OpenItemContext);
  const openPlace = useContext(OpenPlaceContext);
  const openBiome = useContext(OpenBiomeContext);
  const kind = place.kinds[index];
  const local = (o: { en: string; th?: string }) => (lang === 'th' && o.th) || o.en;
  const rows = getPlaceRows(data, kind);
  const first = wanted.length ? [...rows.filter((r) => wanted.includes(r.id)), ...rows.filter((r) => !wanted.includes(r.id))] : rows;
  const biomes = getPlaceBiomes(data, kind, area);
  const mons = (kind.mons ?? []).filter(([dex]) => byDex.has(dex));
  const legends = (kind.legends ?? []).flatMap((dex) => byDex.get(dex) ?? []);

  const itemButton = (item: string, right: React.ReactNode, dig?: boolean) => {
    const { name, groups } = data.items[item];
    const inner = (
      <>
        <ItemIcon id={item} className="h-8 w-8" />
        <span className="min-w-0 flex-1 text-sm font-semibold leading-tight text-white">{name}</span>
        {dig && <Shovel className="h-3.5 w-3.5 shrink-0 text-orange-300" aria-label={x.dig} />}
        <span className="shrink-0 text-xs font-bold tabular-nums text-teal-200">{right}</span>
      </>
    );
    const box = 'flex min-h-12 w-full items-center gap-2 rounded-xl border px-2 py-1 text-left';
    return groups ? (
      <button type="button" onClick={() => openItem(item)} className={`${box} border-slate-700/70 bg-slate-950/50 hover:border-teal-300/70 hover:bg-slate-800 cursor-pointer`}>
        {inner}
      </button>
    ) : (
      <span className={`${box} border-slate-800 bg-slate-950/30`}>{inner}</span>
    );
  };
  const grid = (list: PlaceRow[]) => (
    <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
      {list.map(({ id: item, chance, dig }) => (
        <li key={item}>{itemButton(item, chance === undefined ? x.lying : formatChance(chance), dig)}</li>
      ))}
    </ul>
  );
  const goods = (list: [string, number][]) => (
    <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
      {list.map(([item, price]) => (
        <li key={item}>{itemButton(item, formatMoney(price))}</li>
      ))}
    </ul>
  );
  const wayText = (way: LookedForWay) => (way.type === 'lying' ? x.lying : way.type === 'shop' ? t.items.price(way.price) : t.items.chance[way.type](formatChance(way.chance)));
  const hasLoot = rows.length > 0 || kind.blocks || kind.tms;
  const parts = [
    hasLoot && { id: 'loot', icon: Backpack, label: x.lootTitle, count: rows.length || undefined },
    { id: 'how', icon: Compass, label: x.howTitle },
    kind.shop && { id: 'shop', icon: Store, label: x.shopTab, count: kind.shop.length },
    mons.length > 0 && { id: 'mons', icon: PawPrint, label: x.monsTab, count: mons.length },
  ].filter(Boolean) as WindowTab<Part>[];
  // Another kind may not have the part that was open.
  const part = parts.some((p) => p.id === chosenPart) ? chosenPart : parts[0].id;

  return (
    <article className="flex flex-col gap-5 text-sm text-slate-200">
      <WindowHeader
        look={AREA_LOOKS[getPlaceTheme(data, kind, area)]}
        icon={getPlaceIcon(id, place)}
        title={place.en}
        subtitle={lang === 'th' ? place.th : undefined}
        note={[place.region && t.journey.regions[place.region], x.types[place.type === 'gym' && place.league ? 'league' : place.type]].filter(Boolean).join(' · ')}
      />

      {lookedFor?.name && (
        <CameFor label={t.cameFor} picture={<ItemIcon id={lookedFor.id} className="h-14 w-14" />} name={lookedFor.name} found={lookedFor.ways[index].length > 0}>
          {lookedFor.ways[index].map(wayText).join(' · ') || (lookedFor.kind === undefined ? x.notListed : x.notInKind)}
        </CameFor>
      )}

      {place.kinds.length > 1 && (
        <div role="group" aria-label={x.kindTitle}>
          <p className="mb-2 text-sm font-bold text-white">{x.kindTitle}</p>
          <div className="flex flex-wrap gap-2">
            {place.kinds.map((k, i) => (
              <button
                key={k.en}
                type="button"
                aria-pressed={i === index}
                onClick={() => {
                  setIndex(i);
                  setAllBiomes(false);
                  setAllMons(false);
                }}
                className={`min-h-10 rounded-xl border-2 px-3 text-sm font-semibold cursor-pointer ${i === index ? 'border-teal-300 bg-teal-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-teal-300/70'}`}
              >
                {local(k)}
                {lookedFor?.kind !== undefined && <span className="block text-[12px] font-medium">{lookedFor.ways[i].length ? lookedFor.ways[i].map(wayText).join(' · ') : x.notInKindShort}</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      <WindowTabs tabs={parts} value={part} onChange={setPart} label={place.en} />

      {part === 'how' && (
        <div className="grid gap-2 sm:grid-cols-2">
          <div className={BOX}>
            <p className="font-bold text-white">{kind.cave ? x.under : x.biome}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 leading-relaxed text-slate-300">
              {kind.everywhere || (kind.cave && biomes.length > 60)
                ? x.everywhere
                : (allBiomes ? biomes : biomes.slice(0, BIOMES)).map((b) =>
                    b.id ? (
                      <button key={b.id} type="button" onClick={() => openBiome(b.id!)} className={CHIP}>
                        {local(b)}
                      </button>
                    ) : (
                      <span key={b.en}>{local(b)}</span>
                    ),
                  )}
              {!kind.everywhere && !(kind.cave && biomes.length > 60) && biomes.length > BIOMES && (
                <button type="button" onClick={() => setAllBiomes(!allBiomes)} className="min-h-10 px-1 font-semibold text-teal-200 underline-offset-2 hover:underline cursor-pointer">
                  {allBiomes ? x.fewer : x.moreBiomes(biomes.length - BIOMES)}
                </button>
              )}
            </div>
            {kind.opens && (
              <p className="mt-2 rounded-lg border border-amber-300/40 bg-amber-300/10 px-2.5 py-1.5 text-amber-100">
                {t.legendary.unlock} {t.journey.regions[kind.opens]}: {t.legendary.unlockText[kind.opens]} {t.legendary.reopen}
              </p>
            )}
            {kind.apart && <p className="mt-1 text-xs text-slate-400">{x.apart(kind.apart.toLocaleString('en-US'))}</p>}
          </div>
          <div className={BOX}>
            <p className="flex items-center gap-1.5 font-bold text-white">
              <MapIcon className="h-4 w-4 text-teal-300" />
              {x.mapTitle}
            </p>
            {kind.finder && kind.table && (
              <>
                <p className="mt-1 leading-relaxed text-slate-300">{t.legendary.useTable(data.items[kind.finder].name, data.items[kind.table].name)}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[kind.finder, kind.table].map((item) => (
                    <button key={item} type="button" onClick={() => openItem(item)} className={CHIP}>
                      <ItemIcon id={item} className="h-6 w-6" />
                      {data.items[item].name}
                    </button>
                  ))}
                </div>
              </>
            )}
            {kind.how && <p className="mt-1 leading-relaxed text-slate-300">{x.how[kind.how]}</p>}
            {kind.maps && (
              <>
                <p className="mt-1 text-slate-300">{x.mapsIn}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {kind.maps.map((p) => (p === id ? <span key={p} className="px-1 py-2 text-xs font-semibold text-slate-200">{x.sameKind}</span> : (
                    <button key={p} type="button" onClick={() => openPlace(p)} className={CHIP}>
                      {local(data.places[p])}
                    </button>
                  )))}
                </div>
              </>
            )}
            {!kind.finder && !kind.how && !kind.maps && <p className="mt-1 leading-relaxed text-slate-300">{x.noMap}</p>}
          </div>
        </div>
      )}

      {(legends.length > 0 || place.type === 'gym') && (
        <div className="flex flex-wrap gap-2">
          {legends.map((p) => (
            <button key={p.id} type="button" onClick={() => onOpenLegendary(p.dexId!)} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-fuchsia-400/60 bg-fuchsia-400/15 px-3 text-sm font-bold text-fuchsia-100 hover:bg-fuchsia-400/25 cursor-pointer">
              <Crown className="h-4 w-4 text-fuchsia-300" />
              {x.legend(p.name)}
            </button>
          ))}
          {place.type === 'gym' && (
            <button type="button" onClick={() => onOpenJourney(place.region!)} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-indigo-400/60 bg-indigo-400/15 px-3 text-sm font-bold text-indigo-100 hover:bg-indigo-400/25 cursor-pointer">
              <Flag className="h-4 w-4 text-indigo-300" />
              {x.journey(t.journey.regions[place.region!])}
            </button>
          )}
        </div>
      )}

      {part === 'loot' && hasLoot && (
        <section className="flex flex-col gap-2">
          {kind.blocks && (
            <p className={`${BOX} flex items-center gap-2`}>
              <Pickaxe className="h-4 w-4 shrink-0 text-teal-300" />
              {x.mine(kind.blocks.map((b) => b.name).join(', '))}
            </p>
          )}
          {rows.length > 0 && grid(first.slice(0, TOP))}
          {kind.tms && <p className={BOX}>{x.tms(kind.tms[0], formatChance(kind.tms[1]))}</p>}
          {first.length > TOP && <Fold label={x.moreItems(first.length - TOP)}>{grid(first.slice(TOP))}</Fold>}
        </section>
      )}

      {part === 'shop' && kind.shop && (
        <section className="flex flex-col gap-2">
          {goods(kind.shop.slice(0, TOP))}
          {kind.shop.length > TOP && <Fold label={x.moreItems(kind.shop.length - TOP)}>{goods(kind.shop.slice(TOP))}</Fold>}
        </section>
      )}

      {part === 'mons' && (
        <section>
          <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {(allMons ? mons : mons.slice(0, MONS)).map(([dex, rarity, only]) => {
              const pokemon = byDex.get(dex)!;
              return (
                <li key={dex}>
                  <button type="button" onClick={() => onOpenSpawn(pokemon.name)} className="flex min-h-12 w-full items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-950/50 px-2 text-left hover:border-teal-300/70 hover:bg-slate-800 cursor-pointer">
                    <BigSprite src={pokemon.sprite} className="my-1.5 h-12 w-12 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold leading-tight text-white">{pokemon.name}</span>
                      <span className="block text-xs text-slate-400">{t.rarityLabel(rarity)}</span>
                    </span>
                    {only && <span className="shrink-0 rounded-md bg-teal-300 px-1.5 py-0.5 text-[11px] font-bold text-slate-950">{x.only}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          {mons.length > MONS && (
            <button type="button" aria-expanded={allMons} onClick={() => setAllMons(!allMons)} className="mt-2 min-h-11 w-full rounded-xl border border-slate-700 text-sm font-semibold text-slate-200 hover:border-teal-300/60 hover:text-white cursor-pointer">
              {allMons ? x.fewer : x.moreMons(mons.length - MONS)}
            </button>
          )}
        </section>
      )}
    </article>
  );
};
