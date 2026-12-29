import type { Translations } from '../i18n/translations';
import type { BaseStats, BattleForm, TrainerPokemon } from '../types';

/** Returns the Pokémon as it battles in `form`; anything the form doesn't change is kept. */
export function applyForm(mon: TrainerPokemon, form: BattleForm | undefined): TrainerPokemon {
  if (!form) return mon;
  return {
    ...mon,
    types: form.types ?? mon.types,
    baseStats: form.baseStats ?? mon.baseStats,
    ability: form.ability ?? mon.ability,
    role: form.role ?? mon.role,
    sprite: form.sprite ?? mon.sprite,
  };
}

export function getStatDelta(
  base: BaseStats | null,
  current: BaseStats | null,
  key: keyof BaseStats,
): number {
  return base && current ? current[key] - base[key] : 0;
}

export function formatDelta(delta: number): string {
  return delta > 0 ? `+${delta}` : String(delta);
}

/** Stat stage changes as text, e.g. "Def +1, Spe +1". */
export function formatBoosts(boost: Record<string, number>, t: Translations): string {
  return Object.entries(boost)
    .map(([stat, n]) => {
      const label = stat === 'accuracy' ? t.accuracyLabel : t.statLabels[stat as keyof typeof t.statLabels];
      return `${label ?? stat} ${formatDelta(n)}`;
    })
    .join(', ');
}
