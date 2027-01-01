/** The cheapest potion that still gives back most of the HP a Pokémon has at this level. */
const getPotion = (level: number) => (level <= 30 ? 'super_potion' : level <= 60 ? 'hyper_potion' : 'max_potion');

/** What is worth carrying into a battle against foes of this level: one to heal, one to revive, one for statuses. */
export const getBattleItems = (level: number): string[] => [getPotion(level), 'revive', 'full_heal'].map((id) => `cobblemon:${id}`);
