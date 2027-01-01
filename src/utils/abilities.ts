import type { AbilitiesData, AbilityGoal, AbilityOwner } from '../types';

export const ABILITY_GOALS: AbilityGoal[] = ['field', 'immune', 'power', 'raise', 'lower', 'speed', 'first', 'bulk', 'heal', 'cure', 'inflict', 'trap'];

/** Abilities that also do something outside battles. */
export const WORLD_EFFECTS = ['levitate', 'lightningrod', 'voltabsorb', 'motordrive'] as const;
export type WorldEffect = (typeof WORLD_EFFECTS)[number];
export const getWorldEffect = (id: string): WorldEffect | undefined => WORLD_EFFECTS.find((e) => e === id);

export const ABILITY_SLOTS = ['normal', 'hidden', 'special'] as const;
export type AbilitySlot = (typeof ABILITY_SLOTS)[number];
export const getSlot = ([, slot]: AbilityOwner): AbilitySlot => ABILITY_SLOTS[slot];

export type AbilityWayId = 'always' | 'share' | 'capsule' | 'meal' | 'patch' | 'raid' | 'breed' | 'fish' | 'form';

export const CAPSULE = 'cobblemon:ability_capsule';
export const PATCH = 'cobblemon:ability_patch';
export const SAUCE = 'cobblecuisine:sour_bean_sauce';
export const ENIGMA = 'cobblemon:enigma_berry';

export const ownerKey = ([dex, , form]: AbilityOwner): string => (form ? `${dex}/${form}` : String(dex));

/** Everything that gives one Pokémon the ability, easiest first. */
export function getAbilityWays(data: AbilitiesData, owner: AbilityOwner): AbilityWayId[] {
  const slot = getSlot(owner);
  if (slot === 'special') return ['form'];
  if (slot === 'normal') return data.normals[ownerKey(owner)] ? ['share', 'capsule'] : ['always'];
  const { wild, breed, raid, fish } = data.hidden[ownerKey(owner)] ?? {};
  const works: [AbilityWayId, unknown][] = [
    ['meal', wild],
    ['patch', true],
    ['raid', raid],
    ['breed', breed],
    ['fish', fish],
  ];
  return works.filter(([, known]) => known).map(([way]) => way);
}

/** How many Pokémon have it in each slot; forms of one Pokémon count once. */
export function countSlots(who: AbilityOwner[]): Record<AbilitySlot, number> {
  const count = (slot: AbilitySlot) => new Set(who.filter((o) => getSlot(o) === slot).map(([dex]) => dex)).size;
  return { normal: count('normal'), hidden: count('hidden'), special: count('special') };
}

type Ability = AbilitiesData['abilities'][string];

/** How many Pokémon it is recommended for; forms of one Pokémon count once. */
export const countUsed = ({ used = [] }: Ability): number => new Set(used.map(([dex]) => dex)).size;

/** Most used in the recommended sets first. */
export const byUse = (a: Ability, b: Ability): number => countUsed(b) - countUsed(a);

/** Those it is recommended for, best first. */
export function getRecommended({ used = [], who }: Ability): AbilityOwner[] {
  return [
    ...new Set(
      used.flatMap(([dex, form]) => {
        const own = who.filter((owner) => owner[0] === dex);
        const exact = own.filter((owner) => owner[2] === form);
        return exact.length ? exact : own;
      }),
    ),
  ];
}

export const countOwners = (who: AbilityOwner[]): number => new Set(who.map(([dex]) => dex)).size;
