import React from 'react';
import type { TrainerEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getAce, getSpecialty } from '../../utils/trainers';
import { BigSprite } from '../BigSprite';
import { TypeBadge } from '../TypeBadge';
import { BattleSizeBadge } from './BattleSizeBadge';
import { TrainerEmblem } from './TrainerEmblem';
import { getTrainerLook } from './trainerLooks';

interface TrainerBannerProps {
  trainer: TrainerEntry;
  /** Above the name. */
  eyebrow?: React.ReactNode;
  /** Next to the type. */
  facts: string;
  /** Right end, after the strongest Pokémon. */
  corner?: React.ReactNode;
  className?: string;
  t: Translations;
}

/** Who the trainer is: badge, name, type and strongest Pokémon, on the colour of their type. */
export const TrainerBanner: React.FC<TrainerBannerProps> = ({ trainer, eyebrow, facts, corner, className = '', t }) => {
  const { icon: Icon, band, mark } = getTrainerLook(trainer);
  const type = getSpecialty(trainer);
  const ace = getAce(trainer);
  return (
    <div className={`relative flex items-center gap-3 overflow-hidden bg-gradient-to-r p-3 sm:gap-4 sm:p-4 ${band} ${className}`}>
      <Icon aria-hidden className={`absolute -bottom-8 -right-6 h-36 w-36 opacity-15 ${mark}`} />
      <span className="relative shrink-0 rounded-2xl bg-slate-950/50 p-2">
        <TrainerEmblem spot={trainer} className="h-12 w-12 sm:h-16 sm:w-16" />
      </span>
      <div className="relative min-w-0 flex-1">
        {eyebrow}
        <h2 className="break-words text-xl font-extrabold leading-tight text-white sm:text-2xl">{trainer.name}</h2>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-100 sm:text-sm">
          {type && (
            <span className="inline-flex rounded-md bg-slate-950/70">
              <TypeBadge type={type} label={t.typeNames[type]} />
            </span>
          )}
          <BattleSizeBadge trainer={trainer} t={t} />
          {facts}
        </div>
      </div>
      {ace && <BigSprite src={ace.sprite} className={`relative shrink-0 ${corner ? 'hidden h-20 w-20 sm:block' : 'h-20 w-20 sm:h-24 sm:w-24'}`} />}
      {corner && <div className="relative shrink-0">{corner}</div>}
    </div>
  );
};
