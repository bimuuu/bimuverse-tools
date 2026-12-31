import { Bird, Footprints, Gauge, MoveVertical, RotateCw, Timer, Waves, type LucideIcon } from 'lucide-react';
import type { RideStat, RideWay } from '../../types';

export const WAY_LOOKS: Record<RideWay, { icon: LucideIcon; text: string; active: string; tile: string; fill: string }> = {
  air: { icon: Bird, text: 'text-cyan-200', active: 'border-cyan-300 bg-cyan-300 text-slate-950', tile: 'bg-cyan-300', fill: 'bg-cyan-400/15' },
  land: { icon: Footprints, text: 'text-lime-200', active: 'border-lime-300 bg-lime-300 text-slate-950', tile: 'bg-lime-300', fill: 'bg-lime-400/15' },
  water: { icon: Waves, text: 'text-blue-300', active: 'border-blue-400 bg-blue-400 text-slate-950', tile: 'bg-blue-400', fill: 'bg-blue-400/15' },
};

export const STAT_LOOKS: Record<RideStat, { icon: LucideIcon; text: string }> = {
  speed: { icon: Gauge, text: 'text-pink-300' },
  accel: { icon: Timer, text: 'text-red-300' },
  skill: { icon: RotateCw, text: 'text-sky-300' },
  jump: { icon: MoveVertical, text: 'text-green-300' },
};
