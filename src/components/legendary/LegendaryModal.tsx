import React, { useContext } from 'react';
import { BarChart3, Gem, Repeat, Sparkles, Star, Target, Utensils } from 'lucide-react';
import type { Language, LegendaryData, LegendaryEntry, LegendarySpawn, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { AGAIN_STYLES, WAY_STYLES, getLevels, getStructureBiomes } from '../../utils/legendary';
import { OpenCatchingContext } from '../../utils/openItem';
import { Modal } from '../Modal';
import { PokemonSprite, TypeBadge } from '../TypeBadge';
import { ItemGuide } from './ItemGuide';

interface LegendaryModalProps {
  pokemon: SpawnEntry;
  entry: LegendaryEntry;
  data: LegendaryData;
  onClose: () => void;
  onOpenStats: () => void;
  onOpenFood: (dexId: number) => void;
  onOpenShiny: (dexId: number) => void;
  onOpenRaid: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const Chip: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = 'border-slate-700 bg-slate-800/70 text-slate-300', children }) => (
  <span className={`rounded-lg border px-2 py-0.5 text-xs font-medium ${className}`}>{children}</span>
);

const WildSpawn: React.FC<{ spawn: LegendarySpawn; data: LegendaryData; lang: Language; t: Translations }> = ({ spawn, data, lang, t }) => {
  const l = t.legendary;
  const item = (id: string) => (lang === 'th' && data.items[id].th) || data.items[id].en;
  const conditions = [
    spawn.time && l.time[spawn.time],
    spawn.weather && l.weather[spawn.weather],
    spawn.sky !== undefined && (spawn.sky ? l.sky : l.noSky),
    spawn.water && l.water,
    spawn.below !== undefined && l.below(spawn.below),
    spawn.near && l.near(item(spawn.near)),
    spawn.on && l.on(item(spawn.on)),
    spawn.boost && l.boost[spawn.boost[0]](spawn.boost[1]),
  ].filter(Boolean) as string[];
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
      <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-200">
        {l.dims[spawn.dim]}
        <span className="text-xs font-medium text-slate-400">{l.levels(...spawn.level)}</span>
        {spawn.form && <Chip>{l.whereForm(spawn.form)}</Chip>}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {spawn.everywhere ? <Chip>{l.everywhere}</Chip> : spawn.biomes!.map((b) => <Chip key={b.en}>{b[lang]}</Chip>)}
      </div>
      {(spawn.terralith || (spawn.more && !spawn.everywhere)) && (
        <p className="mt-1.5 text-xs text-slate-400">{spawn.terralith ? l.terralithNote : l.moreBiomes(spawn.more!)}</p>
      )}
      {conditions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {conditions.map((c) => (
            <Chip key={c} className="border-violet-500/35 bg-violet-500/15 text-violet-200">
              {c}
            </Chip>
          ))}
        </div>
      )}
    </div>
  );
};

/** The steps to get one legendary, in the order a player does them. */
export const LegendaryModal: React.FC<LegendaryModalProps> = ({ pokemon, entry, data, onClose, onOpenStats, onOpenFood, onOpenShiny, onOpenRaid, lang, t }) => {
  const l = t.legendary;
  const levels = getLevels(entry);
  const openCatching = useContext(OpenCatchingContext);
  const places = entry.places ?? [];
  const items: [string, number][] = [...(entry.extra ?? []).map((id): [string, number] => [id, 1]), ...(entry.need ?? [])];
  const steps: { title: string; body: React.ReactNode }[] = [];

  if (entry.region !== 'kanto') {
    steps.push({
      title: `${l.unlock} ${l.regions[entry.region]}`,
      body: (
        <p className="text-sm text-slate-300">
          {l.unlockText[entry.region]} {l.reopen}
        </p>
      ),
    });
  }
  if (places.length) {
    steps.push({
      title: l.find,
      body: (
        <div className="flex flex-col gap-2">
          {places.length > 1 && <p className="text-sm text-slate-300">{l.findEither}</p>}
          {places.map((id) => {
            const place = data.structures[id];
            return (
              <div key={id} className="flex flex-col gap-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2">
                  <p className="text-sm font-semibold text-slate-100">{place.name}</p>
                  <p className="text-xs text-slate-400">
                    {getStructureBiomes(data, id, lang, t)} · {l.apart(place.apart.toLocaleString('en-US'))}
                  </p>
                </div>
                {place.finder && place.table ? (
                  <>
                    <p className="text-sm text-slate-300">{l.useTable(data.items[place.finder].en, data.items[place.table].en)}</p>
                    <ItemGuide items={[[place.finder, 1], [place.table, 1]]} data={data} known={[id]} lang={lang} t={t} />
                  </>
                ) : (
                  <p className="text-sm text-slate-300">{l.noFinder}</p>
                )}
              </div>
            );
          })}
          {places.some((id) => data.structures[id].finder) && (
            <p className="text-xs text-slate-400">{l.seeker(data.items[data.seeker].en)}</p>
          )}
        </div>
      ),
    });
  }
  if (items.length) steps.push({ title: l.prepare, body: <ItemGuide items={items} data={data} known={places} lang={lang} t={t} /> });
  if (entry.wild) {
    steps.push({
      title: l.call.wild,
      body: (
        <div className="flex flex-col gap-2">
          {entry.wild.map((spawn, i) => (
            <WildSpawn key={i} spawn={spawn} data={data} lang={lang} t={t} />
          ))}
          {!entry.wild.every((w) => w.terralith) && (
            <button
              type="button"
              onClick={() => onOpenFood(entry.dexId)}
              className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-lg border border-pink-400/50 bg-pink-400/15 px-3 text-xs font-semibold text-pink-100 hover:bg-pink-400/25 cursor-pointer"
            >
              <Utensils className="h-3.5 w-3.5" />
              {t.food.open}
            </button>
          )}
        </div>
      ),
    });
  }
  if (entry.steps) {
    steps.push({
      title: l.call[entry.way],
      body: (
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-300">
          {entry.steps.map((s) => (
            <li key={s.en}>{s[lang]}</li>
          ))}
        </ul>
      ),
    });
  }
  const notes = (entry.notes ?? []).map((n) => n[lang]);

  return (
    <Modal label={`${l.open}: ${pokemon.name}`} closeLabel={t.closeModal} onClose={onClose}>
      <article className="flex flex-col gap-5">
        <header className="flex items-start gap-3 pr-12">
          <PokemonSprite src={pokemon.sprite} alt="" className="h-20 w-20 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-400">#{String(entry.dexId).padStart(4, '0')}</div>
            <h2 className="text-xl font-extrabold text-white">{pokemon.name}</h2>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {pokemon.types.map((type) => (
                <TypeBadge key={type} type={type} label={t.typeNames[type]} />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Chip className={WAY_STYLES[entry.way]}>{l.ways[entry.way]}</Chip>
              {levels && <Chip>{l.levels(...levels)}</Chip>}
              {entry.shiny && <Chip>{l.shiny(entry.shiny)}</Chip>}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenStats}
                className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 text-xs font-semibold text-violet-200 hover:border-violet-400/60 cursor-pointer"
              >
                <BarChart3 className="h-3.5 w-3.5" />
                {t.detailOpen}
              </button>
              {entry.way !== 'other' && (
                <button
                  type="button"
                  onClick={() => openCatching(entry.dexId)}
                  className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border border-red-400/50 bg-red-400/15 px-2.5 text-xs font-semibold text-red-100 hover:bg-red-400/25 cursor-pointer"
                >
                  <Target className="h-3.5 w-3.5" />
                  {t.catching.open}
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenShiny(entry.dexId)}
                className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border border-yellow-300/50 bg-yellow-300/15 px-2.5 text-xs font-semibold text-yellow-100 hover:bg-yellow-300/25 cursor-pointer"
              >
                <Star className="h-3.5 w-3.5" />
                {t.shiny.open}
              </button>
            </div>
          </div>
        </header>

        <ol className="flex flex-col gap-5">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-3">
              <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-fuchsia-400 text-sm font-extrabold text-slate-950">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="mb-2 mt-0.5 text-base font-bold text-white">{step.title}</h3>
                {step.body}
              </div>
            </li>
          ))}
        </ol>

        {entry.shinyItem && (
          <section className="rounded-xl border border-violet-500/35 bg-violet-500/10 p-3">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-violet-200">
              <Sparkles className="h-4 w-4 shrink-0" />
              {l.shinyTitle}
            </h3>
            <p className="mb-2 mt-1 text-sm text-slate-200">
              {l.shinyText(data.items[entry.shinyItem[0]].en, data.items[entry.shinyItem[1]].en)}
            </p>
            <ItemGuide items={[[entry.shinyItem[0], 1]]} data={data} known={places} lang={lang} t={t} />
          </section>
        )}

        {entry.raid && (
          <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/35 bg-rose-400/10 p-3">
            <p className="text-sm text-slate-200">{l.raidNote}</p>
            <button
              type="button"
              onClick={() => onOpenRaid(entry.dexId)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-400/50 bg-rose-400/15 px-3 text-xs font-semibold text-rose-100 hover:bg-rose-400/25 cursor-pointer"
            >
              <Gem className="h-3.5 w-3.5" />
              {t.raid.open}
            </button>
          </section>
        )}

        {entry.again && (
          <section className="rounded-xl border border-slate-700 bg-slate-950/50 p-3">
            <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-100">
              <Repeat className="h-4 w-4 shrink-0 text-yellow-300" />
              {t.shiny.againTitle}
              <Chip className={AGAIN_STYLES[entry.again.kind]}>{t.shiny.again[entry.again.kind].label}</Chip>
            </h3>
            <p className="mt-1.5 text-sm text-slate-300">{entry.again[lang]}</p>
          </section>
        )}

        {notes.length > 0 && (
          <section className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
            <h3 className="text-sm font-semibold text-amber-200">{l.notes}</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-200">
              {notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </section>
        )}
        <p className="text-xs text-slate-400">{l.source}</p>
      </article>
    </Modal>
  );
};
