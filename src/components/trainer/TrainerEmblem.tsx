import React from 'react';
import { getPrize, type TrainerSpot } from '../../utils/trainers';
import { ItemIcon } from '../items/ItemIcon';
import { getTrainerLook } from './trainerLooks';

/** The trainer's badge or trophy, or the symbol of their type for the Elite Four. `className` gives the size. */
export const TrainerEmblem: React.FC<{ spot: TrainerSpot; className?: string }> = ({ spot, className = 'h-10 w-10' }) => {
  const prize = getPrize(spot);
  const { icon: Icon, tile } = getTrainerLook(spot);
  if (prize) return <ItemIcon id={prize} className={className} />;
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-xl text-slate-950 ${tile} ${className}`}>
      <Icon className="h-[62%] w-[62%]" />
    </span>
  );
};
