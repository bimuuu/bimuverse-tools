import type { BattleData, BuildsData, PokemonDetailForm, PokemonDetails, SpawnEntry, SpecialForm } from '../types';
import type { Foe } from './battleForms';
import { toSetId, type BuildInput } from './buildAdvisor';
import { getSpecialForms, getTransforms } from './specialForms';
import type { BuildsSelection, TeamMember } from './team';
import { getOptions, type BuildOption } from './teamAdvisor';

/** A member with everything worked out for a level and an opponent. */
export interface Evaluated {
  member: TeamMember;
  pokemon: SpawnEntry;
  details: PokemonDetails;
  /** The form outside battle. */
  variant: PokemonDetailForm;
  /** Mega or Primal form it fights in, if chosen. */
  transform?: SpecialForm;
  /** What it fights as: the variant, or the variant with the transformation applied. */
  form: PokemonDetailForm;
  /** What the sets were worked out from. */
  input: BuildInput;
  options: BuildOption[];
  chosen: BuildOption | undefined;
}

/** What a member keeps for a pressed set. The best one is the same as none chosen, so going back to it leaves nothing to save. */
export const toKeptSet = (options: Pick<BuildOption, 'index'>[], index: number): number | undefined => (index === options[0]?.index ? undefined : index);

interface Situation {
  level: number;
  levelMovesOnly?: boolean;
  foes?: Foe[];
  balloonPops?: boolean;
  battle: BattleData;
  builds: BuildsData;
}

export const DEFAULT_LEVEL = 50;

/** The level that goes with the opponent; without one, the highest the player can use. A team from a link without a level was made at 50. */
export function getUsualLevel({ shared }: Pick<BuildsSelection, 'shared'>, foes: { level: number }[] | undefined, cap: number | undefined): number {
  if (foes?.length) return Math.min(100, Math.max(...foes.map((m) => m.level)));
  return (!shared && cap) || DEFAULT_LEVEL;
}

export function evaluateMember(member: TeamMember, pokemon: SpawnEntry, details: PokemonDetails, { level, levelMovesOnly = false, foes, balloonPops, battle, builds }: Situation): Evaluated {
  const special = getSpecialForms(member.dexId);
  const transform = getTransforms(special).find((f) => f.label === member.form);
  const variant = details.forms.find((f) => f.label === (transform ? transform.base?.label : member.form)) ?? details.forms[0];
  const form: PokemonDetailForm = transform
    ? {
        ...variant,
        types: transform.types ?? variant.types,
        baseStats: transform.baseStats ?? variant.baseStats,
        abilities: transform.ability ? [transform.ability] : variant.abilities,
        hidden: transform.ability ? [] : variant.hidden,
        sprite: transform.sprite ?? variant.sprite,
      }
    : variant;
  const input: BuildInput = { id: toSetId(pokemon.name, form.label), form, details, special, transform, level, levelMovesOnly, balloonPops, battle, builds };
  const options = getOptions(input, foes);
  const chosen = options.find((o) => o.index === member.set) ?? options[0];
  return { member, pokemon, details, variant, transform, form, input, options, chosen };
}
