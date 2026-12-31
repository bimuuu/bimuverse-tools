import { Trophy, type LucideIcon } from 'lucide-react';
import { getSpecialty, type TrainerSpot } from '../../utils/trainers';
import { TYPE_LOOKS, type CardLook } from '../cardLooks';

const CHAMPION_LOOK: CardLook & { icon: LucideIcon } = {
  icon: Trophy,
  frame: 'border-amber-300/60 hover:border-amber-200',
  band: 'from-amber-500/65 to-amber-500/15',
  tile: 'bg-amber-300',
  mark: 'text-amber-200',
};

/** The colours of the trainer's type, or gold for a champion with a mixed team. */
export function getTrainerLook(spot: TrainerSpot) {
  const type = getSpecialty(spot);
  return type ? TYPE_LOOKS[type] : CHAMPION_LOOK;
}
