import type { BaseStats } from '../types';

export type StatRoleKey =
  | 'fastPhysical'
  | 'fastSpecial'
  | 'physical'
  | 'special'
  | 'fast'
  | 'tank'
  | 'bulky'
  | 'balanced';

export function getBaseStatTotal(stats: BaseStats): number {
  return stats.hp + stats.atk + stats.def + stats.spa + stats.spd + stats.spe;
}

/**
 * Derive a concise 1-2 word battle role from Base Stats for quick card scanning.
 */
export function getStatRole(stats: BaseStats): StatRoleKey {
  const { hp, atk, def, spa, spd, spe } = stats;
  const maxOff = Math.max(atk, spa);
  const maxDef = Math.max(def, spd);

  if (spe >= 100 && atk >= 95 && atk >= spa) return 'fastPhysical';
  if (spe >= 100 && spa >= 95 && spa > atk) return 'fastSpecial';
  if (atk >= 95 && atk >= spa + 10) return 'physical';
  if (spa >= 95 && spa >= atk + 10) return 'special';
  if (spe >= 100) return 'fast';
  if ((hp >= 90 && (def >= 90 || spd >= 90) && maxOff < 100) || def >= 105 || spd >= 105) {
    return 'tank';
  }
  if (maxOff >= 90 && (hp >= 85 || maxDef >= 85)) return 'bulky';
  return 'balanced';
}
