import React from 'react';
import type { Berry } from '../../types';
import { berryPicture } from '../../utils/berries';

export const BerryPicture: React.FC<{ berry: Berry; className?: string }> = ({ berry, className = 'h-10 w-10' }) => (
  <img src={berryPicture(berry)} alt="" className={`pixelated shrink-0 select-none object-contain ${className}`} />
);
