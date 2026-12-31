import type { PokemonDetailForm } from '../types';
import type { Build } from './buildAdvisor';
import { NATURES } from './damage';
import { countSpecialForms, getSpecialForms } from './specialForms';
import { getAbilityWish, NO_TERA_CHANGE, type UpgradeChoice, type UpgradeGoal } from './upgrade';

const NO_DYNAMAX = [888, 889, 890];
const URSHIFU = 892;

/** What to choose for each goal so that a Pokémon matches a set; goals it cannot use are left out. No `form` means it only exists in battle (Mega). */
export function getSetChoices(build: Build, dexId: number, form: PokemonDetailForm | null): Partial<Record<UpgradeGoal, Partial<UpgradeChoice>>> {
  const nature = NATURES[build.nature.toLowerCase()];
  const wish = form && build.ability ? getAbilityWish(form, build.ability.id) : null;
  return {
    nature: nature.up ? { up: nature.up, down: nature.down } : { up: 'none' },
    iv: {},
    ...(wish !== null && { ability: { wish } }),
    ...(build.tera && !NO_TERA_CHANGE.includes(dexId) && { tera: { type: build.tera } }),
    ...(form && !NO_DYNAMAX.includes(dexId) && { dynamax: {} }),
    ...(form && countSpecialForms(getSpecialForms(dexId), 'gmax') > 0 && { gmax: { urshifu: dexId === URSHIFU } }),
  };
}
