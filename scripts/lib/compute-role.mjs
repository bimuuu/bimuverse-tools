export function computeRole(stats) {
  if (!stats) return 'Balanced';
  const { hp, atk, def, spa, spd, spe } = stats;
  const maxOff = Math.max(atk, spa);
  const maxDef = Math.max(def, spd);
  if (spe >= 100 && atk >= 95 && atk >= spa) return 'Fast Physical';
  if (spe >= 100 && spa >= 95 && spa > atk) return 'Fast Special';
  if (atk >= 110 && atk >= spa + 15) return 'Physical Sweeper';
  if (spa >= 110 && spa >= atk + 15) return 'Special Sweeper';
  if (hp >= 90 && (def >= 95 || spd >= 95) && maxOff < 100) return 'Tank / Wall';
  if (def >= 105 || spd >= 105) return 'Defensive';
  if (spe >= 105) return 'Speedster';
  if (maxOff >= 95 && maxDef >= 85) return 'Bulky Attacker';
  return 'Balanced';
}
