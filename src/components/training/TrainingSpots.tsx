import React, { useContext, useMemo, useState } from 'react';
import { MapPin, PackageSearch } from 'lucide-react';
import type { BaseStats, Language, SpawnEntry, SpawnFoodData, TrainingData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { useSpawnFood } from '../../utils/pokemonDetails';
import { OpenItemContext } from '../../utils/openItem';
import { BackToClose } from '../../utils/pageHistory';
import { formatShare } from '../../utils/spawnFood';
import { getTrainingSpots, type TrainingFoe, type TrainingSpot } from '../../utils/training';
import { ItemIcon } from '../items/ItemIcon';
import { Modal } from '../Modal';
import { PokemonSprite } from '../TypeBadge';

interface TrainingSpotsProps {
  data: TrainingData;
  pokemon: SpawnEntry[];
  stat: keyof BaseStats;
  onJumpToPokemon: (name: string) => void;
  lang: Language;
  t: Translations;
}

const SHOWN = 6;
const FACES = 4;
const NAMES = 2;
/** Rarer ones are not worth a line. */
const MIN_CHANCE = 0.005;

const percent = (share: number) => `${Math.round(share * 100)}%`;

export const TrainingSpots: React.FC<TrainingSpotsProps> = ({ data, pokemon, stat, onJumpToPokemon, lang, t }) => {
  const x = t.training;
  const openItem = useContext(OpenItemContext);
  const { data: spawns, failed, retry } = useSpawnFood();
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<TrainingSpot | null>(null);
  const spots = useMemo(() => (spawns ? getTrainingSpots(data, spawns, stat) : []), [data, spawns, stat]);
  const byDex = useMemo(() => new Map(pokemon.map((s) => [s.dexId!, s])), [pokemon]);
  const statName = x.stats[stat];
  const drink = data.meals[stat];

  return (
    <section aria-labelledby="training-spots">
      <h2 id="training-spots" className="text-lg font-bold text-white">
        {x.spotsTitle(statName)}
      </h2>
      <p className="mb-3 mt-0.5 text-sm text-slate-400">{x.spotsHint}</p>
      <button type="button" onClick={() => openItem(drink.id)} className="mb-4 flex w-full items-center gap-3 rounded-2xl border border-pink-400/40 bg-pink-400/5 p-3 text-left hover:border-pink-300 cursor-pointer">
        <ItemIcon id={drink.id} className="h-10 w-10" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-white">{x.drinkTitle(drink.name)}</span>
          <span className="block text-xs leading-relaxed text-slate-300">{x.drinkText(statName)}</span>
        </span>
        <PackageSearch aria-hidden className="h-4 w-4 shrink-0 text-amber-200" />
      </button>

      {failed ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button type="button" onClick={retry} className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer">
            {t.retry}
          </button>
        </div>
      ) : !spawns ? (
        <div role="status" aria-label={t.detailsLoading} className="grid animate-pulse grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: SHOWN }, (_, n) => (
            <div key={n} className="h-44 rounded-2xl bg-slate-800/60" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(all ? spots : spots.slice(0, SHOWN)).map((spot) => {
            const givers = spot.foes.filter((f) => f.ev);
            const names = biomeNames(spawns, spot, lang);
            return (
              <button
                key={spot.key}
                type="button"
                onClick={() => setOpen(spot)}
                className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-left transition-colors hover:border-slate-700 hover:bg-slate-900 cursor-pointer"
              >
                <span className="flex w-full items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate text-base font-bold text-white">{names[0]}</span>
                    <span className="block truncate text-xs text-slate-400">
                      {names.length > 1 && `${x.moreBiomes(names.length - 1)} · `}
                      {describe(spawns, spot, t)}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-xl font-extrabold leading-none tabular-nums text-purple-200">{percent(spot.share)}</span>
                    <span className="text-xs text-slate-400">{x.giveIt}</span>
                  </span>
                </span>
                <span className="mt-auto flex w-full gap-1 rounded-xl border border-slate-800/80 bg-slate-950/50 px-2 py-1.5">
                  {givers.slice(0, FACES).map((f) => (
                    <PokemonSprite key={`${f.dex}${f.label}`} src={byDex.get(f.dex)?.sprite ?? ''} alt="" className="h-12 w-12" />
                  ))}
                </span>
                <span className="w-full truncate text-sm text-slate-200">
                  {givers.slice(0, NAMES).map((f) => `${byDex.get(f.dex)?.name} +${f.ev}`).join(' · ')}
                </span>
              </button>
            );
          })}
        </div>
      )}
      {spots.length > SHOWN && (
        <button type="button" onClick={() => setAll(!all)} className="mt-4 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 text-sm font-semibold text-slate-200 hover:border-purple-400/60 hover:text-white cursor-pointer">
          {all ? x.showLess : x.showAll(spots.length)}
        </button>
      )}

      {open && spawns && <BackToClose onClose={() => setOpen(null)} />}
      {open && spawns && (
        <Modal label={biomeNames(spawns, open, lang)[0]} closeLabel={t.closeModal} onClose={() => setOpen(null)}>
          <SpotDetails spot={open} spawns={spawns} byDex={byDex} stat={stat} onJumpToPokemon={onJumpToPokemon} lang={lang} t={t} />
        </Modal>
      )}
    </section>
  );
};

const biomeNames = (spawns: SpawnFoodData, spot: TrainingSpot, lang: Language) =>
  spot.biomes.map((i) => {
    const { name, th } = spawns.biomes[i];
    return (lang === 'th' && th) || name;
  });

function describe(spawns: SpawnFoodData, { biomes, place, anyTime }: TrainingSpot, t: Translations): string {
  const { dim } = spawns.biomes[biomes[0]];
  return [dim !== 'overworld' && t.legendary.dims[dim], t.food.positions[place.position], anyTime ? t.food.anyTime : t.food.dayTimes[place.time]].filter(Boolean).join(' · ');
}

const SpotDetails: React.FC<{
  spot: TrainingSpot;
  spawns: SpawnFoodData;
  byDex: Map<number, SpawnEntry>;
  stat: keyof BaseStats;
  onJumpToPokemon: (name: string) => void;
  lang: Language;
  t: Translations;
}> = ({ spot, spawns, byDex, stat, onJumpToPokemon, lang, t }) => {
  const x = t.training;
  const names = biomeNames(spawns, spot, lang);
  const seen = spot.foes.filter((f) => f.chance >= MIN_CHANCE);
  const list = (foes: TrainingFoe[]) => (
    <ul className="grid gap-2 sm:grid-cols-2">
      {foes.map((f) => {
        const entry = byDex.get(f.dex);
        return (
          entry && (
            <li key={`${f.dex}${f.label}`}>
              <button type="button" onClick={() => onJumpToPokemon(entry.name)} className="flex w-full items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-950/50 px-2.5 py-1.5 text-left hover:border-purple-400/60 cursor-pointer">
                <PokemonSprite src={entry.sprite} alt="" className="h-11 w-11 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-white">
                    {entry.name}
                    {f.label && <span className="font-normal text-slate-400"> ({f.label})</span>}
                  </span>
                  <span className="block text-xs text-slate-400">{x.appears(formatShare(f.chance))}</span>
                </span>
                {f.ev > 0 && <span className="shrink-0 rounded-lg bg-purple-400/20 px-2 py-1 text-sm font-bold text-purple-100">+{f.ev}</span>}
              </button>
            </li>
          )
        );
      })}
    </ul>
  );
  const others = seen.filter((f) => !f.ev);
  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="pr-12">
        <h2 className="text-xl font-extrabold text-white">{names[0]}</h2>
        <p className="mt-0.5 text-slate-400">{describe(spawns, spot, t)}</p>
      </div>
      {names.length > 1 && (
        <p className="flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2 text-slate-300">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-purple-300" />
          <span>
            <strong className="text-white">{x.alsoIn}</strong> {names.slice(1).join(', ')}
          </span>
        </p>
      )}
      <section>
        <h3 className="mb-2 font-bold text-white">{x.giversTitle(x.stats[stat], percent(spot.share))}</h3>
        {list(seen.filter((f) => f.ev))}
      </section>
      {others.length > 0 && (
        <details className="rounded-xl border border-slate-800 p-3">
          <summary className="cursor-pointer font-semibold text-slate-200">{x.othersTitle(others.length)}</summary>
          <div className="mt-3">{list(others)}</div>
        </details>
      )}
    </div>
  );
};
