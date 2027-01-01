import React, { useContext } from 'react';
import { ArrowRight, BarChart3, Combine, Gem, MapPin, Repeat, Sparkles, Star, Target, Utensils } from 'lucide-react';
import biomeIds from '../../data/biome-ids.json';
import type { Language, LegendaryData, LegendaryEntry, LegendarySpawn, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { AGAIN_STYLES, getLevels, getPlaceId, getStructureBiomes, getWildConditions } from '../../utils/legendary';
import { getFormName } from '../../utils/formNames';
import { getFusions } from '../../utils/fusions';
import { OpenBiomeContext, OpenCatchingContext, OpenFormContext, OpenPlaceContext } from '../../utils/openItem';
import { getBiomeLook } from '../biomes/biomeLooks';
import { Modal } from '../Modal';
import { PlanButtons } from '../pokemon/PlanButtons';
import { ItemGuide } from './ItemGuide';
import { WAY_LOOKS } from './wayLooks';
import { PokemonWindowHeader } from '../pokemon/PokemonWindowHeader';

interface LegendaryModalProps {
  pokemon: SpawnEntry;
  entry: LegendaryEntry;
  data: LegendaryData;
  onClose: () => void;
  onOpenStats: () => void;
  onOpenBuilds: (dexId: number) => void;
  /** Called after it was put in the hunt plan or taken out. */
  onHunted: () => void;
  onOpenFood: (dexId: number) => void;
  onOpenShiny: (dexId: number) => void;
  onOpenRaid: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const ACTION = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 px-2 text-sm font-bold leading-tight cursor-pointer';
const TEXT = 'text-[15px] leading-relaxed text-slate-200';

const Chip: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = 'border-slate-700 bg-slate-800/70 text-slate-100', children }) => (
  <span className={`rounded-lg border px-2 py-1 text-sm font-medium leading-tight ${className}`}>{children}</span>
);

const WildSpawn: React.FC<{ spawn: LegendarySpawn; dexId: number; data: LegendaryData; lang: Language; t: Translations }> = ({ spawn, dexId, data, lang, t }) => {
  const l = t.legendary;
  const openBiome = useContext(OpenBiomeContext);
  const conditions = getWildConditions(spawn, data, lang, t);
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
      <p className="flex flex-wrap items-center gap-2 text-base font-bold text-white">
        {l.dims[spawn.dim]}
        <span className="text-sm font-semibold text-slate-300">{l.levels(...spawn.level)}</span>
        {spawn.form && <Chip>{l.whereForm(spawn.form)}</Chip>}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {spawn.everywhere ? <Chip>{l.everywhere}</Chip> : spawn.biomes!.map((b) => {
          const id = (biomeIds as Record<string, string>)[b.en];
          if (!id) return <Chip key={b.en}>{b[lang]}</Chip>;
          const { look, icon: Icon } = getBiomeLook(id);
          return (
            <button
              key={b.en}
              type="button"
              title={t.biomesPage.open(b[lang])}
              onClick={() => openBiome(id, dexId)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border bg-gradient-to-r px-2.5 text-left text-sm font-semibold leading-tight text-white hover:brightness-125 cursor-pointer ${look.band} ${look.frame}`}
            >
              <Icon aria-hidden className={`h-4 w-4 shrink-0 ${look.mark}`} />
              {b[lang]}
            </button>
          );
        })}
      </div>
      {(spawn.terralith || (spawn.more && !spawn.everywhere)) && (
        <p className="mt-2 text-sm text-slate-300">{spawn.terralith ? l.terralithNote : l.moreBiomes(spawn.more!)}</p>
      )}
      {conditions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {conditions.map((c) => (
            <Chip key={c} className="border-violet-500/35 bg-violet-500/15 text-violet-100">
              {c}
            </Chip>
          ))}
        </div>
      )}
    </div>
  );
};

/** The steps to get one legendary, in the order a player does them. */
export const LegendaryModal: React.FC<LegendaryModalProps> = ({ pokemon, entry, data, onClose, onOpenStats, onOpenBuilds, onHunted, onOpenFood, onOpenShiny, onOpenRaid, lang, t }) => {
  const l = t.legendary;
  const levels = getLevels(entry);
  const openCatching = useContext(OpenCatchingContext);
  const openPlace = useContext(OpenPlaceContext);
  const openForm = useContext(OpenFormContext);
  const fusions = getFusions(entry.dexId);
  const { icon: WayIcon, tile } = WAY_LOOKS[entry.way];
  const places = entry.places ?? [];
  const items: [string, number][] = [...(entry.extra ?? []).map((id): [string, number] => [id, 1]), ...(entry.need ?? [])];
  const steps: { title: string; body: React.ReactNode }[] = [];

  if (entry.region !== 'kanto') {
    steps.push({
      title: `${l.unlock} ${l.regions[entry.region]}`,
      body: (
        <p className={TEXT}>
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
          {places.length > 1 && <p className={TEXT}>{l.findEither}</p>}
          {places.map((id) => {
            const place = data.structures[id];
            return (
              <div key={id} className="flex flex-col gap-2">
                <button
                  type="button"
                  title={l.seePlace}
                  onClick={() => openPlace(getPlaceId(id))}
                  className="flex w-full items-center gap-3 rounded-xl border-2 border-emerald-300/60 bg-emerald-300/10 px-3 py-2.5 text-left hover:bg-emerald-300/20 cursor-pointer"
                >
                  <MapPin aria-hidden className="h-6 w-6 shrink-0 text-emerald-300" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-extrabold leading-tight text-white">{place.name}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-slate-200">
                      {getStructureBiomes(data, id, lang, t)} · {l.apart(place.apart.toLocaleString('en-US'))}
                    </span>
                  </span>
                  <ArrowRight aria-hidden className="h-5 w-5 shrink-0 text-emerald-200" />
                </button>
                {place.finder && place.table ? (
                  <>
                    <p className={TEXT}>{l.useTable(data.items[place.finder].en, data.items[place.table].en)}</p>
                    <ItemGuide items={[[place.finder, 1], [place.table, 1]]} data={data} known={[id]} lang={lang} t={t} />
                  </>
                ) : (
                  <p className={TEXT}>{l.noFinder}</p>
                )}
              </div>
            );
          })}
          {places.some((id) => data.structures[id].finder) && (
            <p className="text-sm leading-relaxed text-slate-400">{l.seeker(data.items[data.seeker].en)}</p>
          )}
        </div>
      ),
    });
  }
  if (items.length) steps.push({ title: l.prepare, body: <ItemGuide big items={items} data={data} known={places} lang={lang} t={t} /> });
  if (entry.wild) {
    steps.push({
      title: l.call.wild,
      body: (
        <div className="flex flex-col gap-2">
          {entry.wild.map((spawn, i) => (
            <WildSpawn key={i} spawn={spawn} dexId={entry.dexId} data={data} lang={lang} t={t} />
          ))}
          {!entry.wild.every((w) => w.terralith) && (
            <button
              type="button"
              onClick={() => onOpenFood(entry.dexId)}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-pink-300/60 bg-pink-300/10 px-4 text-sm font-bold text-pink-100 hover:bg-pink-300/25 cursor-pointer sm:w-fit"
            >
              <Utensils aria-hidden className="h-4 w-4 shrink-0" />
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
      body: entry.steps.length === 1 ? (
        <p className="text-base font-semibold leading-relaxed text-white">{entry.steps[0][lang]}</p>
      ) : (
        <ul className="list-disc space-y-1.5 pl-5 text-base leading-relaxed text-slate-100">
          {entry.steps.map((s) => (
            <li key={s.en}>{s[lang]}</li>
          ))}
        </ul>
      ),
    });
  }
  const notes = (entry.notes ?? []).map((n) => n[lang]);

  return (
    <Modal fit label={`${l.open}: ${pokemon.name}`} closeLabel={t.closeModal} onClose={onClose}>
      <article className="flex flex-col gap-4">
        <PokemonWindowHeader
          name={pokemon.name}
          sprite={pokemon.sprite}
          types={pokemon.types}
          starId={entry.dexId}
          note={levels && l.levels(...levels)}
          t={t}
        >
          <p className={`mt-2 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-bold leading-tight text-slate-950 ${tile}`}>
            <WayIcon aria-hidden className="h-4 w-4 shrink-0" />
            {l.ways[entry.way]}
          </p>
        </PokemonWindowHeader>

        <ol className="flex flex-col gap-3">
          {steps.map((step, i) => (
            <li key={step.title} className="rounded-2xl border border-slate-700 bg-slate-950/50 p-3.5 sm:p-4">
              <h3 className="mb-2.5 flex items-center gap-2.5 text-lg font-extrabold leading-tight text-white">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-fuchsia-300 text-base text-slate-950">{i + 1}</span>
                {step.title}
              </h3>
              {step.body}
            </li>
          ))}
        </ol>

        {entry.shinyItem && (
          <section className="rounded-2xl border border-violet-400/40 bg-violet-500/10 p-3.5 sm:p-4">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-violet-200">
              <Sparkles aria-hidden className="h-5 w-5 shrink-0" />
              {l.shinyTitle}
            </h3>
            <p className={`mb-2 mt-1 ${TEXT}`}>
              {l.shinyText(data.items[entry.shinyItem[0]].en, data.items[entry.shinyItem[1]].en)}
            </p>
            <ItemGuide big items={[[entry.shinyItem[0], 1]]} data={data} known={places} lang={lang} t={t} />
          </section>
        )}

        {fusions.length > 0 && (
          <section className="rounded-2xl bg-cyan-500/15 p-3.5 sm:p-4">
            <h3 className="mb-2.5 flex items-center gap-2 text-base font-extrabold text-white">
              <Combine aria-hidden className="h-5 w-5 shrink-0 text-cyan-300" />
              {t.fusion.canFuse}
            </h3>
            <ul className="flex flex-col gap-2">
              {fusions.map(({ label, partner }) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => openForm({ dexId: entry.dexId, name: pokemon.name }, label)}
                    className="flex min-h-13 w-full items-center gap-3 rounded-xl bg-slate-950/60 px-3 py-2 text-left hover:bg-slate-800 cursor-pointer"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-bold leading-tight text-white">{getFormName(pokemon.name, label)}</span>
                      <span className="mt-0.5 block text-sm text-slate-300">{t.fusion.with(partner.name)}</span>
                    </span>
                    <ArrowRight aria-hidden className="h-5 w-5 shrink-0 text-cyan-300" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {entry.raid && (
          <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/40 bg-rose-400/10 p-3.5 sm:p-4">
            <p className={`min-w-0 flex-1 basis-60 ${TEXT}`}>{l.raidNote}</p>
            <button
              type="button"
              onClick={() => onOpenRaid(entry.dexId)}
              className={`${ACTION} border-rose-300/60 bg-rose-300/10 px-4 text-rose-100 hover:bg-rose-300/25 max-sm:w-full`}
            >
              <Gem aria-hidden className="h-4 w-4 shrink-0" />
              {t.raid.open}
            </button>
          </section>
        )}

        {entry.again && (
          <section className="rounded-2xl border border-slate-700 bg-slate-950/50 p-3.5 sm:p-4">
            <h3 className="flex flex-wrap items-center gap-2 text-base font-extrabold text-white">
              <Repeat aria-hidden className="h-5 w-5 shrink-0 text-yellow-300" />
              {t.shiny.againTitle}
              <Chip className={AGAIN_STYLES[entry.again.kind]}>{t.shiny.again[entry.again.kind].label}</Chip>
            </h3>
            <p className={`mt-1.5 ${TEXT}`}>
              {entry.again[lang]}
              {entry.shiny && ` (${l.shiny(entry.shiny)})`}
            </p>
          </section>
        )}

        {notes.length > 0 && (
          <section className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3.5 sm:p-4">
            <h3 className="text-base font-extrabold text-amber-200">{l.notes}</h3>
            <ul className={`mt-1 list-disc space-y-1 pl-5 ${TEXT}`}>
              {notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </section>
        )}

        <PlanButtons dexId={entry.dexId} name={pokemon.name} onOpenBuilds={onOpenBuilds} onHunted={onHunted} t={t} />
        <div className={`-mt-2 grid gap-2 ${entry.way === 'other' ? 'grid-cols-2' : 'grid-cols-1 min-[400px]:grid-cols-3'}`}>
          {entry.way !== 'other' && (
            <button type="button" onClick={() => openCatching(entry.dexId)} className={`${ACTION} border-red-300/60 bg-red-300/10 text-red-100 hover:bg-red-300/25`}>
              <Target aria-hidden className="h-4 w-4 shrink-0" />
              {t.catching.open}
            </button>
          )}
          <button type="button" onClick={onOpenStats} className={`${ACTION} border-violet-300/60 bg-violet-300/10 text-violet-100 hover:bg-violet-300/25`}>
            <BarChart3 aria-hidden className="h-4 w-4 shrink-0" />
            {t.detailOpen}
          </button>
          <button type="button" onClick={() => onOpenShiny(entry.dexId)} className={`${ACTION} border-yellow-300/60 bg-yellow-300/10 text-yellow-100 hover:bg-yellow-300/25`}>
            <Star aria-hidden className="h-4 w-4 shrink-0" />
            {t.shiny.open}
          </button>
        </div>
      </article>
    </Modal>
  );
};
