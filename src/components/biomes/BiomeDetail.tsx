import React, { useContext, useMemo, useState } from 'react';
import { ChevronDown, Fish, MapPin, Moon, Mountain, Pickaxe, Sun, Waves, type LucideIcon } from 'lucide-react';
import type { BiomesData, Language, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getBiomeSpots, getSpecial, getSpot, getStars, type BiomeCard, type BiomeRow, type BiomeSpot, type BiomeTime, type Need } from '../../utils/biomes';
import { OpenPlaceContext } from '../../utils/openItem';
import { formatShare } from '../../utils/spawnFood';
import { placeName } from '../food/SpotCard';
import { PokemonSprite } from '../TypeBadge';

interface BiomeDetailProps {
  card: BiomeCard;
  data: BiomesData;
  byDex: Map<number, SpawnEntry>;
  onOpenSpawn: (name: string) => void;
  lang: Language;
  t: Translations;
}

const STARS = 6;
const SHOWN = 9;
const PLACES = 8;
const CHIPS = 8;
const SPOT_ICONS: Record<BiomeSpot, LucideIcon> = { land: Mountain, water: Waves, cave: Pickaxe, fishing: Fish };
const MORE = 'mt-2 min-h-11 w-full rounded-xl border border-slate-700 text-sm font-semibold text-slate-200 hover:border-green-300/60 hover:text-white cursor-pointer';
const SUMMARY = 'flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-sm font-bold text-white [&::-webkit-details-marker]:hidden';

/** The Pokémon of one biome: by day or night, at the kind of spot the player stands at. */
export const BiomeDetail: React.FC<BiomeDetailProps> = ({ card, data, byDex, onOpenSpawn, lang, t }) => {
  const x = t.biomesPage;
  const biome = data.biomes[card.index];
  const spots = useMemo(() => getBiomeSpots(data, card.index), [data, card]);
  const [spot, setSpot] = useState<BiomeSpot>(() => (/ocean/.test(biome.id) ? 'water' : spots[0]));
  const [time, setTime] = useState<BiomeTime>('day');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [special, setSpecial] = useState(false);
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
            <PokemonSprite src={byDex.get(row.dex)!.sprite} alt="" className="h-11 w-11 shrink-0" />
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
      <section>
        <h3 className="text-base font-bold text-white">{x[id]}</h3>
        <p className="mb-2 text-xs text-slate-400">{x.sorted}</p>
        {grid(open[id] ? list : list.slice(0, SHOWN))}
        {list.length > SHOWN && (
          <button type="button" aria-expanded={Boolean(open[id])} onClick={() => setOpen({ ...open, [id]: !open[id] })} className={MORE}>
            {open[id] ? x.fewer : x.more(list.length - SHOWN)}
          </button>
        )}
      </section>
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
  return (
    <article className="flex flex-col gap-5 text-sm text-slate-200">
      <header className="pr-14">
        <h2 className="text-xl font-extrabold text-white">{card.members.map((b) => b.name).join(' / ')}</h2>
        {lang === 'th' && <p className="text-sm text-slate-400">{card.members.map((b) => b.th).filter(Boolean).join(' / ')}</p>}
        {card.members.length > 1 && <p className="mt-0.5 text-xs font-semibold text-green-200">{x.sameSpawns}</p>}
        {biome.hoenn && (
          <p className="mt-2 rounded-lg border border-amber-300/40 bg-amber-300/10 px-2.5 py-1.5 text-amber-100">
            {t.legendary.unlock} {t.journey.regions.hoenn}: {t.legendary.unlockText.hoenn} {t.legendary.reopen}
          </p>
        )}
      </header>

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

      <details className="group rounded-xl border border-slate-700" onToggle={(e) => e.currentTarget.open && setSpecial(true)}>
        <summary className={SUMMARY}>
          <span>
            {x.special}
            <span className="block text-xs font-medium text-slate-400">{x.specialHint}</span>
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
        </summary>
        <ul className="grid gap-2 px-2 pb-2 sm:grid-cols-2">
          {groups.map(([text, list]) => (
            <li key={text} className="rounded-xl border border-slate-700/70 bg-slate-950/50 p-2.5">
              <p className="mb-1.5 text-sm font-bold text-amber-200">{text}</p>
              <div className="flex flex-wrap gap-1.5">
                {(open[text] ? list : list.slice(0, CHIPS)).map((row) => (
                  <button
                    key={row.key}
                    type="button"
                    onClick={() => onOpenSpawn(byDex.get(row.dex)!.name)}
                    className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 pl-1 pr-2 text-left text-xs font-semibold text-slate-100 hover:border-green-300/70 cursor-pointer"
                  >
                    <PokemonSprite src={byDex.get(row.dex)!.sprite} alt="" className="h-8 w-8 shrink-0" />
                    <span>{pokemonName(row)}</span>
                  </button>
                ))}
                {list.length > CHIPS && (
                  <button type="button" aria-expanded={Boolean(open[text])} onClick={() => setOpen({ ...open, [text]: !open[text] })} className="min-h-10 px-2 text-xs font-semibold text-green-200 underline-offset-2 hover:underline cursor-pointer">
                    {open[text] ? x.fewer : x.more(list.length - CHIPS)}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </details>

      {places.length > 0 && (
        <section>
          <h3 className="mb-2 text-base font-bold text-white">{x.places}</h3>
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
