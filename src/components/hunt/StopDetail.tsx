import React, { useContext, useEffect, useState } from 'react';
import { Check, Clock, GitBranch, MapPinOff, Moon, Sun, Sunrise, Sunset, Target, Trees, Utensils, type LucideIcon } from 'lucide-react';
import type { Language, SpawnFoodData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { byTime, wishKey, type HuntSpot, type Prey, type Stop } from '../../utils/hunt';
import { OpenBiomeContext, OpenCatchingContext } from '../../utils/openItem';
import { formatShare, getFoodAdvice, type FoodOption, type SpawnTime } from '../../utils/spawnFood';
import { BigSprite } from '../BigSprite';
import { BiomeTile, getBiomeLook } from '../biomes/biomeLooks';
import { FoodRow } from '../food/FoodCard';
import { SpotFacts } from '../food/SpotCard';
import { WindowHeader } from '../WindowParts';
import type { Describe } from './StopCard';

const TIME_ICONS: Record<SpawnTime | 'any', LucideIcon> = { any: Clock, day: Sun, dusk: Sunset, night: Moon, dawn: Sunrise };
const SHOWN = 6;

const button = 'inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold cursor-pointer';
const plain = 'border-slate-600 bg-slate-800 text-slate-100 hover:border-slate-400 hover:text-white';

interface StopDetailProps {
  data: SpawnFoodData;
  stop: Stop;
  describe: Describe;
  onCaught: (key: string) => void;
  onSkip: () => void;
  onOpenFood: (prey: Prey, spot: HuntSpot) => void;
  onOpenEvolution: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

/** Everything to do in one biome, by the time of day. */
export const StopDetail: React.FC<StopDetailProps> = ({ data, stop, onSkip, ...rest }) => {
  const { lang, t } = rest;
  const h = t.hunt;
  const openBiome = useContext(OpenBiomeContext);
  const [all, setAll] = useState(false);
  const biome = data.biomes[stop.biome];
  const { look, icon } = getBiomeLook(biome.id.split(':')[1]);
  const { instead } = stop;
  return (
    <div className="flex flex-col gap-4">
      <WindowHeader look={look} icon={icon} title={biome.name} subtitle={(lang === 'th' && biome.th) || undefined} note={h.catches(stop.prey.length)} />
      {byTime(stop).map(([time, list]) => {
        const Icon = TIME_ICONS[time];
        return (
          <section key={time}>
            <h3 className="mb-2 flex items-center gap-2 text-base font-extrabold text-white">
              <Icon aria-hidden className="h-5 w-5 text-amber-300" />
              {time === 'any' ? t.food.anyTime : t.food.dayTimes[time]}
            </h3>
            <ul className="flex flex-col gap-3">
              {list.map(({ prey, spot }) => (
                <PreyItem key={wishKey(prey.wish)} data={data} prey={prey} spot={spot} {...rest} />
              ))}
            </ul>
          </section>
        );
      })}
      <section className="rounded-2xl border border-slate-700 bg-slate-950/50 p-3.5">
        <h3 className="text-base font-extrabold text-white">{h.noneNear}</h3>
        {instead.length > 0 && (
          <>
            <p className="mt-0.5 text-sm text-slate-300">{h.instead}</p>
            <ul className="mt-2.5 grid gap-2 min-[400px]:grid-cols-2 sm:grid-cols-3">
              {(all ? instead : instead.slice(0, SHOWN)).map((b) => (
                <li key={b}>
                  <button type="button" onClick={() => openBiome(data.biomes[b].id)} className="flex min-h-12 w-full items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-2 py-1.5 text-left text-sm font-bold leading-tight text-white hover:border-slate-400 cursor-pointer">
                    <BiomeTile biome={getBiomeLook(data.biomes[b].id.split(':')[1])} />
                    <span className="min-w-0">
                      {data.biomes[b].name}
                      {lang === 'th' && data.biomes[b].th && <span className="block text-xs font-medium text-slate-300">{data.biomes[b].th}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          {instead.length > SHOWN && (
            <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className={`${button} ${plain}`}>
              {all ? t.food.fewerPlaces : t.food.allPlaces(instead.length)}
            </button>
          )}
          <button type="button" onClick={onSkip} className={`${button} border-amber-300/60 bg-amber-300/15 text-amber-100 hover:bg-amber-300/25`}>
            <MapPinOff className="h-4 w-4" />
            {h.skip}
          </button>
          <button type="button" onClick={() => openBiome(biome.id)} className={`${button} ${plain}`}>
            <Trees className="h-4 w-4" />
            {h.openBiome}
          </button>
        </div>
      </section>
    </div>
  );
};

const PreyItem: React.FC<Omit<StopDetailProps, 'stop' | 'onSkip'> & { prey: Prey; spot: HuntSpot }> = ({ data, prey, spot, describe, onCaught, onOpenFood, onOpenEvolution, lang, t }) => {
  const h = t.hunt;
  const openCatching = useContext(OpenCatchingContext);
  const { name, sprite } = describe(prey.dexId, prey.form);
  const wanted = describe(prey.wish.dexId, prey.wish.form).name;
  // Worked out after the window is shown: it takes a moment on phones.
  const [food, setFood] = useState<FoodOption | null>();
  useEffect(() => {
    const timer = setTimeout(() => setFood(getFoodAdvice(data, prey.target, spot).value ?? null), 50);
    return () => clearTimeout(timer);
  }, [data, prey, spot]);
  return (
    <li className="rounded-2xl border border-slate-700 bg-slate-800/50 p-3">
      <div className="flex items-center gap-3">
        <span className="shrink-0 rounded-xl bg-slate-950/60 p-1.5">
          <BigSprite src={sprite} className="h-16 w-16 sm:h-20 sm:w-20" />
        </span>
        <div className="min-w-0 flex-1">
          <h4 className="break-words text-lg font-extrabold leading-tight text-white">{name}</h4>
          {prey.steps.length > 0 && <p className="mt-0.5 text-sm font-semibold text-cyan-200">{h.thenEvolve(wanted)}</p>}
        </div>
        <p className="shrink-0 text-right">
          <span className="block text-2xl font-extrabold leading-none tabular-nums text-white">{formatShare(spot.chance)}</span>
          <span className="mt-1 block text-xs text-slate-300">{h.perSpawn}</span>
        </p>
      </div>
      <SpotFacts data={data} spot={spot} withoutTime className="mt-3" lang={lang} t={t} />
      {food === undefined ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-3 h-18 animate-pulse rounded-2xl bg-slate-800" />
      ) : (
        food && (
          <div className="mt-3">
            <p className="mb-1.5 text-sm font-bold text-pink-200">{h.food}</p>
            <ul>
              <FoodRow data={data} option={food} base={spot.chance} lang={lang} t={t} />
            </ul>
          </div>
        )
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => onCaught(wishKey(prey.wish))} className={`${button} border-emerald-300 bg-emerald-300 text-slate-950 hover:bg-emerald-200`}>
          <Check className="h-4 w-4" />
          {h.caught}
        </button>
        <button type="button" onClick={() => openCatching(prey.dexId, prey.form)} className={`${button} ${plain}`}>
          <Target className="h-4 w-4 text-red-300" />
          {h.balls}
        </button>
        <button type="button" onClick={() => onOpenFood(prey, spot)} className={`${button} ${plain}`}>
          <Utensils className="h-4 w-4 text-pink-300" />
          {h.moreFood}
        </button>
        {prey.steps.length > 0 && (
          <button type="button" onClick={() => onOpenEvolution(prey.wish.dexId)} className={`${button} ${plain}`}>
            <GitBranch className="h-4 w-4 text-cyan-300" />
            {h.howToEvolve}
          </button>
        )}
      </div>
    </li>
  );
};
