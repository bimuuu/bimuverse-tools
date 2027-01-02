import type { FormMoment, FormNote } from '../utils/formWays';
import type { CardGuideId, CardRarity, CardSource } from '../utils/cards';
import type { KeyGroup, KeyId, MouseKeyId, ToolId } from '../utils/tools';
import type { ItemWayKind } from '../utils/itemFinder';
import type { BasicsId, BasicsTopic } from "../utils/basics";
import type { GuideFirst, GuideLater } from "../utils/guide";
import type { PowerId } from "../utils/powers";
import type { BerryWay } from "../utils/berries";
import type { ShinyMethodId } from "../utils/shiny";
import type { CatchTipId } from "../utils/catching";
import type { RideStat, RideWay, FaqGroup, FaqId, SearchKind, BaseStats, BallNeed, BerryUse, CatchCondition, CatchHp, CatchStatus, DropsData, DropTableEntry, MoneyCalc, MoneyView, PlaceArea, PlaceWant } from "../types";
import type { BaitGroup, Water } from "../utils/fishing";
import type { LearnBy, MoveOrder, MoveSort } from "../utils/moves";
import type { EvolutionItemGroup } from "../utils/evolutionWays";
import type { AbilitySlot, AbilityWayId, WorldEffect } from "../utils/abilities";
import type { FishingView } from "../types";
import type { SellGroup } from "../utils/money";
import type { MoneyStage, MoneyUnit } from "../utils/money";
import type { DropGroup, DropWay } from "../utils/drops";
import type { SpawnTime } from "../utils/spawnFood";
import type { ConditionNote, MoonPhase, NamedCondition, PlainCondition } from "../utils/spawnConditions";
import type { PastureJobKind } from "./pastureJobs";
import type {
  BreedingItemPlace,
  ItemGroup,
  RecipeStation,
  EvolutionLook,
  EvolutionNeed,
  EvolutionSelection,
  AbilityGoal, HeldGoal, MoveCategory, MoveGoal,
  MoveLearned,
  ItemSource,
  LegendaryRegion,
  LegendaryStructure,
  LegendaryWay,
  SummonAgain,
  TrainerRole,
  MoveSource,
  NavGroup,
  PageTab,
  Region,
  PokemonCategory,
  PokemonType,
  RaidData,
  SpawnFoodData,
  SpawnPosition,
  StatusMoveKind,
} from "../types";
import type { RarityLimit } from "../utils/teamAdvisor";
import type { AbilityWish, UpgradeGoal } from '../utils/upgrade';

export interface Translations {
  appTitle: string;
  navSpawns: string;
  navForms: string;
  navLegendary: string;
  navGroups: Record<NavGroup, string>;
  navBuilds: string;
  navMoves: string;
  navAbilities: string;
  navHeld: string;
  navTraining: string;
  navDrops: string;
  navBerries: string;
  navBiomes: string;
  navPlaces: string;
  navMoney: string;
  navItems: string;
  navFood: string;
  navShiny: string;
  navBreeding: string;
  navEvolution: string;
  navUpgrade: string;
  navPowers: string;
  navBasics: string;
  navCards: string;
  navTools: string;
  navDex: string;
  navHunt: string;
  navCatching: string;
  navRide: string;
  navFossils: string;
  navAlphas: string;
  navFishing: string;
  navTrainers: string;
  navStart: string;
  navJourney: string;
  navRaid: string;
  navTypeChart: string;
  navHelp: string;
  navPlans: string;
  navCounters: string;
  /** What search engines show, and the title of the browser tab. */
  seo: Record<PageTab, { title: string; description: string }>;

  // Spawn Lookup Page
  spawnTitle: string;
  spawnSubtitle: string;
  searchPlaceholder: string;
  filterRarity: string;
  filterGen: string;
  filterType: string;
  /** Where two types can be picked. */
  filterTypePair: string;
  filterCategory: string;
  rarityLabel: (rarity: string) => string;
  genOption: (gen: number) => string;
  allBiomes: string;
  categoryNames: Record<PokemonCategory | "ordinary", string>;
  resetFilters: string;
  clearChoice: string;
  activeFilters: string;
  /** Button that shows the filters on phones. */
  filtersButton: string;
  /** Button under the filters on phones. */
  showResults: (count: number) => string;
  backToTop: string;
  /** Way back after a link. */
  backToPage: (page: string) => string;
  /** Above what the player followed a link for. */
  cameFor: string;
  resultsCount: (shown: number, total: number) => string;
  noResults: string;
  noResultsHint: string;
  labelBiome: string;
  moreBiomes: (count: number) => string;
  fewerBiomes: string;
  noNaturalSpawn: string;
  labelCondition: string;
  labelForm: string;
  spawnConditions: {
    findForm: string;
    moreTitle: string;
    plain: Record<PlainCondition, string>;
    /** What the chances on the cards mean. */
    chanceTitle: string;
    chanceNotes: string[];
    /** Chance per spawn at the best spot of a place. */
    upTo: (chance: string) => string;
    /** The best ordinary spot, to compare with. */
    usually: (chance: string) => string;
    named: Record<NamedCondition, string>;
    fishAny: string;
    height: string;
    range: (min: number | null, max: number | null) => string;
    moreWhen: string;
    /** Places that the conditions under it are for. */
    inOpen: string;
    outside: string;
    placeInOpen: (place: string) => string;
    moon: string;
    or: string;
    phases: Record<MoonPhase, string>;
    form: (name: string) => string;
    becomes: (name: string) => string;
    /** Fossil Pokémon that also spawn. */
    wild: string;
    notes: Record<ConditionNote, string>;
    /** Places and blocks to show with other words than their English name. */
    names: Record<string, string>;
  };
  bstLabel: string;
  statLabels: {
    bst: string;
    hp: string;
    atk: string;
    def: string;
    spa: string;
    spd: string;
    spe: string;
  };
  trainerRoleLabels: Record<string, string>;
  typeNames: Record<PokemonType, string>;
  statRoles: {
    fastPhysical: string;
    fastSpecial: string;
    physical: string;
    special: string;
    fast: string;
    tank: string;
    bulky: string;
    balanced: string;
  };
  loadMore: string;

  // Trainer Scouting Page
  trainerTitle: string;
  trainerSubtitle: string;
  modeLabel: string;
  modeDefault: string;
  modeToughGyms: string;
  modeHellMode: string;
  modeToughTriples: string;
  modeHellModeTriples: string;
  roleGym: string;
  roleEliteFour: string;
  roleChampion: string;
  previousTrainer: string;
  nextTrainer: string;
  weakOf: (weak: number, total: number) => string;
  upToLevel: (level: number) => string;
  battleSize: (size: number) => string;
  battleItems: {
    open: string;
    title: (trainer: string) => string;
    limit: (uses: number) => string;
    shops: string;
  };
  trainerHeals: (count: number) => string;
  ownItemUses: (count: number) => string;
  trainerHealsTip: string;
  teamOf: (name: string) => string;
  showTeamDetails: string;
  noHeldItem: string;
  selectTrainer: string;
  teamWeaknessTitle: string;
  teamWeaknessHint: string;
  teamReadyTitle: string;
  teamReadyCount: (good: number, total: number) => string;
  teamReadyHint: (level: number, forms: boolean) => string;
  teamReadyNobody: string;
  teamReadyFind: string;
  cardMore: string;
  weakToLabel: string;
  clickTypeHint: string;
  itemLabel: string;
  abilityLabel: string;
  movesLabel: string;
  natureLabel: string;
  baseStatsLabel: string;
  battleFormLabel: string;
  normalForm: string;
  noBattleForm: string;
  noStatData: string;
  actualHpLabel: string;
  dynamaxNote: string;
  teraNote: string;
  zMoveNote: string;
  zPowerLabel: string;
  zNoBonus: string;
  zEffects: Record<string, string>;
  accuracyLabel: string;

  // Special Forms Page
  formsTitle: string;
  formsSubtitle: string;
  formsFilterLabel: string;
  formsFilters: Record<"mega" | "gmax" | "fusion" | "item" | "zmove", string>;
  fusion: {
    title: (form: string) => string;
    steps: (item: string, partner: string, pokemon: string) => string[];
    undo: (partner: string) => string;
    item: (item: string) => string;
    from: string;
    either: (forms: string[]) => string;
    fromEither: (forms: string[]) => string;
    battleOnly: string;
    howTo: string;
    needs: (pokemon: string, partner: string, item: string) => string;
    first: (forms: string[]) => string;
    canFuse: string;
    with: (partner: string) => string;
  };
  formWays: {
    title: (form: string) => string;
    use: (pokemon: string, item: string) => string;
    hold: (pokemon: string, item: string) => string;
    holdNote: string;
    build: (cells: number, cores: number) => string;
    buildNote: (minutes: number) => string;
    /** On the cards of the Forms page. */
    count: (forms: number) => string;
    perType: (item: string) => string;
    parts: (cells: number, cores: number) => string;
    battleOnly: string;
    notes: Record<FormNote, string>;
    moments: Record<FormMoment, string>;
  };
  formsViewSpawn: string;
  formsViewDetail: string;
  formsNoneShort: string;
  formsGeneralTitle: string;
  formsGeneralItems: string[];
  requiresLabel: string;
  formNoTrigger: string;
  requiresMove: (move: string) => string;
  onlyFormsLabel: string;
  comparedWith: (form: string) => string;
  gmaxMoveLabel: string;
  gmaxHpNote: string;
  zFixedDamage: string;
  clearSearch: string;

  // Pokémon details
  detailOpen: string;
  detailTabStats: string;
  detailTabMoves: string;
  detailsLoading: string;
  detailsFailed: string;
  retry: string;
  statView: { label: string; base: string; note: string };
  statLevels: Record<"great" | "good" | "fair" | "low", string>;
  matchupTitle: string;
  matchupWeak: string;
  matchupResist: string;
  matchupNone: string;
  /** Links to the other pages about this Pokémon. */
  detailNext: string;
  hiddenAbility: string;
  moreInfoTitle: string;
  evYieldLabel: string;
  catchRateLabel: string;
  sizeLabel: string;
  eggGroupLabel: string;
  genderLabel: string;
  genderless: string;
  movesSourceLabel: string;
  moveSources: Record<MoveSource | "all", string>;
  moveSearchPlaceholder: string;
  moveCategoryLabel: string;
  moveCategories: Record<MoveCategory, string>;
  moveSortLabel: string;
  moveSorts: Record<"default" | "power" | "name", string>;
  movesCount: (count: number) => string;
  movesNone: string;
  movePower: string;
  moveAccuracy: string;
  moveLevel: (level: number) => string;
  movePriority: (priority: number) => string;
  movePriorityLabel: string;
  moveOrders: Record<MoveOrder, string>;
  /** What the number means in battle. */
  movePriorityHint: (priority: number) => string;
  stabHint: string;
  viewPaste: string;
  noTeamData: string;
  teamMembers: (count: number) => string;

  // Type Chart Page
  quickPokemonNoMatch: string;
  typeChart: {
    matrix: {
      open: string;
      title: string;
      hint: string;
      press: string;
      attacking: string;
      defending: string;
      attacker: (type: string) => string;
      defender: (type: string) => string;
      pair: (attacker: string, defender: string) => string;
      legend: Record<"strong" | "weak" | "zero" | "normal", string>;
    };
    examples: { defense: string; defenseHint: string; offense: string; offenseHint: string };
    title: string;
    subtitle: string;
    pokemon: string;
    none: string;
    find: string;
    typeOf: (type: string) => string;
    zero: string;
    zeroHint: string;
    neutral: (count: number) => string;
  } & Record<"defense" | "offense", { view: string; viewHint: string; pick: string; strong: string; strongHint: string; weak: string; weakHint: string }>;

  // Evolution Chain
  viewEvolution: string;
  noEvolution: string;
  noEvolutionShort: string;
  closeModal: string;
  clickToFindPokemon: string;
  evolutionLineLabel: string;

  // Builds Page
  drops: {
    title: string;
    subtitle: string;
    views: Record<"items" | "jobs", string>;
    search: string;
    groupLabel: string;
    groups: Record<DropGroup, string>;
    wayLabel: string;
    ways: Record<DropWay, string>;
    count: (shown: number, total: number) => string;
    noItems: string;
    noItemsHint: string;
    best: string;
    moreSources: (n: number) => string;
    item: string;
    perHour: string;
    pieces: (n: string) => string;
    perRound: (chance: string) => string;
    perRoundShort: string;
    onDefeat: (chance: string, n: string) => string;
    notInPasture: string;
    noPastureNote: string;
    none: string;
    fromJobs: string;
    fromPokemon: (n: number) => string;
    places: Record<NonNullable<DropTableEntry["place"]>, string>;
    otherForm: (form: string) => string;
    jobsOf: string;
    noJobs: string;
    jobKinds: Record<PastureJobKind, string>;
    needsType: string;
    needsMove: (count: number) => string;
    needsAbility: string;
    needsSpecies: string;
    every: (seconds: number) => string;
    noWait: string;
    inWater: string;
    lootList: (n: number) => string;
    notes: (pasture: DropsData["pasture"]) => string[];
  };
  items: {
    title: string;
    subtitle: string;
    /** Shortcut from other pages. */
    open: string;
    search: string;
    groupLabel: string;
    groups: Record<ItemGroup, string>;
    count: (shown: number, total: number) => string;
    noResults: string;
    noResultsHint: string;
    ways: Record<ItemWayKind, string>;
    /** Shown first on the card and in the window. */
    best: string;
    others: string;
    moreWays: (n: number) => string;
    none: string;
    stations: Record<RecipeStation, string>;
    stationTable: string;
    craftAnywhere: string;
    craftFree: string;
    makes: (n: number) => string;
    price: (n: number) => string;
    chance: Record<"chest" | "dig" | "trainer" | "drop", (chance: string) => string>;
    unknownChance: string;
    once: string;
    fromLevel: (level: number) => string;
    always: string;
    topOnly: string;
    wild: Record<"any" | "some" | "tree" | "mirage", string>;
    cross: (a: string, b: string) => string;
    plantMore: string;
    breakBlock: (blocks: string) => string;
    gachaNote: string;
    expeditionNote: string;
    allDrops: (n: number) => string;
    usesTitle: string;
    evolution: string;
    breeding: string;
    legendary: string;
    parts: (n: number) => string;
    more: (n: number) => string;
    tmOf: (move: string) => string;
    rules: string[];
  };
  berries: {
    title: string;
    subtitle: string;
    /** Shortcut from the Item finder. */
    open: string;
    search: string;
    useLabel: string;
    uses: Record<BerryUse, string>;
    /** Short, for the filter. */
    getWays: Record<BerryWay, string>;
    count: (n: number) => string;
    noResults: string;
    noResultsHint: string;
    pickWild: string;
    anyBiome: string;
    buy: (price: string) => string;
    getTitle: string;
    crossTitle: (n: number) => string;
    sideBySide: string;
    fromWild: string;
    fromShop: string;
    fromStep: (n: number) => string;
    newBerry: string;
    noMulch: string;
    withSurprise: string;
    about: (time: string) => string;
    duration: (minutes: number) => string;
    otherPairs: (n: number) => string;
    alsoCross: (n: number) => string;
    growTitle: string;
    first: string;
    again: string;
    amount: string;
    bestBiomes: (amount: string) => string;
    mirage: string;
    sameBiomes: string;
    mulchTitle: string;
    goals: Record<"fast" | "more" | "cross", string>;
    growth: (first: string, again: string) => string;
    rich: (most: number) => string;
    surprise: string;
    elsewhere: string;
    usesTitle: string;
    baitTitle: string;
    bait: { type: (type: string) => string; egg: (group: string) => string; ev: (stat: string) => string };
    crossesInto: (n: number) => string;
    rules: string[];
  };
  /** The search box over all pages. */
  /** Under the search box of a page, when the text belongs somewhere else. */
  hints: {
    elsewhere: (text: string, page: string) => string;
    also: string;
    close: (text: string) => string;
    nowhere: (text: string) => string;
    hidden: (text: string, count: number) => string;
    clearFilters: string;
    inPage: (page: string) => string;
    openPage: string;
    searchThis: string;
    openForm: string;
    notHere: (text: string) => string;
    howToFind: string;
  };
  counters: {
    /** Button that leads to the page. */
    open: string;
    openTeam: string;
    title: string;
    subtitle: string;
    pick: string;
    acesTitle: string;
    acesHint: string;
    examples: string;
    useTypes: string;
    avoidTypes: string;
    itsAttacks: string;
    noWeakness: string;
    /** For Wonder Guard, which only super effective hits get through. */
    everythingElse: string;
    nothing: string;
    watchAbility: string;
    teamTitle: string;
    noTeam: string;
    noneWins: string;
    bestTitle: string;
    beatsIn: (hits: number) => string;
    cannotBeat: string;
    lasts: (hits: number) => string;
    lastsLong: string;
    against: (foe: string) => string;
    ofTrainer: (trainer: string, pokemon: string) => string;
    /** The wild Alpha of this Pokémon instead of an ordinary one. */
    alpha: string;
    alphaHint: string;
    fightTitle: string;
    ifSet: (role: string) => string;
    setTitle: string;
    noSets: string;
    noneFound: string;
    notes: string[];
  };
  /** How to use Mega, Dynamax, Z-Moves and Tera. */
  powers: {
    title: string;
    subtitle: string;
    /** Link next to what a power needs. */
    howTo: (power: string) => string;
    /** Button on the Forms page. */
    open: string;
    pick: string;
    stepsTitle: string;
    fight: string;
    pickMove: string;
    teamTitle: string;
    noTeam: string;
    noTeamHint: string;
    makeTeam: string;
    holds: string;
    knows: (move: string) => string;
    soup: (type: string) => string;
    byType: (types: string) => string;
    dynamaxOnly: string;
    typeOnly: string;
    cannot: Record<PowerId, string>;
    teraPick: (type: string) => string;
    teraShards: (count: number) => string;
    teraFixed: string;
    teraUnknown: string;
    teraLoading: string;
    powers: Record<
      PowerId,
      {
        name: string;
        short: string;
        facts: [label: string, value: string][];
        /** In the order of POWER_STEPS. */
        steps: [title: string, text: string][];
        battle: [title: string, text: string];
        button: string;
        team: string;
        /** Link to where to read more. */
        list: string;
        notes: string[];
      }
    >;
    /** Shown with every power. */
    notes: string[];
  };
  /** What statuses, weather, terrain and hazards do. */
  basics: {
    title: string;
    subtitle: string;
    pick: string;
    safe: string;
    causes: string;
    cures: string;
    longer: string;
    move: string;
    ability: string;
    topics: Record<
      BasicsTopic,
      {
        name: string;
        short: string;
        /** Link from a move or an ability. */
        open: string;
        facts: [label: string, value: string][];
        /** Over what BASICS_HELP lists. */
        help?: [title: string, text: string];
        notes: string[];
      }
    >;
    /** The first effect stands out. `thai` is shown under the name of the game. */
    entries: Record<BasicsId, { name: string; thai?: string; effects: string[] }>;
  };
  /** What Terastallizing does. */
  tera: {
    title: string;
    lead: string;
    power: string;
    moves: (types: string) => string;
    /** The type is empty until one is chosen. */
    hasType: (type: string) => string;
    lacksType: (type: string) => string;
    ownMoves: string;
    otherMoves: string;
    same: string;
    stellarOnce: string;
    weakTitle: string;
    weakTo: (type: string) => string;
    weakSame: string;
    weakOnly: string;
    pickTitle: string;
    pick: string;
    notesTitle: string;
    notes: string[];
  };
  /** What someone new should read first, on the Help page. */
  guide: {
    title: string;
    subtitle: string;
    /** The other half of the page. */
    questions: string;
    start: [title: string, text: string];
    firstTitle: string;
    firstHint: string;
    first: Record<GuideFirst, [title: string, text: string]>;
    laterTitle: string;
    laterHint: string;
    later: Record<GuideLater, string>;
    wordsTitle: string;
    words: string[];
  };
  faq: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    /** Button that leads to the page. */
    open: string;
    all: string;
    groups: Record<FaqGroup, string>;
    none: string;
    clear: string;
    /** The question, the answer and things to check one by one. */
    items: Record<FaqId, [question: string, answer: string, ...checks: string[]]>;
  };
  search: {
    /** On the button in the header. */
    button: string;
    title: string;
    placeholder: string;
    recent: string;
    clearRecent: string;
    goalsTitle: string;
    goals: Record<"start" | "spawns" | "catching" | "fishing" | "items" | "money" | "builds" | "training" | "journey" | "shiny", string>;
    kinds: Record<SearchKind, string>;
    /** Under the name of a move. */
    moveNote: string;
    formNote: string;
    formPlaceNote: string;
    formStatsNote: string;
    biomeNote: string;
    placeNote: string;
    abilityNote: string;
    fishWater: string;
    fishBait: string;
    actions: Record<"counters" | "raid" | "legendary" | "spawns" | "catching" | "fishing" | "ride" | "fossils" | "alphas" | "builds" | "evolution" | "drops" | "shiny", string>;
    more: (count: number) => string;
    found: (count: number) => string;
    close: (text: string) => string;
    none: (text: string) => string;
  };
  biomesPage: {
    monsTab: string;
    specialTab: string;
    onlyWhen: string;
    notListed: string;
    /** Before the biomes where it does come. */
    tryAt: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    count: (count: number) => string;
    open: (biome: string) => string;
    /** Before the biomes left out of a group. */
    except: string;
    hoenn: string;
    sameSpawns: string;
    timeTitle: string;
    spotTitle: string;
    spots: Record<"land" | "water" | "cave" | "fishing", string>;
    stars: string;
    starsHint: string;
    common: string;
    rare: string;
    more: (count: number) => string;
    fewer: string;
    empty: string;
    specialHint: string;
    needs: Record<"lure" | "other", string>;
    morePlaces: (count: number) => string;
    notes: string[];
  };
  placesPage: {
    shopTab: string;
    monsTab: string;
    notInKind: string;
    notInKindShort: string;
    notListed: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    areaTitle: string;
    areas: Record<PlaceArea, string>;
    wantTitle: string;
    wants: Record<PlaceWant, string>;
    count: (count: number) => string;
    sorted: string;
    none: string;
    types: Record<"world" | "special" | "gym" | "league", string>;
    everywhere: string;
    moreBiomes: (count: number) => string;
    fewer: string;
    /** Instead of a chance, for things that are part of the building. */
    lying: string;
    mine: (blocks: string) => string;
    kindTitle: string;
    howTitle: string;
    biome: string;
    under: string;
    apart: (blocks: string) => string;
    mapTitle: string;
    how: Record<"cartographer" | "trader" | "eye", string>;
    mapsIn: string;
    sameKind: string;
    noMap: string;
    legend: (name: string) => string;
    journey: (region: string) => string;
    lootTitle: string;
    dig: string;
    tms: (count: number, chance: string) => string;
    moreItems: (count: number) => string;
    only: string;
    moreMons: (count: number) => string;
    notes: string[];
  };
  ridePage: {
    title: string;
    subtitle: string;
    waysTitle: string;
    ways: Record<RideWay, string>;
    /** Names of the game. Riding on land has only one style. */
    styles: Partial<Record<string, string>>;
    stats: Record<RideStat, string>;
    easy: string;
    group: string;
    starters: string;
    startersHint: string;
    searchPlaceholder: string;
    count: (count: number) => string;
    none: string;
    fastest: string;
    seats: string;
    seatCount: (count: number) => string;
    forms: string;
    normal: string;
    upTo: (most: number) => string;
    cannot: string;
    juiceTitle: string;
    juiceHint: string;
    cook: string;
    flavours: Record<"sweet" | "spicy" | "dry" | "bitter", string>;
    season: (count: number, flavour: string) => string;
    buy: (price: number) => string;
    wild: string;
    cups: (count: number) => string;
    full: string;
    toSpawns: string;
    toCatching: string;
    notes: string[];
  };
  upgrade: {
    editTeam: string;
    startTeam: string;
    editSet: string;
    /** The Pokémon is not in the team yet. */
    addAndEdit: string;
    pickTitle: string;
    pickHint: string;
    /** Above the goals once a set is known. */
    setTitle: string;
    title: string;
    subtitle: string;
    goalsTitle: string;
    /** Name and what it does. */
    goals: Record<UpgradeGoal, [string, string]>;
    raise: string;
    lower: string;
    neutral: string;
    ivStat: string;
    allStats: string;
    ivValue: string;
    ivMax: string;
    ivZero: string;
    abilityTitle: string;
    abilities: Record<AbilityWish, string>;
    teraTitle: string;
    gmaxTitle: string;
    gmaxMost: string;
    gmaxList: string;
    pickMore: string;
    useThis: string;
    resultTitle: string;
    whereTitle: string;
    battleTitle: string;
    natureResult: (nature: string, up: string, down: string) => string;
    natureNone: string;
    /** No stat stands for all six. */
    ivResult: (stat: string, value: number) => string;
    abilityResults: Record<AbilityWish, string>;
    teraResult: (type: string) => string;
    dynamaxResult: string;
    gmaxResult: string;
    tips: Record<UpgradeGoal, string[]>;
    moreTitle: string;
    toEv: string;
    toLevel: string;
  };
  alphas: {
    /** On buttons that lead here: for one Pokémon, and for Alphas in general. */
    open: string;
    about: string;
    title: string;
    subtitle: string;
    show: string;
    views: Record<"find" | "ways" | "fight", string>;
    facts: { look: [title: string, text: string]; herd: [title: string, text: string]; share: (percent: number) => [title: string, text: string]; level: [title: string, text: string] };
    searchPlaceholder: string;
    count: (count: number) => string;
    none: string;
    anywhere: string;
    overworld: string;
    except: (names: string) => string;
    inside: string;
    whereTitle: string;
    anyOf: (count: number) => string;
    herdTitle: string;
    beatTitle: string;
    beatHint: string;
    holds: string;
    toCounters: string;
    toSpawns: string;
    levelTitle: string;
    levelHint: string;
    yours: string;
    its: string;
    ruleTitle: string;
    boostTitle: (count: number) => string;
    boostText: string;
    rewardTitle: (level: number) => string;
    catchWarning: string;
    oneOf: string;
    alsoOne: string;
    typeRewardTitle: (percent: number) => string;
    typeReward: (gem: number, berry: number) => string;
    ways: Record<"fossil" | "monitor" | "bait" | "honey", { name: string; text: string; button: string }>;
    notes: Record<"find" | "ways" | "fight", string[]>;
  };
  fossilsPage: {
    title: string;
    subtitle: string;
    viewPokemon: string;
    viewMachine: string;
    pickTitle: string;
    found: (count: number) => string;
    ready: string;
    kinds: Record<"single" | "pair" | "special", [title: string, hint: string]>;
    ivs: (count: number) => string;
    versions: string;
    normal: string;
    shinySure: string;
    need: (count: number) => string;
    allWays: string;
    digAt: string;
    sure: string;
    perhaps: string;
    maybeAt: string;
    /** For a recipe with a fossil that also works alone. */
    lastWarning: (fossil: string) => string;
    toMachine: string;
    toSpawns: string;
    toLegendary: string;
    minutes: (count: number) => string;
    minutesNote: string;
    oneIn: (count: number) => string;
    steps: Record<"build" | "fossil" | "fill" | "take", [title: string, hint: string]>;
    ownerNote: (minutes: number) => [title: string, text: string];
    breakNotes: [title: string, text: string][];
    notes: string[];
  };
  welcome: {
    label: string;
    reopen: string;
    step: (n: number, total: number) => string;
    back: string;
    skip: string;
    questions: Record<"first" | "new" | "playing" | "beaten", string>;
    beatenHint: string;
    beatenNone: string;
    levels: Record<"new" | "playing", [title: string, hint: string]>;
    answers: Record<"choose" | "chosen" | "guide" | "journey" | "builds" | "spawns" | "items", [title: string, hint: string]>;
  };
  stars: {
    star: string;
    remove: string;
    added: string;
    removed: string;
    removedName: (name: string) => string;
    full: (most: number) => string;
    pokemon: string;
    items: string;
    noPokemon: string;
    noItems: string;
    how: string;
    findPokemon: string;
    findItems: string;
  };
  /** Taking plans, stars and progress to another device as a link. */
  backup: {
    long: (size: number) => string;
    /** Opened from a link. */
    incoming: string;
    incomingHint: string;
    open: string;
    title: string;
    hint: string;
    copyTab: string;
    pasteTab: string;
    /** The team on the Builds page, as a label beside its size. */
    team: string;
    beaten: string;
    copy: string;
    copied: string;
    copyHint: string;
    copyFailed: string;
    /** For screen readers. */
    text: string;
    once: string;
    nothing: string;
    placeholder: string;
    found: string;
    bad: Record<"none" | "cut", string>;
    restore: string;
    join: string;
    joinHint: string;
    replace: string;
    replaceHint: string;
    done: string;
    doneLeft: (n: number) => string;
  };
  /** Parts of the My page beside the plans. */
  mine: Record<"settings" | "recent" | "modeHint" | "language" | "data" | "dataHint" | "clear" | "clearTitle" | "clearHint" | "clearNow" | "cleared" | "nothing", string>;
  plans: {
    team: string;
    teamCount: (n: number, most: number) => string;
    noTeam: string;
    noTeamHint: string;
    /** The plans and the stars, as a group of tabs. */
    keptLabel: string;
    battlesHint: string;
    title: string;
    subtitle: string;
    /** What is under way on other pages. */
    ongoing: string;
    battles: string;
    build: string;
    keep: string;
    keepHint: string;
    keepTeamHint: string;
    kept: (name: string) => string;
    changed: (name: string) => string;
    keepChanges: string;
    keepNew: string;
    see: string;
    full: (most: number) => string;
    /** Names of plans that the player gave none. */
    against: (trainer: string) => string;
    anyone: string;
    noTrainer: string;
    level: (level: number) => string;
    states: Record<"next" | "beaten", string>;
    open: string;
    name: string;
    rename: string;
    keepName: string;
    remove: string;
    removed: (name: string) => string;
    unsaved: string;
    empty: string;
    emptyHint: string;
    replaceTitle: string;
    replaceHint: (name: string) => string;
    keepFirst: string;
    replace: string;
    cancel: string;
    noJourney: string;
    noJourneyHint: string;
    journeyDone: string;
    noHunt: string;
    noHuntHint: (most: number) => string;
    huntLeft: (n: number) => string;
    huntDone: string;
    huntCount: (got: number, all: number) => string;
    noDex: string;
    noDexHint: string;
    dexCount: (n: number) => string;
    dexLeft: (n: number) => string;
    noBasket: string;
    noBasketHint: string;
    basketKinds: (n: number) => string;
    basketPieces: (n: number) => string;
  };
  resume: {
    title: string;
    nextGym: (name: string) => string;
    nextTrainer: (name: string, role: string) => string;
    nextStep: (title: string) => string;
    cap: (level: number) => string;
    way: string;
    team: string;
    beaten: string;
    allSteps: string;
    stepDone: string;
    undo: string;
    hide: string;
  };
  start: {
    title: string;
    subtitle: string;
    kitTitle: string;
    kitHint: string;
    kit: Record<string, [name: string, use: string]>;
    pickTitle: string;
    pickHint: string;
    easiest: string;
    ease: Record<"easy" | "medium" | "hard", string>;
    gymsLabel: string;
    beats: (gym: string, n: number, team: number) => string;
    region: (name: string) => string;
    line: string;
    atLevel: (level: number) => string;
    byFriendship: string;
    noLine: string;
    gymsTitle: string;
    gymsHint: string;
    by: (name: string, cap: number) => string;
    move: string;
    stop: string;
    helpers: string;
    watch: (gyms: string) => string;
    watchNone: string;
    more: string;
    openSpawn: string;
    openBuilds: string;
    openEvolution: string;
    stepsTitle: string;
    stepsDone: (done: number, total: number) => string;
    reset: string;
    saved: string;
    steps: Record<"pick" | "carry" | "balls" | "catch" | "village" | "train", [title: string, text: string, button: string]>;
    earlyTitle: string;
    earlyHint: string;
    levels: (low: number, high: number) => string;
    times: Record<"day" | "night", string>;
    helps: string;
    moreBiomes: (n: number) => string;
    journeyTitle: string;
    journeyText: string;
    notes: string[];
  };
  held: {
    title: string;
    subtitle: string;
    /** Shortcut from other pages. */
    open: string;
    searchPlaceholder: string;
    goalsTitle: string;
    goals: Record<HeldGoal, string>;
    berries: string;
    count: (count: number) => string;
    order: string;
    none: string;
    kinds: (count: number) => string;
    only: (names: string) => string;
    pick: string;
    pickFirst: (count: number) => string;
    users: (count: number) => string;
    lost: string;
    kept: string;
    keptNote: string;
    lostNote: Record<"always" | "notPlayers" | "notWild", string>;
    noneNote: string;
    whoTitle: (count: number) => string;
    whoHint: string;
    waysTitle: string;
    openFinder: string;
    notes: string[];
  };
  abilitiesPage: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    goalsTitle: string;
    goals: Record<AbilityGoal, string>;
    count: (count: number) => string;
    none: string;
    slots: Record<AbilitySlot, string>;
    owners: (count: number) => string;
    slotLabel: string;
    worldBadge: string;
    worldTitle: string;
    world: Record<WorldEffect, string>;
    whoTitle: (count: number) => string;
    whoHint: string;
    usedFirst: string;
    recommended: string;
    ways: Record<AbilityWayId, string>;
    how: {
      always: (name: string) => string;
      share: (name: string, other: string) => string;
      capsule: string;
      meal: (name: string, sauces: number, each: number, blocks: number) => string;
      evolve: (name: string) => string;
      patch: string;
      raid: string;
      breed: (without: number) => string;
      fish: string;
      formItem: (item: string) => string;
      formMove: (move: string) => string;
      form: string;
    };
    links: Record<"capsule" | "meal" | "patch" | "raid" | "breed" | "fish" | "form", string>;
    notes: string[];
  };
  movesPage: {
    pokemonLabel: string;
    pokemonPlaceholder: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    goalsTitle: string;
    goals: Record<MoveGoal, string>;
    moveType: string;
    noMoves: string;
    learners: (count: number) => string;
    neverMisses: string;
    sortLabel: string;
    sorts: Record<MoveSort | "", string>;
    howTitle: string;
    easiest: string;
    otherWays: (count: number) => string;
    worksFor: (count: number) => string;
    ways: Record<LearnBy, string>;
    how: {
      tm: string;
      level: (name: string, level: number) => string;
      levelAll: string;
      breed: string;
      breeder: (emeralds: number, gems: number, gem: string) => string;
      tutor: (emeralds: number, gems: number, gem: string) => string;
      legacy: string;
      form: string;
      star: string;
    };
    getTm: string;
    getBlock: string;
    planBreeding: string;
    whoTitle: (count: number) => string;
    whoHint: string;
    sortedBy: (stat: string) => string;
    wayLabel: string;
    pokemonCount: (count: number) => string;
    noPokemon: string;
    atLevel: (level: number) => string;
    /** Link in the details of a Pokémon. */
    open: string;
    notes: string[];
  };
  fishing: {
    title: string;
    subtitle: string;
    views: Record<FishingView, string>;
    viewHints: Record<FishingView, string>;
    whereAreYou: string;
    waters: Record<Water, string>;
    which: string;
    mostBiomes: string;
    manyBiomes: (n: number) => string;
    anyCave: string;
    alsoIn: (names: string) => string;
    sameIn: (n: number) => string;
    time: string;
    found: (n: number, wait: string) => string;
    empty: (share: string) => string;
    cardHint: string;
    showAll: (n: number) => string;
    showLess: string;
    myRod: string;
    enchants: Record<"lure" | "luck", string>;
    enchantHints: Record<"lure" | "luck", string>;
    none: string;
    fastest: string;
    never: string;
    /** Exact, for short waits. */
    seconds: (n: number) => string;
    duration: (seconds: number) => string;
    pick: string;
    allFish: (n: number) => string;
    notFished: (name: string) => string;
    seeSpawns: string;
    needsLure: (name: string, level: number) => string;
    useLure: (level: number) => string;
    fishAt: string;
    chance: string;
    waiting: string;
    otherPlaces: string;
    baitTitle: string;
    picks: Record<"easy" | "best" | "rare", string>;
    direct: string;
    cook: (item: string) => string;
    wish: string;
    wishes: Record<BaitGroup, string>;
    howToUse: string;
    chanceOf: (share: string) => string;
    effects: {
      rarity: (from: string, to: string) => string;
      bite: (percent: number) => string;
      shiny: (times: number) => string;
      type: (type: string, times: number) => string;
      egg: (group: string, times: number) => string;
      ev: (stat: string) => string;
      iv: (stat: string, n: number) => string;
      nature: (stat: string) => string;
      gender: Record<"male" | "female", string>;
      level: (n: number) => string;
      size: Record<"up" | "down", (percent: number) => string>;
      mark: (times: number) => string;
      friendship: (n: number) => string;
      ability: string;
      alpha: string;
      drops: string;
    };
    startTitle: string;
    getRod: string;
    steps: (price: string) => [title: string, text: string][];
    /** `items`: percent of bites that are items. */
    notes: (items: number) => string[];
  };
  training: {
    title: string;
    subtitle: string;
    views: Record<"ev" | "level", string>;
    viewHints: Record<"ev" | "level", string>;
    /** Full names: this page is for people new to EVs. */
    stats: Record<keyof BaseStats, string>;
    statLabel: string;
    /** Name of the Pokémon the set is for. */
    planTitle: (name?: string) => string;
    clearPlan: string;
    amountLabel: string;
    full: (n: number) => string;
    fightTitle: (n: number, stat: string) => string;
    heldItem: string;
    withItem: string;
    withoutItem: string;
    gives: (n: number, stat: string) => string;
    givesOther: string;
    toBeat: string;
    never: string;
    holdItem: (name: string) => string;
    powerParts: string;
    otherWarning: (total: number) => string;
    spotsTitle: (stat: string) => string;
    spotsHint: string;
    drinkTitle: (name: string) => string;
    drinkText: (stat: string) => string;
    giveIt: string;
    moreBiomes: (n: number) => string;
    showAll: (n: number) => string;
    showLess: string;
    appears: (chance: string) => string;
    alsoIn: string;
    giversTitle: (stat: string, share: string) => string;
    othersTitle: (n: number) => string;
    itemsTitle: string;
    cheapest: string;
    each: (n: number, price: string) => string;
    undoTitle: string;
    lowers: (stat: string, n: number) => string;
    resets: string;
    pick: string;
    usualGrowth: string;
    from: string;
    to: string;
    badLevels: string;
    expTitle: (from: number, to: number) => string;
    withCandies: string;
    orBeat: (n: string) => string;
    tipsTitle: string;
    eggTip: (times: number) => string;
    shareTip: string;
    xlTip: string;
    rules: Record<"ev" | "level", string[]>;
  };
  money: {
    title: string;
    subtitle: string;
    goalLabel: string;
    goalPlaceholder: string;
    goalNotFound: string;
    stages: Record<MoneyStage, string>;
    units: Record<MoneyUnit, string>;
    /** `atBest` when a way pays different amounts and the highest one was used. */
    needed: Record<MoneyUnit, (n: number, atBest: boolean) => string>;
    howTo: string;
    perWin: string;
    perTrip: string;
    openPage: (page: string) => string;
    duration: (minutes: number) => string;
    calcTitle: string;
    views: Record<MoneyView, string>;
    viewHints: Record<MoneyView, string>;
    calcs: Record<MoneyCalc, string>;
    opponent: string;
    wild: string;
    count: string;
    level: string;
    min: string;
    average: string;
    max: string;
    battleNote: string;
    item: string;
    itemSearch: string;
    itemNotFound: string;
    kinds: string;
    sellGroups: Record<SellGroup, string>;
    moreItems: (count: number) => string;
    amount: string;
    total: string;
    packed: (items: string, total: string) => string;
    sellNote: string;
    mons: (slots: number) => string;
    friendly: (times: number) => string;
    perHour: string;
    pastureNote: string;
    rules: (multiplier: number) => string[];
    earn: string;
    sells: (price: string) => string;
  };
  /** Shopping list on the Money page. */
  basket: {
    title: string;
    search: string;
    kinds: string;
    popular: string;
    pick: string;
    add: (name: string) => string;
    see: (kinds: number) => string;
    empty: string;
    clear: string;
    total: string;
    each: (price: string) => string;
    dearer: (shops: string) => string;
    less: (name: string) => string;
    more: (name: string) => string;
    moreTen: (name: string) => string;
    howMany: (name: string) => string;
    remove: (name: string) => string;
    /** In the window of an item. */
    put: string;
    open: (count: number) => string;
  };
  legendary: {
    title: string;
    subtitle: string;
    /** Name of the card's button and of the shortcut from other pages. */
    open: string;
    search: string;
    wayLabel: string;
    ways: Record<LegendaryWay, string>;
    regionLabel: string;
    regions: Record<LegendaryRegion, string>;
    anyRegion: string;
    needRegion: (region: string) => string;
    count: (shown: number, total: number) => string;
    noResults: string;
    noResultsHint: string;
    levels: (min: number, max: number) => string;
    shiny: (percent: number) => string;
    raid: string;
    raidNote: string;
    shinyTitle: string;
    shinyText: (item: string, insteadOf: string) => string;
    places: Record<'nightmare' | 'temple' | 'machine' | 'breed' | 'evolve', string>;
    dims: Record<LegendaryStructure['dim'], string>;
    /** Steps, in order. */
    unlock: string;
    unlockText: Record<Exclude<LegendaryRegion, 'kanto'>, string>;
    reopen: string;
    terralithNote: string;
    find: string;
    findEither: string;
    seePlace: string;
    anyBiome: string;
    apart: (blocks: string) => string;
    useTable: (finder: string, table: string) => string;
    noFinder: string;
    seeker: (item: string) => string;
    prepare: string;
    call: Record<LegendaryWay, string>;
    where: string;
    whereForm: (form: string) => string;
    everywhere: string;
    moreBiomes: (n: number) => string;
    time: Record<'day' | 'night', string>;
    weather: Record<'rain' | 'thunder' | 'dry', string>;
    sky: string;
    noSky: string;
    below: (y: number) => string;
    near: (block: string) => string;
    on: (block: string) => string;
    water: string;
    boost: Record<'rain' | 'thunder', (times: number) => string>;
    recipe: string;
    makes: (n: number) => string;
    once: string;
    later: (percent: number) => string;
    gacha: string;
    placeOf: (name: string, biomes: string) => string;
    notes: string;
  };
  /** The Cobblemon Cards add-on. */
  cards: {
    title: string;
    subtitle: string;
    addon: string;
    addonText: string;
    show: string;
    views: Record<"find" | "use", string>;
    sources: Record<CardSource, { name: string; text: string }>;
    /** Under a chance: about one in so many. */
    oneIn: (n: number, source: "drop" | "trainer" | "chest") => string;
    steps: Record<"raid" | "gacha", string>;
    /** Of the gacha machines, in order. */
    capsules: string[];
    rarities: Record<CardRarity, string>;
    packTitle: string;
    packText: string;
    count: (n: number) => string;
    lucky: (percent: number) => string;
    luckyText: string;
    mythic: string;
    mythicText: string;
    dust: Record<"gives" | "costs", string>;
    guides: Record<CardGuideId, { name: string; short: string; steps: string[] }>;
    notes: Record<"find" | "use", string[]>;
  };
  /** Keys and handy things of the modpack. */
  tools: {
    title: string;
    subtitle: string;
    show: string;
    views: Record<"keys" | "tools", string>;
    groups: Record<KeyGroup, string>;
    /** What it does, and what else to know. */
    keys: Record<KeyId, [name: string, note?: string]>;
    /** Buttons of the mouse. */
    mouse: Record<MouseKeyId, string>;
    needs: (tool: string) => string;
    craft: string;
    fromOld: string;
    entries: Record<ToolId, { name: string; short: string; steps: string[] }>;
    notes: Record<"keys" | "tools", string[]>;
  };
  /** The player's own Pokédex. */
  dex: {
    title: string;
    subtitle: string;
    /** For a backup. */
    count: string;
    /** After the number of those caught. */
    ofAll: (all: number) => string;
    /** After the number of shinies. */
    shinies: string;
    noneShiny: string;
    set: string;
    sets: Record<"normal" | "shiny", string>;
    regions: string;
    show: string;
    views: Record<"all" | "missing" | "evolve" | "caught", string>;
    sort: string;
    sorts: Record<"number" | "easy", string>;
    /** What a tap on a Pokémon does. */
    tap: string;
    tapTick: string;
    tapLook: string;
    look: string;
    caught: string;
    from: (name: string) => string;
    ticked: (name: string) => string;
    unticked: (name: string) => string;
    tickedMany: (n: number) => string;
    untickedMany: (n: number) => string;
    tickLine: (names: string, more: number) => string;
    tickAll: (n: number) => string;
    untickAll: (n: number) => string;
    huntFirst: (n: number) => string;
    complete: string;
    noneCaught: string;
    noneCaughtHint: string;
    noneReady: string;
    noneReadyHint: string;
    notes: string[];
  };
  hunt: {
    copyLink: string;
    /** From the team on the Builds page. */
    open: string;
    /** On a card, once it is in the plan. */
    inPlan: string;
    fullShort: string;
    openPlan: (n: number) => string;
    addAndOpen: string;
    title: string;
    subtitle: string;
    pick: (n: number, most: number) => string;
    useTeam: string;
    clear: string;
    cleared: string;
    full: (most: number) => string;
    sharedList: string;
    backToMine: string;
    keepShared: string;
    empty: string;
    addMore: string;
    emptyHint: string;
    caught: string;
    remove: string;
    done: string;
    summary: (stops: number, pokemon: number) => string;
    catches: (n: number) => string;
    /** Other biomes; `more` can be 0 or less. */
    orAt: (names: string, more: number) => string;
    noneNear: string;
    instead: string;
    skip: string;
    openBiome: string;
    skipped: string;
    onlyThere: (names: string) => string;
    putBack: (biome: string) => string;
    thenEvolve: (name: string) => string;
    howToEvolve: string;
    perSpawn: string;
    food: string;
    moreFood: string;
    balls: string;
    elsewhere: string;
    fossil: string;
    otherWay: string;
    notes: string[];
  };
  food: {
    title: string;
    subtitle: string;
    /** Shortcut from a Pokémon's details. */
    open: string;
    pick: string;
    empty: string;
    emptyHint: string;
    form: string;
    findBy: string;
    wild: string;
    fishing: string;
    /** Headings of the two steps. */
    whereTitle: string;
    foodTitle: string;
    needsMore: string;
    allPlaces: (n: number) => string;
    fewerPlaces: string;
    ordinarySpots: string;
    specialSpots: string;
    without: string;
    oneIn: (n: string) => string;
    times: (n: string) => string;
    dayTimes: Record<SpawnTime, string>;
    anyTime: string;
    positions: Record<SpawnPosition, string>;
    positionsInLava: string;
    openSky: string;
    shade: string;
    underground: string;
    deep: string;
    height: (y: number) => string;
    weather: Record<'rain' | 'thunder', string>;
    inStructure: (name: string) => string;
    nearBlock: (name: string) => string;
    onBlock: (name: string) => string;
    /** By phase number, from the full moon. */
    moons: string[];
    slimeChunk: string;
    lure: (level: number) => string;
    bestValue: string;
    bestChance: string;
    withRare: string;
    runnerUp: string;
    rare: string;
    ways: Record<'meal' | 'snack' | 'bait', string>;
    snackTotal: (n: number, chance: string) => string;
    plain: (chance: string) => string;
    ingredients: (n: number) => string;
    inPot: string;
    inMixer: string;
    seasoningSlots: string;
    makes: (n: number) => string;
    others: string;
    showAll: (n: number) => string;
    noSpawn: (name: string) => string;
    noSpawnHint: string;
    /** For those without a legendary guide. */
    noSpawnOther: string;
    nothingHelps: string;
    nothingHelpsHint: string;
    /** `mealCap`: the most a meal can reach; none when fishing. */
    notes: (rules: SpawnFoodData['rules'], mealCap?: string) => string[];
  };
  builds: {
    open: string;
    openForTrainer: string;
    title: string;
    subtitle: string;
    pickHint: string;
    pickForTeam: string;
    pickForSlot: (slot: number) => string;
    team: string;
    overview: string;
    addToTeam: string;
    emptySlot: string;
    removeFromTeam: string;
    clearTeam: string;
    teamCleared: string;
    /** Above the sets, the third step. */
    setsTitle: string;
    setsHint: string;
    seeMoves: string;
    joined: (name: string) => string;
    /** The recommended sets took the place of the chosen ones; for this opponent, if there is one. */
    setsReplaced: (name?: string) => string;
    undo: string;
    transformNote: (label: string, needs: string, delta: string) => string;
    powersTitle: string;
    powersHint: string;
    gmaxTurns: string;
    zReady: (move: string) => string;
    zNeeds: (move: string) => string;
    copyLink: string;
    copied: string;
    sharedTeam: string;
    backToMine: string;
    keepShared: string;
    teamFull: (name: string) => string;
    swapHint: string;
    swapBest: string;
    takeOut: string;
    /** What the team is like after the swap. */
    swapWins: (wins: number, total: number) => string;
    swapWeak: (types: number) => string;
    /** The same whoever is taken out. */
    swapAny: (result: string) => string;
    lookFirst: string;
    notInTeam: (name: string) => string;
    chooseSwap: string;
    cancel: string;
    teamTypesTitle: string;
    teamTypesNeedTwo: string;
    weaknessesTitle: string;
    weaknessesHint: string;
    weakCount: (weak: number, resist: number) => string;
    noWeaknesses: string;
    uncoveredTitle: string;
    uncoveredHint: string;
    allCovered: string;
    teamMatchups: (name: string) => string;
    unhandled: (names: string) => string;
    send: string;
    ifSwitch: string;
    ifFaints: string;
    moveFails: (move: string) => string;
    moveWeak: (move: string) => string;
    changeTo: (name: string, move: string | null) => string;
    noAnswer: (move: string | null) => string;
    badMatch: (move: string | null) => string;
    stayWith: (move: string) => string;
    safeMove: (move: string, foes: string) => string;
    switchNote: string;
    sizeNote: (size: number) => string;
    hitsPartner: string;
    othersToo: (names: string) => string;
    suggestTitle: string;
    suggestHint: string;
    suggestHintFoe: (name: string) => string;
    suggestStart: string;
    suggestLoading: string;
    suggestNone: string;
    suggestSpare: string;
    /** Opens the search for someone to take this place. */
    replace: string;
    replaceTitle: (name: string) => string;
    replaceHint: (others: number) => string;
    replaceSpare: string;
    replaceCancel: string;
    /** On a suggested Pokémon. */
    replaceWith: string;
    replaced: (name: string, old: string) => string;
    otherOnes: string;
    bestOnes: string;
    previousOnes: string;
    weakTitle: (count: number) => string;
    weakHint: (trainer: string) => string;
    weakNone: (trainer: string) => string;
    weakCounts: (wins: number, losses: number, total: number) => string;
    weakNeedsFoe: string;
    rarityLimits: Record<RarityLimit, string>;
    foundAs: (name: string, rarity: string) => string;
    /** Over the foes nobody on the team is favoured against. */
    fillsGap: string;
    beatsWith: (foe: string, move?: string | null) => string;
    moreGaps: (count: number) => string;
    reasonWins: (wins: number, total: number) => string;
    resistsTitle: string;
    coversTitle: string;
    reasonStats: string;
    level: string;
    form: string;
    opponent: string;
    noOpponent: string;
    pickOpponent: string;
    changeOpponent: string;
    clearOpponent: string;
    /** The trainer who is next on the player's journey. */
    next: string;
    nextTag: string;
    pickNext: string;
    pickOther: string;
    goNext: (name: string) => string;
    /** Ticks off the next trainer. */
    win: (name: string) => string;
    /** `next`: who comes after, if anyone. */
    won: (name: string, next?: string) => string;
    teamLevel: string;
    /** Followed by a level. */
    sameLevel: string;
    capLevel: string;
    movesLabel: string;
    allMoves: string;
    levelMovesOnly: string;
    none: string;
    noneHint: string;
    setLabel: string;
    roles: Record<string, string>;
    customRole: string;
    winsShort: (wins: number, total: number) => string;
    adapted: string;
    borrowed: (name: string) => string;
    tailored: (added: string, removed: string) => string;
    moves: string;
    items: string;
    mainItem: string;
    otherItems: string;
    itemSources: Record<ItemSource, string>;
    megaNote: string;
    zNote: string;
    ability: string;
    nature: string;
    natureNeutral: string;
    fixTitle: string;
    fixNote: string;
    fixIv: string;
    evs: string;
    plans: Record<"fastAttack" | "bulkyAttack" | "physicalWall" | "specialWall", string>;
    statsAt: (level: number) => string;
    tera: string;
    kinds: Record<StatusMoveKind, string>;
    stabMove: string;
    covers: (types: string) => string;
    neutralMove: string;
    matchups: (name: string) => string;
    matchupsHint: string;
    /** On phones, where the cards are folded. */
    matchupsTap: string;
    verdicts: Record<"good" | "even" | "avoid", string>;
    faster: string;
    slower: string;
    use: string;
    nothingWorks: string;
    foeBest: string;
    /** Before a Max Move. */
    firstTurns: (turns: number) => string;
    /** Before a Z-Move. */
    once: string;
    afterwards: string;
    allSpecial: string;
    allNormal: string;
    foeNothing: string;
    ofHp: (min: number, max: number) => string;
    limits: string;
  };

  // Header
  feedbackLabel: string;
  /** Where there is little room. */
  feedbackShort: string;
  footer: { tagline: string; /** For screen readers. */ links: string };
  /** For an address that the site does not have. */
  notFound: { title: string; hint: string; guess: string; home: string; help: string };
  aboutLabel: string;
  notesTitle: string;

  shiny: {
    title: string;
    subtitle: string;
    open: string;
    pick: string;
    examples: string;
    examplesHint: string;
    normal: (rate: string) => string;
    againTitle: string;
    againHint: string;
    again: Record<SummonAgain, { label: string; text: string }>;
    methods: Record<ShinyMethodId, { name: string; per: string }>;
    best: string;
    ways: string;
    waysHint: string;
    oneIn: (n: string) => string;
    certain: string;
    times: (n: string) => string;
    triesTitle: string;
    tries: (n: string) => string;
    triesFor: (share: string) => string;
    shownAbove: string;
    evolve: (name: string) => string;
    how: string;
    compare: string;
    steps: {
      gift: string;
      meal: (item: string, nugget: string, slots: number) => string;
      mealTime: (minutes: number, distance: number) => string;
      mealMix: string;
      snack: (item: string, slots: number) => string;
      snackSpawns: (n: number) => string;
      bait: (item: string, slots: number) => string;
      starf: string;
      altar: string;
      fossil: (items: string) => string;
      machine: string;
      porygon: (upgrade: string) => string;
      porygonZ: (disc: string) => string;
      breed: string;
      breedForeign: string;
      breedTime: (min: number, max: number) => string;
    };
    rows: {
      plain: string;
      foreign: string;
      sameTrainer: string;
      oneShiny: string;
      twoShiny: string;
    };
    findFood: string;
    none: (name: string) => string;
    noneHint: (rate: string) => string;
    notes: (rate: string) => string[];
  };
  breeding: {
    setsTitle: string;
    ownGoals: string;
    owners: string;
    oneOwner: string;
    twoOwners: string;
    everyEggShort: string;
    findPair: string;
    eggs: (n: string) => string;
    waiting: (time: string) => string;
    needsIvs: (n: number) => string;
    holds: (item: string) => string;
    pairAny: (names: string) => string;
    pairOne: (name: string) => string;
    title: string;
    subtitle: string;
    open: string;
    openSet: string;
    pick: string;
    examples: string;
    examplesHint: string;
    hatchesAs: (name: string) => string;
    chance: string;
    average: string;
    most: string;
    time: (hours: number) => string;
    parts: Record<"ivs" | "hidden" | "shiny" | "species", string>;
    everyEgg: string;
    everyEggGoal: string;
    everyEggHint: string;
    tooMany: string;
    none: (name: string) => string;
    noneHint: string;
    noneDitto: string;
    goals: string;
    iv: string;
    ivNote: string;
    nature: string;
    natureNote: string;
    noHidden: string;
    shinyNote: string;
    movesNote: (max: number) => string;
    noMoves: string;
    planTitle: string;
    pairTitle: string;
    dittoOnly: string;
    dittoHint: (raid?: [stars: number, ivs: number]) => string;
    dittoSpawn: string;
    dittoRaid: (stars: number) => string;
    prepareTitle: string;
    needIvs: string;
    needHidden: (ability: string, chance: string, normal: string) => string;
    needShiny: string;
    needForeign: string;
    shinyPage: string;
    held: {
      ivs: string;
      power: (stat: string) => string;
      nature: (nature: string) => string;
      lightBall: string;
      mirror: string;
    };
    eggTitle: string;
    eggStart: string;
    eggTime: (min: number, max: number, eggs: number) => string;
    eggOther: (name: string) => string;
    hatchTitle: (minutes: number) => string;
    hatchTime: string;
    hatchFast: string;
    hatchEvolve: (baby: string, name: string) => string;
    moveTitle: string;
    moveHow: (name: string, seconds: number) => string;
    moveFrom: (names: string) => string;
    moveFromNone: string;
    moveOr: string;
    moveBuy: (emeralds: number, gems: number, gem: string) => string;
    whereToGet: string;
    buy: (price: number, shop: string) => string;
    craft: string;
    cook: string;
    craftMakes: (n: number) => string;
    dropsFrom: (names: string) => string;
    alsoIn: (places: string) => string;
    places: Record<BreedingItemPlace, string>;
    partnersTitle: string;
    partnersHint: (groups: string) => string;
    partnersSame: (name: string) => string;
    seeSpawn: string;
    rules: string[];
  };
  catching: {
    title: string;
    subtitle: string;
    open: string;
    pick: string;
    examples: string;
    examplesHint: string;
    situation: string;
    rate: (rate: number) => string;
    hpLabel: string;
    hp: Record<CatchHp, string>;
    statusLabel: string;
    statusHow: string;
    status: Record<CatchStatus, string>;
    whereLabel: string;
    inBattle: string;
    outBattle: string;
    more: string;
    level: string;
    ownLevel: string;
    conditions: Record<Exclude<CatchCondition, "meal">, string>;
    meal: string;
    moreHint: string;
    tipsHint: string;
    tipsHintOnce: string;
    reset: string;
    recommended: string;
    best: string;
    cheapest: string;
    bring: (count: number) => string;
    bringNote: string;
    onlyFirst: string;
    cost: (total: string) => string;
    each: (price: string) => string;
    noShop: string;
    needs: Record<BallNeed, string>;
    outleveled: string;
    tipsTitle: string;
    tips: Record<Exclude<CatchTipId, "meal">, string>;
    tipMeal: (name: string) => string;
    with: (ball: string) => string;
    allBalls: string;
    flat: (times: number) => string;
    sameAs: (names: string) => string;
    sameStrong: (names: string) => string;
    rules: string[];
  };
  evolution: {
    title: string;
    subtitle: string;
    open: string;
    pick: string;
    views: Record<EvolutionSelection["view"], string>;
    viewHints: Record<EvolutionSelection["view"], string>;
    allItems: string;
    itemSearch: string;
    groups: Record<EvolutionItemGroup, [title: string, hint: string]>;
    noItems: string;
    seeHow: (name: string) => string;
    usedBy: (n: number) => string;
    lineOf: (name: string) => string;
    or: string;
    orElse: string;
    orTrade: string;
    level: (n: number) => string;
    useItem: (item: string) => string;
    tradeWith: (name: string) => string;
    hold: (item: string) => string;
    learned: (how: MoveLearned) => string;
    moreBiomes: (n: number) => string;
    allBiomes: (n: number) => string;
    wildTitle: string;
    wildHint: (from: string, to: string, biomes: string) => string;
    needs: Record<"friendship" | "crits" | "recoil" | "damage" | "walk" | "coins" | "netherite" | "biomes" | "notBiomes" | "moveType" | "party" | "partyType" | "nature" | "nickname", (value: string | number) => string> &
      Record<"rain" | "overworld" | "village" | "allVivillon" | "fullMoon" | "random" | "shed" | "sweet", string> & {
        time: Record<"day" | "night" | "dusk", string>;
        gender: Record<"male" | "female", string>;
        move: (move: string, learned: string) => string;
        use: (move: string, times: number, learned: string) => string;
        defeat: (count: number, name: string) => string;
      };
    tips: Partial<Record<EvolutionNeed[0], string>>;
    looks: Record<EvolutionLook, (n: number) => string>;
    stage: (n: number) => string;
    stageFull: string;
    rules: string[];
  };
  raid: {
    title: string;
    subtitle: string;
    open: string;
    stars: string;
    crystal: string;
    startHint: string;
    forYou: string;
    forYouText: (cap: number, stars: number) => string;
    forYouNote: string;
    teamHint: (level: number) => string;
    teamNone: string;
    teamHintBoss: (level: number) => string;
    teamPick: string;
    danger: (move: string, multiplier: number) => string;
    takesWell: string;
    takesNormally: string;
    noProgress: string;
    setProgress: string;
    fight: string;
    chooseType: string;
    sevenHint: string;
    teraHint: string;
    oneOnly: string;
    holdBall: string;
    useTypes: string;
    avoidTypes: string;
    gives: (stars: number) => string;
    level: string;
    maxPlayers: string;
    playerCount: (n: number) => string;
    minDamage: string;
    found: (percent: string) => string;
    crystalOf: (type: string) => string;
    changeType: string;
    seeBosses: (count: number) => string;
    catchLine: (level: number, ivs: number) => string;
    lootChance: (percent: string) => string;
    allLoot: string;
    lootHint: string;
    teraShards: string;
    maxMushrooms: string;
    fromTera: string;
    fromDynamax: string;
    lootGroups: Record<
      | "apricorns" | "balls" | "tumblestones" | "medicine" | "battleItems" | "mintLeaves" | "mintSeeds" | "feathers"
      | "vitamins" | "berries" | "materials" | "candiesUp" | "candiesDown" | "gem",
      string
    >;
    bosses: string;
    bossesHint: string;
    search: string;
    count: (shown: number, total: number) => string;
    noResults: string;
    noResultsHint: string;
    kinds: Record<"mega" | "gmax", string>;
    cardChance: (percent: string) => string;
    versions: string;
    otherWay: string;
    meet: string;
    chance: (stars: number, percent: string) => string;
    oneIn: (n: string) => string;
    pickCrystal: string;
    chooseTera: (percent: string) => string;
    /** Makes a set for the boss's own Pokémon, not a team against it. */
    buildIt: string;
    huntIt: string;
    moves: string;
    extraMoves: (n: number) => string;
    noStrongTypes: string;
    abilityStops: (ability: string, types: string) => string;
    abilityOnly: (ability: string) => string;
    safeTypes: string;
    safeTypesKnown: string;
    reward: string;
    rewardLine: (name: string, level: number, ivs: number) => string;
    getsNormal: string;
    getsGmax: string;
    getsTera: string;
    ownLoot: string;
    source: string;
    rules: (data: RaidData) => string[];
  };
  journey: {
    title: string;
    subtitle: string;
    region: string;
    regions: Record<Region, string>;
    addon: string;
    list: string;
    progress: (done: number, total: number) => string;
    saved: string;
    clear: string;
    restore: string;
    states: Record<'next' | 'done' | 'later', string>;
    stop: (n: number) => string;
    roles: Record<TrainerRole, string>;
    cap: string;
    teamLevel: (level: number) => string;
    beat: string;
    beatUpTo: string;
    beatName: (name: string) => string;
    undo: string;
    team: string;
    findGym: string;
    findLeague: string;
    gymOf: (name: string) => string;
    sameLeague: string;
    inDimension: (dim: string) => string;
    mapGuide: string;
    before: string;
    capRule: (cap: number) => string;
    orderRule: string;
    rewards: string;
    rewardsMode: string;
    badgeBox: (name: string) => string;
    oneOf: (items: string[]) => string;
    tm: (moves: string[]) => string;
    anyTm: string;
    legendaries: (region: string) => string;
    finished: (region: string) => string;
    finishedNext: (region: string) => string;
    finishedAll: string;
    goTo: (region: string) => string;
    unlock: (region: string) => string;
    unlockSteps: (champion: string, from: string, to: string, cap: number) => string[];
    notes: (above: number) => string[];
  };
  about: {
    title: string;
    subtitle: string;
    basedOn: (modpack: string, minecraft: string) => string;
    addedTitle: string;
    addedText: string;
    usedIn: string;
    notUsed: string;
    /** Shown instead of a link when the file has no public page that we know of. */
    file: string;
    packTitle: string;
    packText: string;
    picturesTitle: string;
    picturesText: string;
    otherTitle: string;
    otherText: string;
    feedbackTitle: string;
    feedbackText: string;
    fanMade: string;
  };
}
