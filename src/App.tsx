import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  BreedingSelection,
  CatchSelection,
  EvolutionSelection,
  FishingSelection,
  Language,
  MoneySelection,
  PageTab,
  PokemonType,
  RaidSelection,
  Region,
  SearchEntry,
  TrainingSelection,
} from "./types";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import type { FoodSelection } from "./pages/FoodPage";
import type { DropsSelection } from "./pages/DropsPage";
import { PageBoundary } from "./components/PageBoundary";
import {
  SpawnLookupPage,
  DexPage,
  HuntPage,
  SpecialFormsPage,
  PowersPage,
  ToolsPage,
  CardsPage,
  BasicsPage,
  LegendaryPage,
  ShinyPage,
  BreedingPage,
  EvolutionPage,
  CatchingPage,
  FishingPage,
  JourneyPage,
  StartPage,
  BuildsPage,
  PlansPage,
  CountersPage,
  TrainingPage,
  UpgradePage,
  TrainerScoutingPage,
  RaidPage,
  TypeChartPage,
  DropsPage,
  FoodPage,
  ItemsPage,
  BerriesPage,
  MoneyPage,
  MovesPage,
  AbilitiesPage,
  HeldItemsPage,
  RidePage,
  FossilsPage,
  AlphasPage,
  BiomesPage,
  PlacesPage,
  AboutPage,
  HelpPage,
} from "./pages/lazyPages";
import { FiltersContext, readFilters, writeFilters, type PageFilters } from "./utils/pageFilters";
import { chooseFreely, listenToHistory, OriginContext, syncAddress, useOrigin } from "./utils/pageHistory";
import { addRecentPage } from "./utils/recentPages";
import { finishWelcome, isWelcomePending, tickStarter, type WelcomeAnswer } from "./utils/welcome";
import type { StartPart, StartStep } from "./utils/start";
import { REGION_TRAINERS } from "./utils/resume";
import { ResumeCard } from "./components/welcome/ResumeCard";
import { WelcomeCard } from "./components/welcome/WelcomeCard";
import { getPageLabels, TABS } from "./utils/pages";
import { describePage } from "./utils/seo";
import { getAddress, readAddress } from "./utils/address";
import { BackToOrigin } from "./components/BackToOrigin";
import { LoadError } from "./components/LoadError";
import { ScrollTopButton } from "./components/ScrollTopButton";
import { readMoney, writeMoney } from "./utils/money";
import { toUpgradeFilters, type UpgradeSource } from "./utils/upgrade";
import { getFaq } from "./utils/faq";
import type { BasicsTopic } from "./utils/basics";
import type { PowerId } from "./utils/powers";
import { findAlphaKey } from "./utils/alphaKeys";
import { OpenAbilityContext, OpenAlphasContext, OpenEntryContext, OpenBasketContext, OpenBerryContext, OpenBiomeContext, OpenBiomeGroupContext, OpenCatchingContext, OpenCountersContext, OpenHeldContext, OpenPowerContext, OpenBasicsContext, OpenItemContext, OpenMoveContext, OpenPlaceContext, OpenRaidContext, OpenFormContext, HuntContext, type CounterFoe } from "./utils/openItem";
import {
  leaveLink,
  pickJourney,
  readJourney,
  saveJourney,
  syncJourney,
  type JourneySelection,
  withProgress,
} from "./utils/journey";
import { saveLanguage } from "./utils/language";
import { loadTexts, type Texts } from "./utils/texts";
import { listenToOtherTabs } from "./utils/otherTabs";
import { readCatching, writeCatching } from "./utils/catching";
import { readFishing, writeFishing } from "./utils/fishing";
import { readBreeding, writeBreeding } from "./utils/breeding";
import { readEvolution, writeEvolution } from "./utils/evolutionWays";
import { readTraining, writeTraining } from "./utils/training";
import { readRaid, writeRaid } from "./utils/raid";
import { addWishes, HUNT_SIZE, ownHunt, readHunt, saveHunt, syncHunt, toggleWish, wishKey, writeHunt, type HuntSelection, type HuntWish } from "./utils/hunt";
import {
  editMember,
  joinsTeam,
  loadTeam,
  placeMember,
  readSelection,
  saveTeam,
  syncTeam,
  writeSelection,
  TEAM_SIZE,
  type BuildsSelection,
} from "./utils/team";

const loadSearch = () => import("./components/search/SearchDialog");
const SearchDialog = lazy(() => loadSearch().then((m) => ({ default: m.SearchDialog })));

const readTab = (params: URLSearchParams): PageTab =>
  TABS.find((tab) => tab === params.get("tab")) ?? "spawns";

/** Pokémon that is open on a page. */
const readDex = (params: URLSearchParams, tab: PageTab): number | null =>
  readTab(params) === tab ? Number(params.get("pokemon")) || null : null;

const readAlpha = (params: URLSearchParams): string | null => (readTab(params) === "alphas" ? params.get("pokemon") : null);

/** The form a details window is open on, for the two pages that can be told one. */
const readDetailForm = (params: URLSearchParams): string | undefined =>
  (readDex(params, "spawns") || readDex(params, "forms")) ? params.get("form") ?? undefined : undefined;

const readDrops = (params: URLSearchParams): DropsSelection => ({
  view: params.get("view") === "jobs" ? "jobs" : "items",
  item: (params.get("tab") === "drops" && params.get("item")) || undefined,
});

const readItem = (params: URLSearchParams): string | null =>
  params.get("tab") === "items" ? params.get("item") : null;

const readHeld = (params: URLSearchParams): string | null =>
  params.get("tab") === "held" ? params.get("item") : null;

const readBerry = (params: URLSearchParams): string | null =>
  params.get("tab") === "berries" ? params.get("item") : null;

const readFood = (params: URLSearchParams): FoodSelection =>
  params.get("tab") !== "food"
    ? {}
    : {
        dexId: Number(params.get("pokemon")) || undefined,
        form: params.get("form") ?? undefined,
        spot: params.get("place") ?? undefined,
        fishing: params.has("fishing"),
      };

const App: React.FC<{ firstTexts: Texts }> = ({ firstTexts }) => {
  const [initial] = useState(() => readAddress());
  const [activeTab, setActiveTab] = useState<PageTab>(() => readTab(initial));

  const [filters, setFilters] = useState<PageFilters>(() => {
    const tab = readTab(initial);
    return { [tab]: readFilters(tab, initial) };
  });
  const filtersContext = useMemo(
    () => ({
      filters,
      setFilter: (tab: PageTab, name: string, value: string) =>
        setFilters((all) => ({ ...all, [tab]: { ...all[tab], [name]: value } })),
    }),
    [filters],
  );

  // The questions for those who have not answered them. A shared link shows what it was shared for.
  const [welcome, setWelcome] = useState(
    () => isWelcomePending() && readTab(initial) === "spawns" && !readDex(initial, "spawns") && !Object.keys(readFilters("spawns", initial)).length,
  );
  // Decided when the page is opened, so that typing in its search box does not move it.
  // Someone who came for one Pokémon gets that first.
  const showResume = useMemo(
    () => activeTab === "spawns" && !isWelcomePending() && !Object.values(filters.spawns ?? {}).some(Boolean),
    [activeTab, welcome],
  );
  const [startPart, setStartPart] = useState<StartPart | null>(null);
  const handleStartArrive = useCallback(() => setStartPart(null), []);

  const [{ lang, t }, setTexts] = useState(firstTexts);
  /** The language that was pressed last, and whether its texts could not be loaded. */
  const wantedLang = useRef(lang);
  const [failedLang, setFailedLang] = useState<Language | null>(null);
  const changeLang = (next: Language) => {
    wantedLang.current = next;
    setFailedLang(null);
    loadTexts(next).then(
      (texts) => wantedLang.current === next && setTexts(texts),
      () => wantedLang.current === next && setFailedLang(next),
    );
  };

  const [formsDexId, setFormsDexId] = useState(() => readDex(initial, "forms"));
  const [detailForm, setDetailForm] = useState(() => readDetailForm(initial));
  const [legendaryId, setLegendaryId] = useState(() => readDex(initial, "legendary"));

  const [journey, setJourney] = useState<JourneySelection>(() =>
    readJourney(initial),
  );
  useEffect(() => saveJourney(journey), [journey]);
  const changeJourney = (change: JourneySelection | ((current: JourneySelection) => JourneySelection)) =>
    setJourney((current) => pickJourney(current, typeof change === "function" ? change(current) : change));
  useEffect(() => {
    if (activeTab !== "journey") setJourney((current) => (current.own ? leaveLink(current) : current));
  }, [activeTab]);

  const [raid, setRaid] = useState<RaidSelection>(() =>
    readRaid(initial),
  );

  const [shinyId, setShinyId] = useState(() => readDex(initial, "shiny"));

  const [breeding, setBreeding] = useState<BreedingSelection>(() =>
    readBreeding(initial),
  );

  const [evolution, setEvolution] = useState<EvolutionSelection>(() =>
    readEvolution(initial),
  );

  const [catching, setCatching] = useState<CatchSelection>(() =>
    readCatching(initial),
  );

  const [fishing, setFishing] = useState<FishingSelection>(() =>
    readFishing(initial),
  );

  // Pokémon whose details are open on the spawn page
  const [spawnDetailId, setSpawnDetailId] = useState(() => readDex(initial, "spawns"));
  // The same on the Pokédex page
  const [dexDetailId, setDexDetailId] = useState(() => readDex(initial, "dex"));

  const [builds, setBuilds] = useState<BuildsSelection>(() =>
    readSelection(initial),
  );
  useEffect(() => {
    if (!builds.shared) saveTeam(builds.team);
  }, [builds.team, builds.shared]);

  const [hunt, setHunt] = useState<HuntSelection>(() => readHunt(initial));
  useEffect(() => {
    if (!hunt.shared) saveHunt(hunt);
  }, [hunt]);

  useEffect(
    () =>
      listenToOtherTabs(() => {
        setJourney(syncJourney);
        setBuilds(syncTeam);
        setHunt(syncHunt);
      }),
    [],
  );

  // The set on the Builds page that led to the Upgrade page.
  const [upgradeSource, setUpgradeSource] = useState<UpgradeSource | null>(null);
  const [upgradeArriving, setUpgradeArriving] = useState(false);
  const handleUpgradeArrive = useCallback(() => setUpgradeArriving(false), []);

  const [drops, setDrops] = useState(() => readDrops(initial));

  // Item whose ways are open on the item page
  const [itemId, setItemId] = useState(() => readItem(initial));

  // Place whose window is open on the places page
  const [biomeId, setBiomeId] = useState(() => initial.get("biome"));
  const [placeId, setPlaceId] = useState(() => initial.get("site"));

  // Berry whose window is open on the berries page
  const [berryId, setBerryId] = useState(() => readBerry(initial));

  // Pokémon whose window is open on the ride page
  const [rideId, setRideId] = useState(() => readDex(initial, "ride"));

  // Pokémon whose window is open on the fossils page
  const [fossilId, setFossilId] = useState(() => readDex(initial, "fossils"));
  /** "26" or "26-Alola". */
  const [alphaKey, setAlphaKey] = useState(() => readAlpha(initial));

  // Starter whose window is open on the first day page
  const [starterId, setStarterId] = useState(() => readDex(initial, "start"));

  // Move whose window is open on the moves page
  const [moveId, setMoveId] = useState(() => initial.get("move"));

  // Item whose window is open on the held items page, without its mod
  const [heldId, setHeldId] = useState(() => readHeld(initial));
  // Ability whose window is open on the abilities page
  const [abilityId, setAbilityId] = useState(() => initial.get("ability"));

  const [money, setMoney] = useState<MoneySelection>(() =>
    readMoney(initial),
  );

  const [training, setTraining] = useState<TrainingSelection>(() =>
    readTraining(initial),
  );

  const [food, setFood] = useState(() => readFood(initial));

  const [trainerId, setTrainerId] = useState(() => initial.get("trainer") || "");
  /** The one the page shows by itself. Not kept as a choice, so that the page moves on with the journey. */
  const [shownTrainerId, setShownTrainerId] = useState("");

  useEffect(() => {
    saveLanguage(lang);
    document.documentElement.lang = lang;
  }, [lang]);

  // Back and Forward show what the address describes. The team and the hunt list are not taken back: they are saved as they are now.
  useEffect(
    () =>
      listenToHistory((params) => {
        const tab = readTab(params);
        setActiveTab(tab);
        setDetailForm(readDetailForm(params));
        setFilters((all) => ({ ...all, [tab]: readFilters(tab, params) }));
        if (tab === "spawns") setSpawnDetailId(readDex(params, tab));
        if (tab === "dex") setDexDetailId(readDex(params, tab));
        if (tab === "forms") setFormsDexId(readDex(params, tab));
        if (tab === "legendary") setLegendaryId(readDex(params, tab));
        if (tab === "shiny") setShinyId(readDex(params, tab));
        if (tab === "breeding") setBreeding(readBreeding(params));
        if (tab === "evolution") setEvolution(readEvolution(params));
        if (tab === "catching") setCatching(readCatching(params));
        if (tab === "fishing") setFishing(readFishing(params));
        if (tab === "ride") setRideId(readDex(params, tab));
        if (tab === "fossils") setFossilId(readDex(params, tab));
        if (tab === "alphas") setAlphaKey(readAlpha(params));
        if (tab === "start") setStarterId(readDex(params, tab));
        if (tab === "journey") setJourney(readJourney(params));
        if (tab === "raid") setRaid(readRaid(params));
        if (tab === "drops") setDrops(readDrops(params));
        if (tab === "items") setItemId(readItem(params));
        if (tab === "places") setPlaceId(params.get("site"));
        if (tab === "biomes") setBiomeId(params.get("biome"));
        if (tab === "berries") setBerryId(readBerry(params));
        if (tab === "moves") setMoveId(params.get("move"));
        if (tab === "held") setHeldId(readHeld(params));
        if (tab === "abilities") setAbilityId(params.get("ability"));
        if (tab === "training") setTraining(readTraining(params));
        if (tab === "money") setMoney(readMoney(params));
        if (tab === "food") setFood(readFood(params));
        if (tab === "trainers") setTrainerId(params.get("trainer") || "");
      }),
    [],
  );

  useEffect(() => addRecentPage(activeTab), [activeTab]);

  // The address holds the page and its filters, so it can be shared.
  useEffect(() => {
    const params = new URLSearchParams();
    writeFilters(activeTab, params, filters);
    if (activeTab === "spawns" && spawnDetailId) {
      params.set("pokemon", String(spawnDetailId));
      if (detailForm) params.set("form", detailForm);
    }
    if (activeTab === "dex" && dexDetailId) {
      params.set("pokemon", String(dexDetailId));
    }
    if (activeTab === "forms" && formsDexId) {
      params.set("pokemon", String(formsDexId));
      if (detailForm) params.set("form", detailForm);
    }
    if (activeTab === "legendary" && legendaryId) {
      params.set("pokemon", String(legendaryId));
    }
    if (activeTab === "shiny" && shinyId) {
      params.set("pokemon", String(shinyId));
    }
    if (activeTab === "breeding") {
      writeBreeding(params, breeding);
    }
    if (activeTab === "evolution") {
      writeEvolution(params, evolution);
    }
    if (activeTab === "catching") {
      writeCatching(params, catching);
    }
    if (activeTab === "fishing") {
      writeFishing(params, fishing);
    }
    if (activeTab === "start" && starterId) {
      params.set("pokemon", String(starterId));
    }
    if (activeTab === "ride" && rideId) {
      params.set("pokemon", String(rideId));
    }
    if (activeTab === "alphas" && alphaKey) {
      params.set("pokemon", alphaKey);
    }
    if (activeTab === "fossils" && fossilId) {
      params.set("pokemon", String(fossilId));
    }
    if (activeTab === "journey") {
      params.set("region", journey.region);
      if (journey.mode !== "default") params.set("mode", journey.mode);
    }
    if (activeTab === "raid") {
      writeRaid(params, raid);
    }
    if (activeTab === "builds") {
      writeSelection(params, builds);
    }
    if (activeTab === "hunt") {
      writeHunt(params, hunt);
    }
    if (activeTab === "drops") {
      if (drops.view === "jobs") params.set("view", "jobs");
      if (drops.item) params.set("item", drops.item);
    }
    if (activeTab === "items" && itemId) {
      params.set("item", itemId);
    }
    if (activeTab === "biomes" && biomeId) {
      params.set("biome", biomeId);
    }
    if (activeTab === "places" && placeId) {
      params.set("site", placeId);
    }
    if (activeTab === "berries" && berryId) {
      params.set("item", berryId);
    }
    if (activeTab === "moves" && moveId) {
      params.set("move", moveId);
    }
    if (activeTab === "abilities" && abilityId) {
      params.set("ability", abilityId);
    }
    if (activeTab === "held" && heldId) {
      params.set("item", heldId);
    }
    if (activeTab === "training") {
      writeTraining(params, training);
    }
    if (activeTab === "money") {
      writeMoney(params, money);
    }
    if (activeTab === "food" && food.dexId) {
      params.set("pokemon", String(food.dexId));
      if (food.form) params.set("form", food.form);
      if (food.spot) params.set("place", food.spot);
      if (food.fishing) params.set("fishing", "1");
    }
    if (activeTab === "trainers" && (trainerId || shownTrainerId)) {
      params.set("trainer", trainerId || shownTrainerId);
    }
    syncAddress(getAddress(activeTab, lang, params));
  }, [activeTab, lang, filters, spawnDetailId, dexDetailId, formsDexId, detailForm, legendaryId, shinyId, breeding, evolution, catching, fishing, rideId, fossilId, alphaKey, starterId, journey, raid, builds, hunt, drops, food, itemId, placeId, biomeId, berryId, moveId, abilityId, heldId, money, training, trainerId, shownTrainerId]);

  const handleJumpToSpawnType = (type: PokemonType) => {
    setFilters((all) => ({ ...all, spawns: { type } }));
    setDetailForm(undefined);
    setSpawnDetailId(null);
    setActiveTab("spawns");
    window.scrollTo({ top: 0 });
  };

  const handleJumpToPokemon = (name: string) => {
    setFilters((all) => ({ ...all, spawns: { q: name } }));
    setDetailForm(undefined);
    setSpawnDetailId(null);
    setActiveTab("spawns");
    window.scrollTo({ top: 0 });
  };

  // Changes keep the rest of the selection, so a chosen opponent stays when a Pokémon is added.
  const openBuilds = (change: (current: BuildsSelection) => BuildsSelection) => {
    setBuilds(change);
    setActiveTab("builds");
    window.scrollTo({ top: 0 });
  };
  // Closes the details, which would be open again on the way back.
  const closeDetails = () => {
    setDetailForm(undefined);
    setSpawnDetailId(null);
    setDexDetailId(null);
    setFormsDexId(null);
    setLegendaryId(null);
    setRideId(null);
    setFossilId(null);
    setAlphaKey(null);
    setRaid((current) => ({ ...current, dexId: undefined }));
  };
  const handleBuildPokemon = (dexId: number, form?: string) => {
    closeDetails();
    openBuilds((current) => placeMember(current, { dexId, form }));
  };

  const handleOpenLegendary = (dexId: number) => {
    closeDetails();
    setLegendaryId(dexId);
    setActiveTab("legendary");
    window.scrollTo({ top: 0 });
  };

  const handleOpenRaid = (selection: RaidSelection) => {
    closeDetails();
    setRaid(selection);
    setActiveTab("raid");
    window.scrollTo({ top: 0 });
  };

  const handleFindShiny = (dexId: number) => {
    closeDetails();
    setFilters((all) => ({ ...all, shiny: { ...all.shiny, way: "" } }));
    setShinyId(dexId);
    setActiveTab("shiny");
    window.scrollTo({ top: 0 });
  };

  const handleOpenBreeding = (selection: BreedingSelection) => {
    setBreeding(selection);
    setActiveTab("breeding");
    window.scrollTo({ top: 0 });
  };

  const handleOpenEvolution = (dexId: number) => {
    setEvolution({ view: "pokemon", dexId });
    setActiveTab("evolution");
    window.scrollTo({ top: 0 });
  };

  const handleOpenCatching = (dexId: number, form?: string) => {
    closeDetails();
    setCatching((current) => ({ dexId, form, own: current.own }));
    setActiveTab("catching");
    window.scrollTo({ top: 0 });
  };

  const handleOpenFishing = (dexId: number) => {
    closeDetails();
    setFishing((current) => ({ view: "pokemon", dexId, lure: current.lure, luck: current.luck }));
    setActiveTab("fishing");
    window.scrollTo({ top: 0 });
  };

  const handleOpenItem = (id: string) => {
    setItemId(id);
    setActiveTab("items");
    window.scrollTo({ top: 0 });
  };

  const handleOpenBiome = (id: string, forDex?: number | null) => {
    closeDetails();
    setFilters((all) => ({ ...all, biomes: { ...all.biomes, for: String(forDex ?? "") } }));
    setBiomeId(id);
    setActiveTab("biomes");
    window.scrollTo({ top: 0 });
  };

  const handleOpenBiomeGroup = (query: string, forDex?: number | null) => {
    closeDetails();
    setBiomeId(null);
    setFilters((all) => ({ ...all, biomes: { q: query, for: String(forDex ?? "") } }));
    setActiveTab("biomes");
    window.scrollTo({ top: 0 });
  };

  const handleOpenPlace = (id: string, forItem = "") => {
    closeDetails();
    setFilters((all) => ({ ...all, places: { ...all.places, for: forItem } }));
    setPlaceId(id);
    setActiveTab("places");
    window.scrollTo({ top: 0 });
  };

  const handleOpenJourney = (region: Region) => {
    closeDetails();
    changeJourney((current) => ({ ...current, region }));
    setActiveTab("journey");
    window.scrollTo({ top: 0 });
  };

  const handleOpenBerry = (id: string) => {
    setBerryId(id);
    setActiveTab("berries");
    window.scrollTo({ top: 0 });
  };

  const handleOpenMove = (id: string) => {
    closeDetails();
    setMoveId(id);
    setActiveTab("moves");
    window.scrollTo({ top: 0 });
  };

  const handleOpenAbility = (id: string) => {
    closeDetails();
    setAbilityId(id);
    setActiveTab("abilities");
    window.scrollTo({ top: 0 });
  };

  const handleOpenHeld = (id: string) => {
    closeDetails();
    setHeldId(id.split(":").pop()!);
    setActiveTab("held");
    window.scrollTo({ top: 0 });
  };

  const handleOpenRide = (dexId: number) => {
    closeDetails();
    setRideId(dexId);
    setActiveTab("ride");
    window.scrollTo({ top: 0 });
  };

  const handleOpenAlphas = ({ key, view }: { key?: string; view?: "fight" } = {}) => {
    closeDetails();
    setAlphaKey(key ?? null);
    setFilters((all) => ({ ...all, alphas: (view ? { view } : {}) as Record<string, string> }));
    setActiveTab("alphas");
    window.scrollTo({ top: 0 });
  };

  const handleOpenFossil = (dexId: number) => {
    closeDetails();
    setFossilId(dexId);
    setFilters((all) => ({ ...all, fossils: {} }));
    setActiveTab("fossils");
    window.scrollTo({ top: 0 });
  };

  const handleOpenForms = (dexId: number) => {
    closeDetails();
    setFormsDexId(dexId);
    setActiveTab("forms");
    window.scrollTo({ top: 0 });
  };

  const handleFindFood = (dexId: number, form?: string, spot?: string, fishing?: boolean) => {
    closeDetails();
    setFood({ dexId, form, spot, fishing });
    setActiveTab("food");
    window.scrollTo({ top: 0 });
  };

  const handleBuildForTrainer = (id: string) =>
    openBuilds((current) => ({
      ...current,
      trainerId: id,
      foeForms: undefined,
      level: undefined,
      slot: null,
      guest: undefined,
    }));

  const handleOpenCounters = (foe: CounterFoe) => {
    closeDetails();
    const choice: Record<string, string> =
      "dexId" in foe ? { pokemon: String(foe.dexId), form: foe.form ?? "", alpha: foe.alpha ? "1" : "" } : { trainer: foe.trainerId, slot: String(foe.slot ?? ""), form: String(foe.form ?? "") };
    setFilters((all) => ({ ...all, counters: choice }));
    setActiveTab("counters");
    window.scrollTo({ top: 0 });
  };
  /** With the trainer it is meant for, so that the set is made for that fight. */
  const handleBuildCounter = (dexId: number, form?: string, foe?: { trainerId: string; slot: number; form: number }) =>
    openBuilds((current) => {
      const next = placeMember(current, { dexId, form });
      if (!foe) return next;
      // Coming back to the same trainer keeps the level and the other forms picked there.
      const same = foe.trainerId === current.trainerId;
      const foeForms = Array.from({ length: TEAM_SIZE }, (_, i) => (i === foe.slot ? foe.form : same ? current.foeForms?.[i] : undefined));
      return { ...next, trainerId: foe.trainerId, foeForms, level: same ? current.level : undefined };
    });

  const handleOpenPage = (tab: PageTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0 });
  };

  const handleOpenBasket = () => {
    setMoney({ calc: "buy" });
    handleOpenPage("money");
  };

  const handleOpenPower = (power: PowerId) => {
    closeDetails();
    setFilters((all) => ({ ...all, powers: { power: power === "mega" ? "" : power } }));
    handleOpenPage("powers");
  };

  const handleOpenBasics = (topic: BasicsTopic) => {
    closeDetails();
    setFilters((all) => ({ ...all, basics: { topic: topic === "status" ? "" : topic } }));
    handleOpenPage("basics");
  };

  const handleOpenHunt = (wishes: HuntWish[] = []) => {
    closeDetails();
    setHunt((current) => addWishes(ownHunt(current), wishes));
    handleOpenPage("hunt");
  };
  const { list: huntList } = useMemo(() => ownHunt(hunt), [hunt]);
  const huntContext = {
    count: huntList.length,
    full: huntList.length >= HUNT_SIZE,
    has: (wish: HuntWish) => huntList.some((w) => wishKey(w) === wishKey(wish)),
    toggle: (wish: HuntWish) => setHunt((current) => toggleWish(ownHunt(current), wish)),
    open: handleOpenHunt,
  };

  /** From the menu, not from a link on a page. */
  const handleChoosePage = (tab: PageTab) => {
    chooseFreely();
    setUpgradeSource(null);
    handleOpenPage(tab);
  };

  const [searching, setSearching] = useState(false);

  const handleOpenStart = (part: StartPart) => {
    setStarterId(null);
    setStartPart(part);
    handleOpenPage("start");
  };
  const handleOpenStep = (step: StartStep) => {
    if (step === "pick") handleOpenStart("pick");
    else if (step === "carry") handleOpenPage("trainers");
    else if (step === "balls") handleOpenItem("cobblemon:poke_ball");
    else if (step === "catch") handleOpenStart("early");
    else if (step === "village") handleOpenPlace("village");
    else handleOpenPage("training");
  };
  const closeWelcome = () => {
    finishWelcome();
    setWelcome(false);
  };
  const handleOpenReading = () => {
    setFilters((all) => ({ ...all, help: { view: "guide" } }));
    handleOpenPage("help");
  };
  const handleWelcomeAnswer = (answer: WelcomeAnswer) => {
    chooseFreely();
    closeWelcome();
    if (answer === "choose" || answer === "chosen") {
      if (answer === "chosen") tickStarter();
      return handleOpenStart(answer === "chosen" ? "steps" : "pick");
    }
    if (answer === "guide") return handleOpenReading();
    handleOpenPage(answer);
  };
  const handleOpenGuide = () => {
    closeDetails();
    setWelcome(true);
    handleOpenPage("spawns");
  };
  const handleOpenForm = ({ dexId, name }: { dexId: number; name: string }, label: string, tab: PageTab = "forms") => {
    closeDetails();
    // The page behind the window shows the same Pokémon.
    setFilters((all) => ({ ...all, [tab]: { q: name } }));
    if (tab === "forms") setFormsDexId(dexId);
    else setSpawnDetailId(dexId);
    setDetailForm(label);
    handleOpenPage(tab);
  };
  const handleSearchOpen = (entry: SearchEntry, tab: PageTab) => {
    if (entry.kind === "page") return handleOpenPage(tab);
    if (entry.kind === "faq") {
      // Only the questions of its group, so the open one is in sight.
      setFilters((all) => ({ ...all, help: { group: getFaq(entry.id)!.group, open: entry.id } }));
      return handleOpenPage(tab);
    }
    if (entry.kind === "item" && tab === "held") return handleOpenHeld(entry.id);
    if (entry.kind === "item") return entry.berry ? handleOpenBerry(entry.id) : handleOpenItem(entry.id);
    if (entry.kind === "move") return handleOpenMove(entry.id);
    if (entry.kind === "place") return handleOpenPlace(entry.id);
    if (entry.kind === "biome") return handleOpenBiome(entry.id);
    if (entry.kind === "biomeGroup") return handleOpenBiomeGroup(entry.name);
    if (entry.kind === "ability") return handleOpenAbility(entry.id);
    if (entry.kind === "trainer") {
      setTrainerId(entry.id);
      return handleOpenPage(tab);
    }
    if (entry.kind === "fishing") {
      const { water, bait } = entry;
      setFishing((current) => ({
        view: bait ? "bait" : undefined,
        water: water === "river" ? undefined : water,
        bait: bait === "rarity" ? undefined : bait,
        lure: current.lure,
        luck: current.luck,
      }));
      return handleOpenPage(tab);
    }
    const { dexId, name, form } = entry;
    if (form) return handleOpenForm({ dexId, name: form.species }, form.label, tab);
    if (tab === "legendary") return handleOpenLegendary(dexId);
    if (tab === "catching") return handleOpenCatching(dexId);
    if (tab === "fishing") return handleOpenFishing(dexId);
    if (tab === "ride") return handleOpenRide(dexId);
    if (tab === "fossils") return handleOpenFossil(dexId);
    if (tab === "alphas") return handleOpenAlphas({ key: findAlphaKey(dexId) });
    if (tab === "builds") return handleBuildPokemon(dexId);
    if (tab === "counters") return handleOpenCounters({ dexId });
    if (tab === "evolution") return handleOpenEvolution(dexId);
    if (tab === "shiny") return handleFindShiny(dexId);
    if (tab === "raid") return handleOpenRaid({ dexId });
    closeDetails();
    if (tab === "drops") {
      setFilters((all) => ({ ...all, drops: { q: name } }));
      setDrops({ view: "items" });
      return handleOpenPage(tab);
    }
    // The card tells the biomes; the details window would hide it.
    handleJumpToPokemon(name);
  };

  const handleSearchChoice = (entry: SearchEntry, tab: PageTab) => {
    chooseFreely();
    setUpgradeSource(null);
    handleSearchOpen(entry, tab);
  };

  const originTab = useOrigin();
  const origin = useMemo(() => {
    const page = originTab && getPageLabels(t)[originTab];
    return page ? { page, label: t.backToPage(page) } : null;
  }, [originTab, t]);
  useEffect(() => {
    describePage(activeTab, lang, t);
  }, [lang, t, activeTab]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={handleChoosePage}
        lang={lang}
        onLangChange={changeLang}
        onSearch={() => setSearching(true)}
        onSearchSoon={() => void loadSearch().catch(() => undefined)}
        t={t}
      />

      <FiltersContext.Provider value={filtersContext}>
      <OpenItemContext.Provider value={handleOpenItem}>
      <OpenBasketContext.Provider value={handleOpenBasket}>
      <OpenBerryContext.Provider value={handleOpenBerry}>
      <OpenCatchingContext.Provider value={handleOpenCatching}>
      <OpenCountersContext.Provider value={handleOpenCounters}>
      <OpenMoveContext.Provider value={handleOpenMove}>
      <OpenAbilityContext.Provider value={handleOpenAbility}>
      <OpenHeldContext.Provider value={handleOpenHeld}>
      <OpenPowerContext.Provider value={handleOpenPower}>
      <OpenBasicsContext.Provider value={handleOpenBasics}>
      <OpenPlaceContext.Provider value={handleOpenPlace}>
      <OpenBiomeContext.Provider value={handleOpenBiome}>
      <OpenBiomeGroupContext.Provider value={handleOpenBiomeGroup}>
      <OpenEntryContext.Provider value={handleSearchOpen}>
      <OpenFormContext.Provider value={handleOpenForm}>
      <OpenRaidContext.Provider value={handleOpenRaid}>
      <OpenAlphasContext.Provider value={handleOpenAlphas}>
      <HuntContext.Provider value={huntContext}>
      <OriginContext.Provider value={origin}>
      <main className="flex-1 pb-12">
        <BackToOrigin tab={activeTab} />
        {welcome && activeTab === "spawns" && (
          <WelcomeCard
            onAnswer={handleWelcomeAnswer}
            onProgress={
              Object.values(journey.beaten).some(Boolean)
                ? undefined
                : (region, count) => {
                    changeJourney((current) => withProgress(current, region, count, REGION_TRAINERS));
                    handleWelcomeAnswer("journey");
                  }
            }
            onSkip={closeWelcome}
            t={t}
          />
        )}
        {showResume && !welcome && (
          <ResumeCard
            journey={journey}
            onJourney={changeJourney}
            onOpenJourney={(region) => {
              changeJourney((current) => ({ ...current, region }));
              handleOpenPage("journey");
            }}
            onOpenBuilds={handleBuildForTrainer}
            onOpenStep={handleOpenStep}
            onOpenSteps={() => handleOpenStart("steps")}
            t={t}
          />
        )}
        <PageBoundary key={activeTab} t={t}>
        {activeTab === "spawns" ? (
          <SpawnLookupPage
            onOpenBuilds={handleBuildPokemon}
            onOpenFood={handleFindFood}
            onOpenShiny={handleFindShiny}
            onOpenLegendary={handleOpenLegendary}
            onOpenEvolution={handleOpenEvolution}
            detailDexId={spawnDetailId}
            detailForm={detailForm}
            onDetailChange={(dexId) => {
              setDetailForm(undefined);
              setSpawnDetailId(dexId);
            }}
            lang={lang}
            t={t}
          />
        ) : activeTab === "dex" ? (
          <DexPage
            detailDexId={dexDetailId}
            onDetailChange={setDexDetailId}
            onOpenBuilds={handleBuildPokemon}
            onOpenFood={handleFindFood}
            onOpenShiny={handleFindShiny}
            onOpenLegendary={handleOpenLegendary}
            onOpenEvolution={handleOpenEvolution}
            lang={lang}
            t={t}
          />
        ) : activeTab === "hunt" ? (
          <HuntPage
            selection={hunt}
            onChange={setHunt}
            team={builds.team}
            onOpenLegendary={handleOpenLegendary}
            onOpenFossil={handleOpenFossil}
            onOpenSpawn={handleJumpToPokemon}
            onOpenFood={(prey, spot) => handleFindFood(prey.dexId, prey.target.key, spot.key, spot.fishing)}
            onOpenEvolution={handleOpenEvolution}
            lang={lang}
            t={t}
          />
        ) : activeTab === "forms" ? (
          <SpecialFormsPage
            selectedDexId={formsDexId}
            selectedForm={detailForm}
            onSelect={(dexId) => {
              setDetailForm(undefined);
              setFormsDexId(dexId);
            }}
            onJumpToSpawnType={handleJumpToSpawnType}
            onJumpToPokemon={handleJumpToPokemon}
            onOpenBuilds={handleBuildPokemon}
            onOpenFood={handleFindFood}
            onOpenShiny={handleFindShiny}
            onOpenLegendary={handleOpenLegendary}
            lang={lang}
            t={t}
          />
        ) : activeTab === "basics" ? (
          <BasicsPage lang={lang} t={t} />
        ) : activeTab === "tools" ? (
          <ToolsPage lang={lang} t={t} />
        ) : activeTab === "cards" ? (
          <CardsPage lang={lang} t={t} />
        ) : activeTab === "powers" ? (
          <PowersPage
            team={builds.shared ? loadTeam() : builds.team}
            onEditTeam={() =>
              openBuilds((current) => ({ ...current, team: current.shared ? loadTeam() : current.team, shared: false, slot: null, guest: undefined }))
            }
            onOpenForms={(kind) => {
              setFormsDexId(null);
              setFilters((all) => ({ ...all, forms: { kind } }));
              handleOpenPage("forms");
            }}
            onOpenTera={() => {
              setUpgradeSource(null);
              setFilters((all) => ({ ...all, upgrade: { goal: "tera" } }));
              handleOpenPage("upgrade");
            }}
            lang={lang}
            t={t}
          />
        ) : activeTab === "legendary" ? (
          <LegendaryPage
            selectedDexId={legendaryId}
            onSelect={setLegendaryId}
            onJumpToSpawnType={handleJumpToSpawnType}
            onOpenBuilds={handleBuildPokemon}
            onOpenFood={handleFindFood}
            onOpenShiny={handleFindShiny}
            onOpenRaid={(dexId) => handleOpenRaid({ dexId })}
            lang={lang}
            t={t}
          />
        ) : activeTab === "builds" ? (
          <BuildsPage
            selection={builds}
            onChange={setBuilds}
            journey={journey}
            onJourney={changeJourney}
            onOpenHunt={handleOpenHunt}
            onOpenPlans={() => handleOpenPage("plans")}
            onOpenBreeding={handleOpenBreeding}
            onOpenTraining={(plan, dexId) => {
              setTraining({ plan, dexId });
              handleOpenPage("training");
            }}
            onOpenUpgrade={(choice, source) => {
              setUpgradeSource(source);
              setUpgradeArriving(true);
              setFilters((all) => ({ ...all, upgrade: toUpgradeFilters(choice, source) }));
              handleOpenPage("upgrade");
            }}
            lang={lang}
            t={t}
          />
        ) : activeTab === "training" ? (
          <TrainingPage
            selection={training}
            onChange={setTraining}
            onJumpToPokemon={handleJumpToPokemon}
            onOpenMoney={(goal) => {
              setMoney({ goal });
              handleOpenPage("money");
            }}
            lang={lang}
            t={t}
          />
        ) : activeTab === "drops" ? (
          <DropsPage
            selection={drops}
            onChange={setDrops}
            onJumpToSpawnType={handleJumpToSpawnType}
            onJumpToPokemon={handleJumpToPokemon}
            onOpenBuilds={handleBuildPokemon}
            onOpenFood={handleFindFood}
            onOpenShiny={handleFindShiny}
            onOpenLegendary={handleOpenLegendary}
            lang={lang}
            t={t}
          />
        ) : activeTab === "food" ? (
          <FoodPage
            selection={food}
            onChange={setFood}
            onOpenLegendary={handleOpenLegendary}
            lang={lang}
            t={t}
          />
        ) : activeTab === "items" ? (
          <ItemsPage
            selectedId={itemId}
            onSelect={setItemId}
            onOpenDrops={(item) => {
              setDrops({ view: "items", item });
              handleOpenPage("drops");
            }}
            onOpenEvolution={(item) => {
              setEvolution({ view: "items", item });
              handleOpenPage("evolution");
            }}
            onOpenBreeding={() => handleOpenPage("breeding")}
            onOpenMoney={(goal, item) => {
              setMoney({ goal, item });
              handleOpenPage("money");
            }}
            onOpenBasket={handleOpenBasket}
            onOpenLegendary={handleOpenLegendary}
            lang={lang}
            t={t}
          />
        ) : activeTab === "berries" ? (
          <BerriesPage
            selectedId={berryId}
            onSelect={setBerryId}
            onOpenFood={() => handleOpenPage("food")}
            lang={lang}
            t={t}
          />
        ) : activeTab === "money" ? (
          <MoneyPage
            selection={money}
            onChange={setMoney}
            onOpenPage={handleOpenPage}
            lang={lang}
            t={t}
          />
        ) : activeTab === "shiny" ? (
          <ShinyPage
            selectedDexId={shinyId}
            onSelect={setShinyId}
            onOpenLegendary={handleOpenLegendary}
            onOpenBreeding={(dexId) => handleOpenBreeding({ dexId, shiny: true })}
            onOpenFood={handleFindFood}
            lang={lang}
            t={t}
          />
        ) : activeTab === "breeding" ? (
          <BreedingPage
            selection={breeding}
            onChange={setBreeding}
            onOpenSpawn={handleJumpToPokemon}
            onOpenRaid={(dexId) => handleOpenRaid({ dexId })}
            onOpenShiny={handleFindShiny}
            onOpenLegendary={handleOpenLegendary}
            lang={lang}
            t={t}
          />
        ) : activeTab === "evolution" ? (
          <EvolutionPage
            selection={evolution}
            onChange={setEvolution}
            onOpenSpawn={handleJumpToPokemon}
            lang={lang}
            t={t}
          />
        ) : activeTab === "catching" ? (
          <CatchingPage
            selection={catching}
            onChange={setCatching}
            lang={lang}
            t={t}
          />
        ) : activeTab === "fishing" ? (
          <FishingPage
            selection={fishing}
            onChange={setFishing}
            onOpenSpawn={handleJumpToPokemon}
            lang={lang}
            t={t}
          />
        ) : activeTab === "ride" ? (
          <RidePage selectedDexId={rideId} onSelect={setRideId} onOpenSpawn={handleJumpToPokemon} lang={lang} t={t} />
        ) : activeTab === "upgrade" ? (
          <UpgradePage
            source={upgradeSource}
            arriving={upgradeArriving}
            onArrive={handleUpgradeArrive}
            team={builds.shared ? loadTeam() : builds.team}
            joinsTeam={(member) => joinsTeam(builds, member)}
            onEditSet={(member) => openBuilds((current) => editMember(current, member))}
            onEditTeam={() =>
              openBuilds((current) => ({ ...current, team: current.shared ? loadTeam() : current.team, shared: false, slot: null, guest: undefined }))
            }
            onOpenDrops={(item) => {
              setDrops({ view: "items", item });
              handleOpenPage("drops");
            }}
            onOpenTraining={(selection) => {
              setTraining(selection);
              handleOpenPage("training");
            }}
            onOpenGmax={() => {
              setFormsDexId(null);
              setFilters((all) => ({ ...all, forms: { kind: "gmax" } }));
              handleOpenPage("forms");
            }}
            lang={lang}
            t={t}
          />
        ) : activeTab === "fossils" ? (
          <FossilsPage selectedDexId={fossilId} onSelect={setFossilId} onOpenSpawn={handleJumpToPokemon} onOpenLegendary={handleOpenLegendary} lang={lang} t={t} />
        ) : activeTab === "alphas" ? (
          <AlphasPage selectedKey={alphaKey} onSelect={setAlphaKey} onOpenSpawn={handleJumpToPokemon} onOpenPage={handleOpenPage} lang={lang} t={t} />
        ) : activeTab === "moves" ? (
          <MovesPage
            selectedId={moveId}
            onSelect={setMoveId}
            onOpenSpawn={handleJumpToPokemon}
            onOpenBuilds={handleBuildPokemon}
            onOpenBreeding={handleOpenBreeding}
            lang={lang}
            t={t}
          />
        ) : activeTab === "biomes" ? (
          <BiomesPage selectedId={biomeId} onSelect={setBiomeId} onOpenSpawn={handleJumpToPokemon} lang={lang} t={t} />
        ) : activeTab === "places" ? (
          <PlacesPage
            selectedId={placeId}
            onSelect={setPlaceId}
            onOpenSpawn={handleJumpToPokemon}
            onOpenLegendary={handleOpenLegendary}
            onOpenJourney={handleOpenJourney}
            lang={lang}
            t={t}
          />
        ) : activeTab === "abilities" ? (
          <AbilitiesPage
            selectedId={abilityId}
            onSelect={setAbilityId}
            onOpenSpawn={handleJumpToPokemon}
            onOpenBuilds={handleBuildPokemon}
            onOpenBreeding={handleOpenBreeding}
            onOpenRaid={(dexId) => handleOpenRaid({ dexId })}
            onOpenForms={handleOpenForms}
            lang={lang}
            t={t}
          />
        ) : activeTab === "start" ? (
          <StartPage
            selectedDexId={starterId}
            onSelect={setStarterId}
            goTo={startPart}
            onArrive={handleStartArrive}
            onOpenStep={handleOpenStep}
            onOpenGuide={handleOpenReading}
            onOpenPage={handleOpenPage}
            onOpenSpawn={handleJumpToPokemon}
            onOpenBuilds={handleBuildPokemon}
            onOpenEvolution={handleOpenEvolution}
            t={t}
          />
        ) : activeTab === "held" ? (
          <HeldItemsPage
            selectedId={heldId}
            onSelect={setHeldId}
            onOpenDrops={(item) => {
              setDrops({ view: "items", item });
              handleOpenPage("drops");
            }}
            onOpenBerries={() => handleOpenPage("berries")}
            onOpenBuilds={handleBuildPokemon}
            lang={lang}
            t={t}
          />
        ) : activeTab === "journey" ? (
          <JourneyPage
            selection={journey}
            onChange={changeJourney}
            onOpenTrainer={(id) => {
              setTrainerId(id);
              handleOpenPage("trainers");
            }}
            onOpenBuilds={handleBuildForTrainer}
            onOpenLegendaries={(region) => {
              closeDetails();
              handleOpenPage("legendary");
              setFilters((all) => ({ ...all, legendary: { region } }));
            }}
            lang={lang}
            t={t}
          />
        ) : activeTab === "raid" ? (
          <RaidPage
            selection={raid}
            journey={journey}
            team={builds.shared ? loadTeam() : builds.team}
            onOpenJourney={() => handleOpenPage("journey")}
            onChange={setRaid}
            onJumpToSpawnType={handleJumpToSpawnType}
            onOpenBuilds={handleBuildPokemon}
            onOpenFood={handleFindFood}
            onOpenShiny={handleFindShiny}
            onOpenLegendary={handleOpenLegendary}
            lang={lang}
            t={t}
          />
        ) : activeTab === "trainers" ? (
          <TrainerScoutingPage
            team={builds.shared ? loadTeam() : builds.team}
            selectedTrainerId={trainerId}
            onSelectTrainer={setTrainerId}
            onShown={setShownTrainerId}
            journey={journey}
            onJourney={changeJourney}
            onJumpToSpawnType={handleJumpToSpawnType}
            onJumpToPokemon={handleJumpToPokemon}
            onOpenBuilds={handleBuildForTrainer}
            onOpenEvolution={handleOpenEvolution}
            lang={lang}
            t={t}
          />
        ) : activeTab === "plans" ? (
          <PlansPage
            builds={builds.shared ? { team: loadTeam(), slot: null } : builds}
            journey={journey}
            hunt={ownHunt(hunt)}
            onOpenPlan={(plan) => openBuilds(() => plan)}
            onOpenBuilds={() => openBuilds((current) => ({ ...current, slot: null, guest: undefined }))}
            onOpenJourney={handleOpenJourney}
            onOpenSteps={() => handleOpenStart("steps")}
            onOpenHunt={() => handleOpenHunt()}
            onOpenDex={() => handleOpenPage("dex")}
            onOpenBasket={handleOpenBasket}
            onOpenPokemon={({ dexId, name }) => {
              handleJumpToPokemon(name);
              setSpawnDetailId(dexId);
            }}
            onBuildPokemon={handleBuildPokemon}
            onOpenSpawns={() => handleOpenPage("spawns")}
            onOpenItems={() => handleOpenPage("items")}
            onRestore={({ team, journey, hunt }) => {
              saveTeam(team);
              setBuilds((current) => (current.shared ? current : { team, slot: null }));
              saveHunt(hunt);
              setHunt((current) => (current.shared ? current : hunt));
              setJourney(journey);
              finishWelcome(); // no questions for someone who plays already
            }}
            onMode={(mode) => changeJourney((current) => ({ ...current, mode }))}
            onLangChange={changeLang}
            onOpenPage={handleOpenPage}
            lang={lang}
            t={t}
          />
        ) : activeTab === "counters" ? (
          <CountersPage
            team={builds.shared ? loadTeam() : builds.team}
            journey={journey}
            onOpenBuilds={handleBuildCounter}
            onOpenTeam={() => handleOpenPage("builds")}
            lang={lang}
            t={t}
          />
        ) : activeTab === "help" ? (
          <HelpPage onOpenPage={handleOpenPage} t={t} />
        ) : activeTab === "about" ? (
          <AboutPage onOpenPage={handleOpenPage} lang={lang} t={t} />
        ) : (
          <TypeChartPage
            onJumpToSpawnType={handleJumpToSpawnType}
            t={t}
          />
        )}
        </PageBoundary>
      </main>
      </OriginContext.Provider>
      </HuntContext.Provider>
      </OpenAlphasContext.Provider>
      </OpenRaidContext.Provider>
      </OpenFormContext.Provider>
      </OpenEntryContext.Provider>
      </OpenBiomeGroupContext.Provider>
      </OpenBiomeContext.Provider>
      </OpenPlaceContext.Provider>
      </OpenBasicsContext.Provider>
      </OpenPowerContext.Provider>
      </OpenHeldContext.Provider>
      </OpenAbilityContext.Provider>
      </OpenMoveContext.Provider>
      </OpenCountersContext.Provider>
      </OpenCatchingContext.Provider>
      </OpenBerryContext.Provider>
      </OpenBasketContext.Provider>
      </OpenItemContext.Provider>
      </FiltersContext.Provider>
      {searching && (
        <PageBoundary t={t}>
          <Suspense fallback={null}>
            <SearchDialog onClose={() => setSearching(false)} onOpen={handleSearchChoice} onGuide={handleOpenGuide} lang={lang} t={t} />
          </Suspense>
        </PageBoundary>
      )}
      <ScrollTopButton label={t.backToTop} />
      {failedLang && (
        <div className="fixed inset-x-4 bottom-4 z-50 mx-auto w-fit rounded-xl bg-slate-950 shadow-xl">
          <LoadError
            onRetry={() => {
              // After an update of the site the file is gone for this open tab.
              saveLanguage(failedLang);
              window.location.reload();
            }}
            t={t}
          />
        </div>
      )}

      <Footer onOpenPage={handleOpenPage} t={t} />
    </div>
  );
};

export default App;
