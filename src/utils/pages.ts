import type { PageTab } from '../types';
import type { Translations } from '../i18n/translations';

/** Page names as in the menus. */
export const getPageLabels = (t: Translations): Record<PageTab, string> => ({
  spawns: t.navSpawns,
  forms: t.navForms,
  legendary: t.navLegendary,
  builds: t.navBuilds,
  drops: t.navDrops,
  food: t.navFood,
  items: t.navItems,
  berries: t.navBerries,
  money: t.navMoney,
  shiny: t.navShiny,
  breeding: t.navBreeding,
  evolution: t.navEvolution,
  catching: t.navCatching,
  fishing: t.navFishing,
  ride: t.navRide,
  fossils: t.navFossils,
  moves: t.navMoves,
  abilities: t.navAbilities,
  held: t.navHeld,
  biomes: t.navBiomes,
  places: t.navPlaces,
  start: t.navStart,
  journey: t.navJourney,
  raid: t.navRaid,
  trainers: t.navTrainers,
  training: t.navTraining,
  'type-chart': t.navTypeChart,
  about: t.aboutLabel,
});
