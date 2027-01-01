import { CloudRain, CloudSun, Footprints, HeartPulse, Layers, Moon, Mountain, Skull, Snowflake, Sprout, Sun, Tornado, Orbit, Triangle, Eye, Sparkles, Zap, ZapOff, Bomb, type LucideIcon } from 'lucide-react';
import type { BasicsId, BasicsTopic } from '../../utils/basics';
import { TYPE_LOOKS, type CardLook } from '../cardLooks';

export const TOPIC_LOOKS: Record<BasicsTopic, CardLook & { icon: LucideIcon; picture: string }> = {
  status: { ...TYPE_LOOKS.poison, icon: HeartPulse, picture: 'cobblemon:full_heal' },
  weather: { ...TYPE_LOOKS.water, icon: CloudSun, picture: 'cobblemon:damp_rock' },
  terrain: { ...TYPE_LOOKS.grass, icon: Layers, picture: 'cobblemon:terrain_extender' },
  hazards: { ...TYPE_LOOKS.ground, icon: Bomb, picture: 'cobblemon:heavy_duty_boots' },
};

export const BASICS_LOOKS: Record<BasicsId, CardLook & { icon: LucideIcon }> = {
  burn: TYPE_LOOKS.fire,
  paralysis: { ...TYPE_LOOKS.electric, icon: ZapOff },
  poison: { ...TYPE_LOOKS.poison, icon: Skull },
  sleep: { ...TYPE_LOOKS.ghost, icon: Moon },
  freeze: TYPE_LOOKS.ice,
  confusion: { ...TYPE_LOOKS.psychic, icon: Orbit },
  sun: { ...TYPE_LOOKS.fire, icon: Sun },
  rain: { ...TYPE_LOOKS.water, icon: CloudRain },
  sandstorm: { ...TYPE_LOOKS.ground, icon: Tornado },
  snow: { ...TYPE_LOOKS.ice, icon: Snowflake },
  electric: { ...TYPE_LOOKS.electric, icon: Zap },
  grassy: { ...TYPE_LOOKS.grass, icon: Sprout },
  misty: { ...TYPE_LOOKS.fairy, icon: Sparkles },
  psychic: { ...TYPE_LOOKS.psychic, icon: Eye },
  stealthRock: { ...TYPE_LOOKS.rock, icon: Mountain },
  spikes: { ...TYPE_LOOKS.ground, icon: Triangle },
  toxicSpikes: { ...TYPE_LOOKS.poison, icon: Skull },
  stickyWeb: { ...TYPE_LOOKS.bug, icon: Footprints },
};
