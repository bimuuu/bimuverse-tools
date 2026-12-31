import { Dna, Fingerprint, Gem, Leaf, Maximize2, Sparkles, type LucideIcon } from 'lucide-react';
import type { BattleData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatBattleTermName } from '../../utils/battleTerms';
import type { Build } from '../../utils/buildAdvisor';
import type { UpgradeGoal } from '../../utils/upgrade';
import { TYPE_LOOKS, type CardLook } from '../cardLooks';

/** Colour, symbol and item picture of everything the Upgrade page changes. */
export const GOAL_LOOKS: Record<UpgradeGoal, CardLook & { icon: LucideIcon; picture: string }> = {
  nature: { ...TYPE_LOOKS.grass, icon: Leaf, picture: 'cobblemon:adamant_mint' },
  iv: { ...TYPE_LOOKS.electric, icon: Dna, picture: 'obc:bottle_cap_gold' },
  ability: { ...TYPE_LOOKS.water, icon: Fingerprint, picture: 'cobblemon:ability_capsule' },
  tera: { ...TYPE_LOOKS.ice, icon: Gem, picture: 'mega_showdown:stellar_tera_shard' },
  dynamax: { ...TYPE_LOOKS.fighting, icon: Maximize2, picture: 'mega_showdown:dynamax_candy' },
  gmax: { ...TYPE_LOOKS.psychic, icon: Sparkles, picture: 'mega_showdown:max_soup' },
};

/** What a set asks for, in a word or two; Dynamax and Gigantamax are the same for every set. */
export function getWantedValue(goal: UpgradeGoal, { nature, ability, tera }: Build, battle: BattleData, t: Translations): string | undefined {
  if (goal === 'nature') return nature;
  if (goal === 'iv') return t.builds.fixIv;
  if (goal === 'ability') return ability ? battle.abilities[ability.id]?.name ?? formatBattleTermName('ability', ability.id) : undefined;
  if (goal === 'tera') return tera && t.typeNames[tera];
  return undefined;
}
