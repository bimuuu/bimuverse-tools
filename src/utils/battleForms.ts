import type { Translations } from '../i18n/translations';
import type { BaseStats, BattleForm, TrainerEntry, TrainerPokemon } from '../types';
import { getBattleSize } from './trainers';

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

/** One Pokémon of the opponent, in the form it is judged in. */
export interface Foe {
  mon: TrainerPokemon;
  form?: BattleForm;
  /** Position in the trainer's team. */
  slot: number;
  /** Each side has more than one out at a time. */
  crowded?: boolean;
}

export const NORMAL_FORM = -1;

/** The opponent's team. `forms` holds an index into each Pokémon's forms; left out: its first form, as trainers use theirs. */
export function getFoes(trainer: Pick<TrainerEntry, 'id' | 'mode' | 'team'>, forms: (number | undefined)[] = []): Foe[] {
  const crowded = getBattleSize(trainer) > 1;
  return trainer.team.map((mon, slot) => {
    const chosen = forms[slot];
    return { mon, slot, crowded, form: chosen === NORMAL_FORM ? undefined : mon.forms?.[chosen ?? 0] ?? mon.forms?.[0] };
  });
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
