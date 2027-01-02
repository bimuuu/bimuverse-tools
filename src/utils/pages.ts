import type { Language, PageTab } from '../types';
import type { Translations } from '../i18n/translations';

export const TABS: PageTab[] = ['spawns', 'dex', 'hunt', 'forms', 'powers', 'legendary', 'shiny', 'breeding', 'evolution', 'upgrade', 'catching', 'fishing', 'ride', 'fossils', 'alphas', 'start', 'journey', 'builds', 'plans', 'counters', 'moves', 'abilities', 'held', 'training', 'trainers', 'raid', 'type-chart', 'basics', 'drops', 'food', 'items', 'biomes', 'places', 'berries', 'money', 'cards', 'tools', 'help', 'about'];

/** Where a page is on the site. The list of Pokémon is the home page. Chats hold these addresses, so they must not change. */
export const getPagePath = (tab: PageTab, lang: Language): string => `${lang === 'th' ? 'th/' : ''}${tab === 'spawns' ? '' : `${tab}/`}`;

/** Page names as in the menus. */
export const getPageLabels = (t: Translations): Record<PageTab, string> => ({
  spawns: t.navSpawns,
  dex: t.navDex,
  hunt: t.navHunt,
  forms: t.navForms,
  powers: t.navPowers,
  basics: t.navBasics,
  tools: t.navTools,
  legendary: t.navLegendary,
  builds: t.navBuilds,
  plans: t.navPlans,
  counters: t.navCounters,
  drops: t.navDrops,
  food: t.navFood,
  items: t.navItems,
  berries: t.navBerries,
  money: t.navMoney,
  cards: t.navCards,
  shiny: t.navShiny,
  breeding: t.navBreeding,
  evolution: t.navEvolution,
  upgrade: t.navUpgrade,
  catching: t.navCatching,
  fishing: t.navFishing,
  ride: t.navRide,
  fossils: t.navFossils,
  alphas: t.navAlphas,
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
  help: t.navHelp,
  about: t.aboutLabel,
});
