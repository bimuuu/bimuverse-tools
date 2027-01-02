import React, { lazy, type ComponentType } from 'react';
import type { EvolutionDataset, PageTab, SpawnEntry } from '../types';
import { readAddress } from '../utils/address';
import { readJourney } from '../utils/journey';
import { loadTrainers, readTrainerId } from '../utils/trainerTeams';

// Each page and the data it needs are separate files, loaded when the page is first opened.
// The browser keeps them after that. Pages get the data as props, so they need not wait for it.
const loadSpawns = async () => ({ spawns: (await import('../data/spawns.json')).default as SpawnEntry[] });
const loadEvolutions = async () => ({ evolutionData: (await import('../data/evolution-chains.json')).default as EvolutionDataset });

/** Pages ask for the trainers of a mode themselves. This starts the one they will ask for first together with the page, where that is known. */
function startTrainers(tab: PageTab): void {
  const params = readAddress();
  const here = params.get('tab') === tab;
  const linked = here ? readTrainerId(params.get('trainer') ?? undefined)?.mode : undefined;
  const mode =
    tab === 'money' ? 'default'
    : tab === 'journey' || (tab === 'counters' && here && !params.get('pokemon')) ? (linked ?? readJourney(params).mode)
    : tab === 'trainers' && here ? (linked ?? 'default')
    : linked;
  if (mode) loadTrainers(mode).catch(() => undefined);
}
const withTrainers = <D,>(tab: PageTab, loadData: () => Promise<D>) => () => {
  startTrainers(tab);
  return loadData();
};

const merge = async <A, B>(a: Promise<A>, b: Promise<B>): Promise<A & B> => ({ ...(await a), ...(await b) });
const loadNothing = async () => ({});

const preloads: Partial<Record<PageTab, () => Promise<unknown>>> = {};
/** Starts loading before the click, e.g. on hover. */
export const preloadPage = (tab: PageTab): void => void preloads[tab]?.().catch(() => undefined);

/** A page that loads when shown. The props that `loadData` gives are filled in here. */
function lazyPage<P extends D, D extends object>(tab: PageTab, loadPage: () => Promise<ComponentType<P>>, loadData: () => Promise<D>) {
  const start = () => Promise.all([loadPage(), loadData()]);
  preloads[tab] = start;
  return lazy(async () => {
    const [Page, data] = await start();
    const Filled: React.FC<Omit<P, keyof D>> = (props) => <Page {...({ ...props, ...data } as unknown as P & React.JSX.IntrinsicAttributes)} />;
    return { default: Filled };
  });
}

export const SpawnLookupPage = lazyPage('spawns', () => import('./SpawnLookupPage').then((m) => m.SpawnLookupPage), () => merge(loadSpawns(), loadEvolutions()));
export const DexPage = lazyPage('dex', () => import('./DexPage').then((m) => m.DexPage), loadSpawns);
export const HuntPage = lazyPage('hunt', () => import('./HuntPage').then((m) => m.HuntPage), loadSpawns);
export const SpecialFormsPage = lazyPage('forms', () => import('./SpecialFormsPage').then((m) => m.SpecialFormsPage), loadSpawns);
export const PowersPage = lazyPage('powers', () => import('./PowersPage').then((m) => m.PowersPage), loadSpawns);
export const LegendaryPage = lazyPage('legendary', () => import('./LegendaryPage').then((m) => m.LegendaryPage), loadSpawns);
export const ShinyPage = lazyPage('shiny', () => import('./ShinyPage').then((m) => m.ShinyPage), () => merge(loadSpawns(), loadEvolutions()));
export const BreedingPage = lazyPage('breeding', () => import('./BreedingPage').then((m) => m.BreedingPage), loadSpawns);
export const EvolutionPage = lazyPage('evolution', () => import('./EvolutionPage').then((m) => m.EvolutionPage), loadSpawns);
export const UpgradePage = lazyPage('upgrade', () => import('./UpgradePage').then((m) => m.UpgradePage), loadSpawns);
export const CatchingPage = lazyPage('catching', () => import('./CatchingPage').then((m) => m.CatchingPage), loadSpawns);
export const FishingPage = lazyPage('fishing', () => import('./FishingPage').then((m) => m.FishingPage), loadSpawns);
export const RidePage = lazyPage('ride', () => import('./RidePage').then((m) => m.RidePage), loadSpawns);
export const AlphasPage = lazyPage('alphas', () => import('./AlphasPage').then((m) => m.AlphasPage), loadSpawns);
export const FossilsPage = lazyPage('fossils', () => import('./FossilsPage').then((m) => m.FossilsPage), loadSpawns);
export const StartPage = lazyPage('start', () => import('./StartPage').then((m) => m.StartPage), loadSpawns);
export const JourneyPage = lazyPage('journey', () => import('./JourneyPage').then((m) => m.JourneyPage), withTrainers('journey', loadNothing));
export const BuildsPage = lazyPage('builds', () => import('./BuildsPage').then((m) => m.BuildsPage), withTrainers('builds', loadSpawns));
export const PlansPage = lazyPage('plans', () => import('./PlansPage').then((m) => m.PlansPage), loadSpawns);
export const CountersPage = lazyPage('counters', () => import('./CountersPage').then((m) => m.CountersPage), withTrainers('counters', loadSpawns));
export const MovesPage = lazyPage('moves', () => import('./MovesPage').then((m) => m.MovesPage), loadSpawns);
export const AbilitiesPage = lazyPage('abilities', () => import('./AbilitiesPage').then((m) => m.AbilitiesPage), loadSpawns);
export const HeldItemsPage = lazyPage('held', () => import('./HeldItemsPage').then((m) => m.HeldItemsPage), loadSpawns);
export const TrainingPage = lazyPage('training', () => import('./TrainingPage').then((m) => m.TrainingPage), loadSpawns);
export const TrainerScoutingPage = lazyPage('trainers', () => import('./TrainerScoutingPage').then((m) => m.TrainerScoutingPage), withTrainers('trainers', () => merge(loadSpawns(), loadEvolutions())));
export const RaidPage = lazyPage('raid', () => import('./RaidPage').then((m) => m.RaidPage), loadSpawns);
export const TypeChartPage = lazyPage('type-chart', () => import('./TypeChartPage').then((m) => m.TypeChartPage), loadSpawns);
export const ToolsPage = lazyPage('tools', () => import('./ToolsPage').then((m) => m.ToolsPage), loadNothing);
export const CardsPage = lazyPage('cards', () => import('./CardsPage').then((m) => m.CardsPage), loadNothing);
export const BasicsPage = lazyPage('basics', () => import('./BasicsPage').then((m) => m.BasicsPage), loadNothing);
export const DropsPage = lazyPage('drops', () => import('./DropsPage').then((m) => m.DropsPage), loadSpawns);
export const FoodPage = lazyPage('food', () => import('./FoodPage').then((m) => m.FoodPage), loadSpawns);
export const ItemsPage = lazyPage('items', () => import('./ItemsPage').then((m) => m.ItemsPage), loadSpawns);
export const BiomesPage = lazyPage('biomes', () => import('./BiomesPage').then((m) => m.BiomesPage), loadSpawns);
export const PlacesPage = lazyPage('places', () => import('./PlacesPage').then((m) => m.PlacesPage), loadSpawns);
export const BerriesPage = lazyPage('berries', () => import('./BerriesPage').then((m) => m.BerriesPage), loadNothing);
export const MoneyPage = lazyPage('money', () => import('./MoneyPage').then((m) => m.MoneyPage), withTrainers('money', loadNothing));
export const HelpPage = lazyPage('help', () => import('./HelpPage').then((m) => m.HelpPage), loadNothing);
export const AboutPage = lazyPage('about', () => import('./AboutPage').then((m) => m.AboutPage), loadNothing);
