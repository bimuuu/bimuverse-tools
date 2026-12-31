import React from 'react';
import type { Language, SpawnFoodData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { byTime, type Prey, type Stop } from '../../utils/hunt';
import { formatShare } from '../../utils/spawnFood';
import { AreaCard, CardPicture, CardPictures } from '../AreaCard';
import { BigSprite } from '../BigSprite';
import { getBiomeLook } from '../biomes/biomeLooks';

/** What the page knows about a Pokémon in one of its forms. */
export type Describe = (dexId: number, form?: string) => { name: string; sprite: string };

const ALSO = 2;

interface StopCardProps {
  data: SpawnFoodData;
  stop: Stop;
  describe: Describe;
  onOpen: () => void;
  lang: Language;
  t: Translations;
}

/** One biome to visit, with everything to catch there. */
export const StopCard: React.FC<StopCardProps> = ({ data, stop, describe, onOpen, lang, t }) => {
  const biome = data.biomes[stop.biome];
  const { look, icon } = getBiomeLook(biome.id.split(':')[1]);
  const { instead } = stop;
  const nameOf = ({ dexId, form, wish, steps }: Prey) => `${describe(dexId, form).name}${steps.length ? ` → ${describe(wish.dexId, wish.form).name}` : ''}`;
  return (
    <AreaCard look={look} icon={icon} title={biome.name} subtitle={(lang === 'th' && biome.th) || undefined} badge={t.hunt.catches(stop.prey.length)} onClick={onOpen}>
      <CardPictures count={stop.prey.length}>
        {byTime(stop).flatMap(([time, list]) =>
          list.map(({ prey, spot }) => (
            <CardPicture
              key={prey.wish.dexId + (prey.wish.form ?? '')}
              picture={<BigSprite src={describe(prey.dexId, prey.form).sprite} className="h-18 w-18 sm:h-20 sm:w-20" />}
              name={nameOf(prey)}
              note={`${time === 'any' ? t.food.anyTime : t.food.dayTimes[time]} ${formatShare(spot.chance)}`}
            />
          )),
        )}
      </CardPictures>
      {instead.length > 0 && (
        <span className="block text-xs leading-relaxed text-slate-300">
          {t.hunt.orAt(instead.slice(0, ALSO).map((b) => data.biomes[b].name).join(', '), instead.length - ALSO)}
        </span>
      )}
    </AreaCard>
  );
};
