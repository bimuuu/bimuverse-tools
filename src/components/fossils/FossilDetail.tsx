import React, { useContext, useState } from 'react';
import { ChevronRight, Compass, Crown, FlaskConical, MapPin, Sparkles, TriangleAlert } from 'lucide-react';
import type { FossilsData, FossilSite, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getColorType, getOtherPlaces, getSureSites, type FossilRow } from '../../utils/fossils';
import { OpenBiomeContext, OpenItemContext } from '../../utils/openItem';
import { getPokemonCategories } from '../../utils/pokemonCategories';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { CategoryPill } from '../category/CategoryPill';
import { AREA_ICONS } from '../IconChoices';
import { ItemIcon } from '../items/ItemIcon';
import { StarButton } from '../StarButton';
import { TypeBadge } from '../TypeBadge';

interface FossilDetailProps {
  row: FossilRow;
  data: FossilsData;
  onOpenMachine: () => void;
  onOpenSpawn: (name: string) => void;
  onOpenLegendary: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const LINK = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-3 text-sm font-semibold text-white hover:border-slate-400 hover:bg-slate-700 cursor-pointer';
const CHIP = 'min-h-10 rounded-lg border border-teal-400/40 bg-teal-400/10 px-2.5 text-xs font-semibold text-teal-100 hover:border-teal-300 cursor-pointer sm:min-h-8';
const BIOMES = 4;

const SiteBox: React.FC<{ site: FossilSite; chance: number; data: FossilsData; lang: Language; t: Translations }> = ({ site, chance, data, lang, t }) => {
  const x = t.fossilsPage;
  const openBiome = useContext(OpenBiomeContext);
  const [all, setAll] = useState(false);
  const [Icon, color] = AREA_ICONS[site.area];
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/60 p-3 sm:last:odd:col-span-2">
      <div className="flex items-center gap-2.5">
        <Icon aria-hidden className={`h-7 w-7 shrink-0 ${color}`} />
        <div className="min-w-0 flex-1">
          <p className="font-bold leading-tight text-white">{site.place[lang]}</p>
          <p className="mt-0.5 text-xs text-slate-300">{site[lang]}</p>
        </div>
        <span className={`shrink-0 rounded-md px-2 py-1 text-xs font-bold ${chance === 1 ? 'bg-emerald-300 text-slate-950' : 'bg-slate-700 text-white'}`}>{chance === 1 ? x.sure : x.perhaps}</span>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {(all ? site.biomes : site.biomes.slice(0, BIOMES)).map((id) => (
          <button key={id} type="button" onClick={() => openBiome(id)} className={CHIP}>
            {(lang === 'th' && data.biomes[id].th) || data.biomes[id].en}
          </button>
        ))}
        {site.biomes.length > BIOMES && (
          <button type="button" onClick={() => setAll(!all)} className="min-h-10 px-1.5 text-xs font-semibold text-teal-200 underline-offset-2 hover:underline cursor-pointer sm:min-h-8">
            {all ? t.placesPage.fewer : t.placesPage.moreBiomes(site.biomes.length - BIOMES)}
          </button>
        )}
      </div>
    </div>
  );
};

/** One Pokémon: what to put in the machine and where to get it. */
export const FossilDetail: React.FC<FossilDetailProps> = ({ row: { entry, recipes }, data, onOpenMachine, onOpenSpawn, onOpenLegendary, lang, t }) => {
  const x = t.fossilsPage;
  const openItem = useContext(OpenItemContext);
  const [shiny, setShiny] = useState(false);
  const recipe = recipes[shiny ? 1 : 0];
  const { icon: Icon, frame, band, mark } = TYPE_LOOKS[getColorType(entry)];
  // The machine starts as soon as it is full and knows a Pokémon, so a fossil that works alone must not go in too soon.
  const alone = recipe.items.length > 1 ? recipe.items.find((id) => data.pokemon.some((p) => p.items.length === 1 && p.items[0] === id)) : undefined;

  return (
    <article className="flex flex-col gap-4">
      <header className={`relative flex items-center gap-4 overflow-hidden rounded-2xl border-2 bg-gradient-to-r p-3 pr-14 ${band} ${frame}`}>
        {entry.dexId && <StarButton star={entry.dexId} name={entry.name} className="right-2 top-13" t={t} />}
        <Icon aria-hidden className={`absolute -bottom-6 -right-4 h-32 w-32 opacity-15 ${mark}`} />
        <BigSprite src={entry.sprite} className="relative h-24 w-24 shrink-0 sm:h-32 sm:w-32" />
        <div className="relative min-w-0">
          <h2 className="break-words text-2xl font-extrabold leading-tight text-white">{entry.name}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {entry.types.map((type) => (
              <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                <TypeBadge type={type} label={t.typeNames[type]} />
              </span>
            ))}
            {getPokemonCategories(entry.name, entry.dexId).map((kind) => (
              <CategoryPill key={kind} category={kind} t={t} />
            ))}
          </div>
          {recipe.ivs && <p className="mt-2 text-sm font-semibold text-slate-100">{x.ivs(recipe.ivs)}</p>}
        </div>
      </header>

      {recipes.length > 1 && (
        <div role="group" aria-label={x.versions} className="grid grid-cols-2 gap-2">
          {[false, true].map((on) => (
            <button
              key={String(on)}
              type="button"
              aria-pressed={shiny === on}
              onClick={() => setShiny(on)}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 px-3 text-sm font-bold cursor-pointer ${shiny === on ? 'border-yellow-300 bg-yellow-300 text-slate-950' : 'border-slate-700 bg-slate-800 text-white hover:border-yellow-300/70'}`}
            >
              {on && <Sparkles className="h-4 w-4" />}
              {on ? x.shinySure : x.normal}
            </button>
          ))}
        </div>
      )}

      <section>
        <h3 className="mb-2 text-base font-bold text-white">{x.need(recipe.items.length)}</h3>
        <ol className="grid gap-3">
          {recipe.items.map((id) => {
            const sites = getSureSites(data, id);
            const others = getOtherPlaces(data, id);
            const { name, notes } = data.items[id];
            return (
              <li key={id} className="rounded-2xl border-2 border-orange-200/30 bg-slate-900 p-3">
                <button type="button" onClick={() => openItem(id)} className="group flex min-h-14 w-full items-center gap-3 text-left cursor-pointer">
                  <ItemIcon id={id} className="h-14 w-14" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-extrabold leading-tight text-white group-hover:underline">{name}</span>
                    <span className="block text-xs font-semibold text-orange-100">{x.allWays}</span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" />
                </button>
                {notes && (
                  <ul className="mt-2 grid gap-1.5">
                    {notes.map((note) => (
                      <li key={note.en} className="flex gap-2 rounded-xl bg-slate-950/60 px-3 py-2 text-sm text-slate-200">
                        <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-orange-200" />
                        {note[lang]}
                      </li>
                    ))}
                  </ul>
                )}
                {sites.length > 0 && (
                  <>
                    <p className="mb-2 mt-3 text-sm font-semibold text-slate-200">{x.digAt}</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {sites.map(({ site, chance }) => (
                        <SiteBox key={site.en} site={site} chance={chance} data={data} lang={lang} t={t} />
                      ))}
                    </div>
                    {others.length > 0 && (
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
                        <strong className="text-slate-100">{x.maybeAt}</strong> {others.map((place) => place[lang]).join(', ')}
                      </p>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {alone && (
        <p className="flex gap-2.5 rounded-xl border-2 border-amber-300/60 bg-amber-300/10 p-3 text-sm font-semibold leading-relaxed text-amber-50">
          <TriangleAlert aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          {x.lastWarning(data.items[alone].name)}
        </p>
      )}

      <button type="button" onClick={onOpenMachine} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-orange-200 px-4 text-base font-extrabold text-slate-950 hover:bg-orange-100 cursor-pointer">
        <FlaskConical className="h-5 w-5" />
        {x.toMachine}
      </button>
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={() => onOpenSpawn(entry.name)} className={`${LINK} ${recipe.kind === 'special' ? '' : 'sm:col-span-2'}`}>
          <Compass className="h-4 w-4 text-emerald-300" />
          {x.toSpawns}
        </button>
        {recipe.kind === 'special' && (
          <button type="button" onClick={() => onOpenLegendary(entry.dexId!)} className={LINK}>
            <Crown className="h-4 w-4 text-fuchsia-300" />
            {x.toLegendary}
          </button>
        )}
      </div>
    </article>
  );
};
