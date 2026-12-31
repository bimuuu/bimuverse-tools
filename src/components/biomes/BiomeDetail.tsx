import React, { useContext, useMemo, useState } from 'react';
import { CloudLightning, Fish, MapPin, Moon, Mountain, PawPrint, Pickaxe, Sun, Waves, type LucideIcon } from 'lucide-react';
import type { BiomesData, Language, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getBestBiomes, getBiomeSpots, getSpecial, getSpot, getSpotsOf, getStars, type BiomeCard, type BiomeRow, type BiomeSpot, type BiomeTime, type Need } from '../../utils/biomes';
import { OpenBiomeContext, OpenPlaceContext } from '../../utils/openItem';
import { formatShare } from '../../utils/spawnFood';
import { placeName } from '../food/SpotCard';
import { BigSprite } from '../BigSprite';
import { CameFor, Fold, WindowHeader, WindowTabs, type WindowTab } from '../WindowParts';
import { getBiomeLook } from './biomeLooks';

interface BiomeDetailProps {
  card: BiomeCard;
  /** Pokémon whose link led here. */
  lookedFor?: SpawnEntry;
  data: BiomesData;
  byDex: Map<number, SpawnEntry>;
  onOpenSpawn: (name: string) => void;
  lang: Language;
  t: Translations;
}

type Part = 'mons' | 'special' | 'places';
const STARS = 6;
const SHOWN = 9;
const BEST = 3;
const CONDITIONS = 8;
const PLACES = 8;
const CHIPS = 8;
const SPOT_ICONS: Record<BiomeSpot, LucideIcon> = { land: Mountain, water: Waves, cave: Pickaxe, fishing: Fish };
const MORE = 'mt-2 min-h-11 w-full rounded-xl border border-slate-700 text-sm font-semibold text-slate-200 hover:border-green-300/60 hover:text-white cursor-pointer';

/** The Pokémon of one biome: by day or night, at the kind of spot the player stands at. */
export const BiomeDetail: React.FC<BiomeDetailProps> = ({ card, lookedFor, data, byDex, onOpenSpawn, lang, t }) => {
  const x = t.biomesPage;
  const biome = data.biomes[card.index];
  const spots = useMemo(() => getBiomeSpots(data, card.index), [data, card]);
  const dex = lookedFor?.dexId;
  const comesAt = useMemo(() => (dex ? getSpotsOf(data, card.index, dex) : []), [data, card, dex]);
  // Open where the Pokémon someone came for is easiest to find.
  const [spot, setSpot] = useState<BiomeSpot>(() => comesAt[0]?.spot ?? (/ocean/.test(biome.id) ? 'water' : spots[0]));
  const [time, setTime] = useState<BiomeTime>(() => ((comesAt[0]?.night ?? 0) > (comesAt[0]?.day ?? 0) ? 'night' : 'day'));
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [part, setPart] = useState<Part>('mons');
  const special = part === 'special' || Boolean(dex && !comesAt.length);
  const openBiome = useContext(OpenBiomeContext);
  const openPlace = useContext(OpenPlaceContext);

  const rows = useMemo(() => getSpot(data, card.index, spot, time).filter((r) => byDex.has(r.dex)), [data, card, spot, time, byDex]);
  const stars = useMemo(() => getStars(data, rows, STARS), [data, rows]);
  const rest = rows.filter((r) => !stars.includes(r));
  const groups = useMemo(() => {
    if (!special) return [];
    const f = t.food;
    const describe = (need: Need): string => {
      switch (need.kind) {
        case 'rain':
        case 'thunder':
          return f.weather[need.kind];
        case 'dusk':
        case 'dawn':
          return f.dayTimes[need.kind];
        case 'moon':
          return f.moons[need.moon];
        case 'slime':
          return f.slimeChunk;
        case 'lava':
          return f.positionsInLava;
        case 'near':
          return f.nearBlock(placeName(data, need.ref, lang));
        case 'on':
          return f.onBlock(placeName(data, need.ref, lang));
        case 'in':
          return f.inStructure(placeName(data, need.ref, lang));
        default:
          return x.needs[need.kind];
      }
    };
    const byText = new Map<string, { dex: number; label?: string; key: string }[]>();
    for (const { needs, rows: list } of getSpecial(data, card.index)) {
      const text = needs.map(describe).join(' · ');
      byText.set(text, [...(byText.get(text) ?? []), ...list.filter((r) => byDex.has(r.dex))]);
    }
    return [...byText].filter(([, list]) => list.length).sort((a, b) => b[1].length - a[1].length);
  }, [special, data, card, byDex, lang, t, x]);

  const pokemonName = ({ dex, label }: { dex: number; label?: string }) => (
    <>
      {byDex.get(dex)!.name}
      {label && <span className="font-medium text-slate-400"> ({label.replace(/-/g, ' ')})</span>}
    </>
  );
  const grid = (list: BiomeRow[], star = false) => (
    <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((row) => (
        <li key={row.key}>
          <button
            type="button"
            onClick={() => onOpenSpawn(byDex.get(row.dex)!.name)}
            className={`flex min-h-13 w-full items-center gap-2 rounded-xl border px-2 text-left cursor-pointer hover:bg-slate-800 ${star ? 'border-green-300/50 bg-green-300/10 hover:border-green-200' : 'border-slate-700/70 bg-slate-950/50 hover:border-green-300/70'}`}
          >
            <BigSprite src={byDex.get(row.dex)!.sprite} className="my-1.5 h-12 w-12 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold leading-tight text-white">{pokemonName(row)}</span>
              <span className="block text-xs text-slate-400 first-letter:uppercase">{spot === 'water' ? t.food.positions[row.position] : t.rarityLabel(row.bucket)}</span>
            </span>
            <span className="shrink-0 text-sm font-bold tabular-nums text-green-200">{formatShare(row.chance)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
  const section = (id: 'common' | 'rare', list: BiomeRow[]) =>
    list.length > 0 && (
      <Fold
        key={`${id}${spot}${time}`}
        open={!stars.length}
        label={
          <>
            {x[id]} <span className="font-medium text-slate-300">{list.length}</span>
          </>
        }
      >
        {grid(open[id] ? list : list.slice(0, SHOWN))}
        {list.length > SHOWN && (
          <button type="button" aria-expanded={Boolean(open[id])} onClick={() => setOpen({ ...open, [id]: !open[id] })} className={MORE}>
            {open[id] ? x.fewer : x.more(list.length - SHOWN)}
          </button>
        )}
      </Fold>
    );
  function toggle<T extends string>(ids: T[], icons: Record<T, LucideIcon>, labels: Record<T, string>, value: T, set: (id: T) => void, title: string) {
    return (
      <div role="group" aria-label={title}>
        <p className="mb-1.5 text-xs font-bold text-slate-300">{title}</p>
        <div className="flex gap-1.5">
          {ids.map((id) => {
            const Icon: LucideIcon = icons[id];
            return (
              <button
                key={id}
                type="button"
                aria-pressed={value === id}
                onClick={() => {
                  set(id);
                  setOpen({});
                }}
                className={`flex min-h-13 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl border-2 px-0.5 py-1.5 text-center text-xs font-bold leading-tight cursor-pointer ${
                  value === id ? 'border-green-300 bg-green-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-green-300/70'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="min-w-0">{labels[id]}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const places = biome.places ?? [];
  const parts = [
    { id: 'mons', icon: PawPrint, label: x.monsTab },
    { id: 'special', icon: CloudLightning, label: x.specialTab },
    places.length > 0 && { id: 'places', icon: MapPin, label: t.placesPage.title, count: places.length },
  ].filter(Boolean) as WindowTab<Part>[];
  const needs = groups.filter(([, list]) => list.some((r) => r.dex === dex)).map(([text]) => text);
  // The condition of the Pokémon someone came for goes first.
  const conditions = [...groups.filter(([text]) => needs.includes(text)), ...groups.filter(([text]) => !needs.includes(text))];
  const answer = () => {
    if (comesAt.length)
      return (
        <ul className="grid gap-0.5">
          {comesAt.map((s) => (
            <li key={s.spot}>
              {x.spots[s.spot]}: {(['day', 'night'] as const).flatMap((when) => (s[when] ? `${t.food.dayTimes[when]} ${formatShare(s[when]!)}` : [])).join(' · ')}
            </li>
          ))}
        </ul>
      );
    if (needs.length) return `${x.onlyWhen} · ${needs.join(' / ')}`;
    const best = getBestBiomes(data, dex!, BEST);
    return (
      <>
        {x.notListed}
        {best.length > 0 && (
          <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {x.tryAt}
            {best.map((b) => (
              <button key={b.id} type="button" onClick={() => openBiome(b.id, dex)} className="min-h-10 rounded-lg border border-green-300/60 bg-slate-950/60 px-2.5 text-xs font-bold text-green-100 hover:border-green-200 cursor-pointer">
                {(lang === 'th' && b.th) || b.name}
              </button>
            ))}
          </span>
        )}
      </>
    );
  };
  return (
    <article className="flex flex-col gap-5 text-sm text-slate-200">
      <WindowHeader
        {...getBiomeLook(biome.id)}
        title={card.members.map((b) => b.name).join(' / ')}
        subtitle={lang === 'th' ? card.members.map((b) => b.th).filter(Boolean).join(' / ') : undefined}
        note={card.members.length > 1 ? x.sameSpawns : undefined}
      />
      {biome.hoenn && (
        <p className="rounded-lg border border-amber-300/40 bg-amber-300/10 px-2.5 py-1.5 text-amber-100">
          {t.legendary.unlock} {t.journey.regions.hoenn}: {t.legendary.unlockText.hoenn} {t.legendary.reopen}
        </p>
      )}
      {lookedFor && (
        <CameFor label={t.cameFor} picture={<BigSprite src={lookedFor.sprite} className="h-16 w-16" />} name={lookedFor.name} found={comesAt.length > 0 || needs.length > 0}>
          {answer()}
        </CameFor>
      )}

      <WindowTabs tabs={parts} value={part} onChange={setPart} label={biome.name} />

      {part === 'mons' && (
        <>
          <div className="grid gap-3 rounded-2xl border border-slate-700/70 bg-slate-950/50 p-3 sm:grid-cols-[2fr_3fr]">
            {toggle(['day', 'night'], { day: Sun, night: Moon }, { day: t.food.dayTimes.day, night: t.food.dayTimes.night }, time, setTime, x.timeTitle)}
            {spots.length > 1 && toggle(spots, SPOT_ICONS, x.spots, spot, setSpot, x.spotTitle)}
          </div>

          {rows.length === 0 && <p className="rounded-xl border border-dashed border-slate-700 px-3 py-6 text-center text-slate-300">{x.empty}</p>}
          {stars.length > 0 && (
            <section>
              <h3 className="text-base font-bold text-white">{x.stars}</h3>
              <p className="mb-2 text-xs text-slate-400">{x.starsHint}</p>
              {grid(stars, true)}
            </section>
          )}
          {section('common', rest.filter((r) => r.bucket === 'common'))}
          {section('rare', rest.filter((r) => r.bucket !== 'common'))}
        </>
      )}

      {part === 'special' && (
        <section className="flex flex-col gap-2">
          <p className="text-sm text-slate-300">{x.specialHint}</p>
          {(open.conditions ? conditions : conditions.slice(0, CONDITIONS)).map(([text, list]) => (
            <Fold
              key={text}
              open={needs.includes(text)}
              label={
                <>
                  <span className="text-amber-200">{text}</span> <span className="font-medium text-slate-300">{list.length}</span>
                </>
              }
            >
              <div className="flex flex-wrap gap-1.5">
                {(open[text] ? list : list.slice(0, CHIPS)).map((row) => (
                  <button
                    key={row.key}
                    type="button"
                    onClick={() => onOpenSpawn(byDex.get(row.dex)!.name)}
                    className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 pl-1 pr-2 text-left text-xs font-semibold text-slate-100 hover:border-green-300/70 cursor-pointer"
                  >
                    <BigSprite src={byDex.get(row.dex)!.sprite} className="m-1 h-8 w-8 shrink-0" />
                    <span>{pokemonName(row)}</span>
                  </button>
                ))}
                {list.length > CHIPS && (
                  <button type="button" aria-expanded={Boolean(open[text])} onClick={() => setOpen({ ...open, [text]: !open[text] })} className="min-h-10 px-2 text-xs font-semibold text-green-200 underline-offset-2 hover:underline cursor-pointer">
                    {open[text] ? x.fewer : x.more(list.length - CHIPS)}
                  </button>
                )}
              </div>
            </Fold>
          ))}
          {conditions.length > CONDITIONS && (
            <button type="button" aria-expanded={Boolean(open.conditions)} onClick={() => setOpen({ ...open, conditions: !open.conditions })} className={MORE}>
              {open.conditions ? x.fewer : `${t.loadMore} (${conditions.length - CONDITIONS})`}
            </button>
          )}
        </section>
      )}

      {part === 'places' && (
        <section>
          <div className="flex flex-wrap gap-1.5">
            {(open.places ? places : places.slice(0, PLACES)).map((id) => (
              <button key={id} type="button" onClick={() => openPlace(id)} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/50 px-3 text-left text-sm font-semibold text-slate-100 hover:border-teal-300/70 cursor-pointer">
                <MapPin className="h-4 w-4 shrink-0 text-teal-300" />
                {(lang === 'th' && data.places[id].th) || data.places[id].en}
              </button>
            ))}
            {places.length > PLACES && (
              <button type="button" aria-expanded={Boolean(open.places)} onClick={() => setOpen({ ...open, places: !open.places })} className="min-h-11 px-2 text-sm font-semibold text-teal-200 underline-offset-2 hover:underline cursor-pointer">
                {open.places ? x.fewer : x.morePlaces(places.length - PLACES)}
              </button>
            )}
          </div>
        </section>
      )}
    </article>
  );
};
