import React, { useContext } from 'react';
import { Gem, MapPin, PawPrint } from 'lucide-react';
import type { ItemFinderData, ItemRecipe, Language, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatChance } from '../../utils/drops';
import type { FoundRow, ItemWay } from '../../utils/itemFinder';
import { OpenAlphasContext, OpenPlaceContext, OpenRaidContext } from '../../utils/openItem';
import { CraftTable } from './CraftTable';
import { ItemIcon } from './ItemIcon';
import { PokemonSprite } from '../TypeBadge';

export interface WayTexts {
  data: ItemFinderData;
  pokemonOf: (dexId: number) => SpawnEntry | undefined;
  lang: Language;
  t: Translations;
}

export const placeName = ({ data, lang }: WayTexts, index: number): string => {
  const place = data.places[index];
  return (lang === 'th' && place.th) || place.en;
};
/** Names stay English, as in the game; groups of items are translated. */
export const partName = ({ data, lang }: WayTexts, id: string): string => {
  const item = data.items[id];
  return (id.startsWith('#') && lang === 'th' && item.th) || item.name;
};

const chanceText = ({ data, t }: WayTexts, [place, chance]: FoundRow): string => {
  if (!chance) return t.items.unknownChance;
  const { kind } = data.places[place];
  return kind === 'chest' || kind === 'dig' || kind === 'trainer' ? t.items.chance[kind](formatChance(chance)) : formatChance(chance);
};

/** The best option of a way in one line, for the cards. */
export function getWayLine(way: ItemWay, texts: WayTexts): string {
  const { t, lang } = texts;
  const i = t.items;
  switch (way.kind) {
    case 'craft':
      return way.recipes[0].parts.map(([id, n]) => `${n} × ${partName(texts, id)}`).join(', ');
    case 'shop':
      return `${i.price(way.shops[0][1])} · ${placeName(texts, way.shops[0][0])}`;
    case 'grow':
      return way.grow.wild ? i.wild[way.grow.wild] : i.cross(...(way.grow.cross![0].map((id) => partName(texts, id)) as [string, string]));
    case 'mine':
      return i.breakBlock(way.blocks.join(', '));
    case 'inside':
      return way.places.map((p) => placeName(texts, p)).join(', ');
    case 'notes':
      return way.notes[0][lang];
    case 'drop':
      return `${texts.pokemonOf(way.drops[0][0])?.name} · ${i.chance.drop(formatChance(way.drops[0][1]))}`;
    case 'gacha':
      return i.gachaNote;
    default:
      return `${placeName(texts, way.found[0][0])} · ${chanceText(texts, way.found[0])}`;
  }
}

const ROW = 'flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 rounded-lg bg-slate-950/50 px-3 py-2';

/** The name of a place, which opens its card on the Places page where it has one; a Raid Den opens the Raid page and Alphas the page about them. */
const PlaceLink: React.FC<{ index: number; item: string; texts: WayTexts }> = ({ index, item, texts }) => {
  const openPlace = useContext(OpenPlaceContext);
  const openRaid = useContext(OpenRaidContext);
  const openAlphas = useContext(OpenAlphasContext);
  const { id, kind, en } = texts.data.places[index];
  const stars = kind === 'raid' ? Number(en.match(/(\d) ★/)?.[1]) : 0;
  if (stars)
    return (
      <button type="button" onClick={() => openRaid({ tier: stars })} className="inline-flex min-h-10 items-center gap-1.5 text-left font-semibold text-rose-200 underline-offset-2 hover:text-rose-100 hover:underline cursor-pointer">
        <Gem aria-hidden className="h-4 w-4 shrink-0 text-rose-300" />
        {placeName(texts, index)}
      </button>
    );
  if (kind === 'alpha')
    return (
      <button type="button" onClick={() => openAlphas({ view: 'fight' })} className="inline-flex min-h-10 items-center gap-1.5 text-left font-semibold text-violet-200 underline-offset-2 hover:text-violet-100 hover:underline cursor-pointer">
        <PawPrint aria-hidden className="h-4 w-4 shrink-0 text-violet-300" />
        {placeName(texts, index)}
      </button>
    );
  if (!id) return <span className="text-slate-100">{placeName(texts, index)}</span>;
  return (
    <button type="button" onClick={() => openPlace(id, item)} className="inline-flex min-h-10 items-center gap-1.5 text-left font-semibold text-teal-200 underline-offset-2 hover:text-teal-100 hover:underline cursor-pointer sm:min-h-6">
      <MapPin className="h-4 w-4 shrink-0 text-teal-300" />
      {placeName(texts, index)}
    </button>
  );
};

const Recipe: React.FC<{ recipe: ItemRecipe; texts: WayTexts; onOpenItem: (id: string) => void }> = ({ recipe, texts, onOpenItem }) => {
  const i = texts.t.items;
  return (
    <div className="rounded-lg bg-slate-950/50 px-3 py-2">
      <p className="text-xs text-slate-400">
        {[recipe.at ? i.stations[recipe.at] : i.stationTable, recipe.makes && i.makes(recipe.makes)].filter(Boolean).join(' · ')}
      </p>
      <ul className="mt-1.5 flex flex-wrap gap-1.5">
        {recipe.parts.map(([id, n]) => {
          const text = (
            <>
              <ItemIcon id={id} className="h-6 w-6" />
              {n} × {partName(texts, id)}
            </>
          );
          const box = 'inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-left text-xs font-semibold';
          return (
            <li key={id}>
              {texts.data.items[id].groups ? (
                <button type="button" onClick={() => onOpenItem(id)} className={`${box} border-amber-300/40 text-amber-100 hover:bg-amber-300/15 cursor-pointer`}>
                  {text}
                </button>
              ) : (
                <span className={`${box} border-slate-800 text-slate-200`}>{text}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/** Everything about one kind of way. */
export const WayDetails: React.FC<{ way: ItemWay; item: string; texts: WayTexts; onOpenItem: (id: string) => void; onOpenDrops: () => void }> = ({ way, item, texts, onOpenItem, onOpenDrops }) => {
  const { t, lang } = texts;
  const i = t.items;
  switch (way.kind) {
    case 'craft':
      return (
        <div className="flex flex-col gap-1.5">
          {way.recipes.map((recipe) =>
            recipe.grid || recipe.free ? (
              <CraftTable key={JSON.stringify(recipe)} recipe={recipe} item={item} texts={texts} onOpenItem={onOpenItem} />
            ) : (
              <Recipe key={JSON.stringify(recipe)} recipe={recipe} texts={texts} onOpenItem={onOpenItem} />
            ),
          )}
        </div>
      );
    case 'shop':
      return (
        <ul className="flex flex-col gap-1.5">
          {way.shops.map(([place, price]) => (
            <li key={place} className={ROW}>
              <PlaceLink index={place} item={item} texts={texts} />
              <span className="text-xs font-semibold text-amber-200">{i.price(price)}</span>
            </li>
          ))}
        </ul>
      );
    case 'grow':
      return (
        <ul className="flex flex-col gap-1.5">
          {way.grow.wild && <li className={ROW}>{i.wild[way.grow.wild]}</li>}
          {way.grow.cross?.map(([a, b]) => (
            <li key={a + b} className={ROW}>
              {i.cross(partName(texts, a), partName(texts, b))}
            </li>
          ))}
          <li className="px-3 text-xs text-slate-400">{i.plantMore}</li>
        </ul>
      );
    case 'mine':
      return <p className={ROW}>{i.breakBlock(way.blocks.join(', '))}</p>;
    case 'notes':
      return (
        <ul className="flex flex-col gap-1.5">
          {way.notes.map((note) => (
            <li key={note.en} className={ROW}>
              {note[lang]}
            </li>
          ))}
        </ul>
      );
    case 'inside':
      return (
        <ul className="flex flex-col gap-1.5">
          {way.places.map((place) => (
            <li key={place} className={ROW}>
              <PlaceLink index={place} item={item} texts={texts} />
              <span className="text-xs text-slate-400">{i.always}</span>
            </li>
          ))}
        </ul>
      );
    case 'drop':
      return (
        <div>
          <ul className="flex flex-col gap-1.5">
            {way.drops.slice(0, 3).map(([dex, chance]) => {
              const pokemon = texts.pokemonOf(dex);
              if (!pokemon) return null;
              return (
                <li key={dex} className="flex items-center gap-2 rounded-lg bg-slate-950/50 px-2 py-1">
                  <PokemonSprite src={pokemon.sprite} alt="" className="h-9 w-9 shrink-0" />
                  <span className="min-w-0 flex-1 text-slate-100">
                    {pokemon.name}
                    <span className="block text-xs text-slate-400">{t.rarityLabel(pokemon.rarity)}</span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-amber-200">{i.chance.drop(formatChance(chance))}</span>
                </li>
              );
            })}
          </ul>
          <button type="button" onClick={onOpenDrops} className="mt-1.5 min-h-10 sm:min-h-8 px-3 text-xs font-semibold text-lime-300 hover:text-lime-200 hover:underline cursor-pointer">
            {i.allDrops(way.count)}
          </button>
        </div>
      );
    case 'gacha':
      return <p className={ROW}>{i.gachaNote}</p>;
    default:
      return (
        <ul className="flex flex-col gap-1.5">
          {way.found.map((row) => (
            <li key={row[0]} className={ROW}>
              <PlaceLink index={row[0]} item={item} texts={texts} />
              <span className="text-xs font-semibold text-amber-200">{chanceText(texts, row)}</span>
              {(row[2] === 1 || row[3]) && (
                <span className="w-full text-xs text-slate-400">{[row[2] === 1 && i.once, row[3] && i.fromLevel(row[3])].filter(Boolean).join(' · ')}</span>
              )}
            </li>
          ))}
          {way.kind === 'expedition' && <li className="px-3 text-xs text-slate-400">{i.expeditionNote}</li>}
          {way.found.length === 3 && <li className="px-3 text-xs text-slate-400">{i.topOnly}</li>}
        </ul>
      );
  }
};
