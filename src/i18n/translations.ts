import type { ItemWayKind } from '../utils/itemFinder';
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
  Language,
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
import { DYNAMAX_LEVELS, POWER_SPOT_RANGE } from '../utils/upgradeRules';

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
  navHunt: string;
  navCatching: string;
  navRide: string;
  navFossils: string;
  navFishing: string;
  navTrainers: string;
  navStart: string;
  navJourney: string;
  navRaid: string;
  navTypeChart: string;
  navHelp: string;
  navPlans: string;
  navCounters: string;

  // Spawn Lookup Page
  spawnTitle: string;
  spawnSubtitle: string;
  searchPlaceholder: string;
  filterRarity: string;
  filterGen: string;
  filterType: string;
  filterCategory: string;
  rarityLabel: (rarity: string) => string;
  genOption: (gen: number) => string;
  allBiomes: string;
  categoryNames: Record<PokemonCategory, string>;
  resetFilters: string;
  activeFilters: string;
  /** Button that shows the filters on phones. */
  filtersButton: string;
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
  formsFilters: Record<"mega" | "gmax" | "zmove", string>;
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
    clear: string;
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
    clear: string;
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
    limits: Record<"Uncommon" | "Ultra-Rare" | "special", string>;
    beatsIn: (hits: number) => string;
    cannotBeat: string;
    lasts: (hits: number) => string;
    lastsLong: string;
    against: (foe: string) => string;
    ofTrainer: (trainer: string, pokemon: string) => string;
    fightTitle: string;
    ifSet: (role: string) => string;
    setTitle: string;
    noSets: string;
    noneFound: string;
    notes: string[];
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
    biomeNote: string;
    placeNote: string;
    abilityNote: string;
    fishWater: string;
    fishBait: string;
    actions: Record<"counters" | "raid" | "legendary" | "spawns" | "catching" | "fishing" | "ride" | "fossils" | "builds" | "evolution" | "drops" | "shiny", string>;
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
    clear: string;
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
  fossilsPage: {
    title: string;
    subtitle: string;
    viewPokemon: string;
    viewMachine: string;
    pickTitle: string;
    clear: string;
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
    answers: Record<"choose" | "chosen" | "journey" | "builds" | "spawns" | "items", [title: string, hint: string]>;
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
    clear: string;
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
    clear: string;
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
    clear: string;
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
    othersToo: (names: string) => string;
    suggestTitle: string;
    suggestHint: string;
    suggestHintFoe: (name: string) => string;
    suggestStart: string;
    suggestLoading: string;
    suggestNone: string;
    suggestSpare: string;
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
  aboutLabel: string;
  notesTitle: string;

  shiny: {
    title: string;
    subtitle: string;
    open: string;
    pick: string;
    clear: string;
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
    clearGoals: string;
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
    clear: string;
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
    clear: string;
    examples: string;
    examplesHint: string;
    situation: string;
    rate: (rate: number) => string;
    hpLabel: string;
    hp: Record<CatchHp, string>;
    statusLabel: string;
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

const RARITY_TH_MAP: Record<string, string> = {
  common: "ทั่วไป",
  uncommon: "ค่อนข้างหายาก",
  rare: "หายาก",
  "ultra-rare": "หายากมาก",
  legendary: "ในตำนาน",
  mythical: "มายา",
  boss: "บอส / ฝูง",
  unknown: "ไม่ทราบ",
};

function getThaiRarityLabel(rarity: string): string {
  const normalized = String(rarity || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "-");
  return RARITY_TH_MAP[normalized] || rarity;
}

const th: Translations = {
  appTitle: "Bimuverse Tools",
  navSpawns: "คลัง",
  navForms: "ร่างพิเศษ",
  navLegendary: "ตัวในตำนาน",
  navGroups: { pokemon: "โปเกม่อน", battle: "ต่อสู้", items: "หาของ" },
  navBuilds: "จัดเซ็ต",
  navMoves: "ท่า",
  navAbilities: "อบิลิตี้",
  navHeld: "ของถือ",
  navTraining: "ฝึก EV",
  navDrops: "ของดรอป",
  navBerries: "เบอร์รี่",
  navBiomes: "ไบโอม",
  navPlaces: "สถานที่",
  navMoney: "หาเงิน",
  navItems: "หาไอเทม",
  navFood: "อาหาร",
  navShiny: "หา Shiny",
  navBreeding: "ผสมพันธุ์",
  navEvolution: "วิวัฒนาการ",
  navUpgrade: "อัปเกรด",
  navHunt: "แผนล่า",
  navCatching: "จับโปเกม่อน",
  navRide: "ขี่โปเกม่อน",
  navFossils: "ชุบฟอสซิล",
  navFishing: "ตกปลา",
  navTrainers: "เทรนเนอร์",
  navStart: "วันแรก",
  navJourney: "เส้นทาง",
  navRaid: "Raid Den",
  navTypeChart: "ตารางธาตุ",
  navHelp: "ถาม-ตอบ",
  navPlans: "ของฉัน",
  navCounters: "แก้ทาง",

  spawnTitle: "คลังโปเกม่อน & จุดเกิด",
  spawnSubtitle: "ค้นหาตำแหน่งเกิด ความหายาก ไบโอม และเงื่อนไขพิเศษใน Cobbleverse",
  searchPlaceholder: "เฉพาะโปเกม่อน",
  filterRarity: "ความหายาก",
  filterGen: "Gen",
  filterType: "ธาตุ",
  filterCategory: "กลุ่ม",
  rarityLabel: getThaiRarityLabel,
  genOption: (gen) => `Gen ${gen}`,
  allBiomes: "ทุกสถานที่ / ไบโอม",
  categoryNames: {
    starter: "ตัวเริ่มต้น",
    "pseudo-legendary": "กึ่งตำนาน",
    fossil: "ฟอสซิล",
    legendary: "ในตำนาน",
    mythical: "มายา",
    "ultra-beast": "อัลตร้าบีสต์",
    paradox: "พาราด็อกซ์",
    baby: "เบบี้",
  },
  resetFilters: "ล้างตัวกรอง",
  activeFilters: "ตัวกรองที่ใช้อยู่",
  filtersButton: "ตัวกรอง",
  backToTop: "กลับขึ้นบน",
  backToPage: (page) => `กลับไปหน้า${/^[A-Z]/.test(page) ? " " : ""}${page}`,
  cameFor: "ที่คุณกดมาดู",
  resultsCount: (shown, total) => `แสดง ${shown} จาก ${total} รายการ`,
  noResults: "ไม่พบโปเกม่อนที่ตรงกับตัวกรอง",
  noResultsHint: "ลองปรับคำค้นหาหรือล้างตัวกรองบางรายการ",
  labelBiome: "ไบโอมจุดเกิด",
  moreBiomes: (count) => `ดูอีก ${count}`,
  fewerBiomes: "ย่อ",
  noNaturalSpawn: "ไม่เกิดตามธรรมชาติ / พิเศษ",
  labelCondition: "เงื่อนไขการเกิด",
  labelForm: "ฟอร์มพิเศษ",
  spawnConditions: {
    moreTitle: "ข้อมูลเพิ่มเติม",
    plain: { day: "กลางวัน", night: "กลางคืน", dawn: "รุ่งสาง", dusk: "พลบค่ำ", morning: "ช่วงเช้า", clear: "อากาศแจ่มใส", rain: "ฝนตก", storm: "พายุฝนฟ้าคะนอง", under: "ใต้น้ำ", floor: "ก้นทะเล", dig: "ขุด Suspicious Sand / Gravel", revive: "ชุบด้วย Resurrection Machine", uncommon: "Uncommon" },
    chanceTitle: "% การเกิดบนการ์ดคืออะไร",
    chanceNotes: [
      "% บนการ์ด: โอกาสต่อการเกิด 1 ครั้ง ตรงจุดและเวลาที่ดีที่สุด ยังไม่รวมผลของอาหาร",
      "เทียบกับ PokéNav: ติ๊ก Apply Bucket Chance ก่อน เลขใน PokéNav คิดจากจุดที่ยืนอยู่ จึงมักต่ำกว่าบนการ์ด",
    ],
    upTo: (chance) => (chance.startsWith('<') ? chance : `สูงสุด ${chance}`),
    usually: (chance) => `ที่ทั่วไป ${chance}`,
    named: { in: "เกิดที่", at: "อยู่ที่", also: "พบได้อีกที่", more: "พบบ่อยขึ้นใน/ใกล้", morenight: "กลางคืนพบบ่อยขึ้นใกล้", near: "ต้องอยู่ใกล้", need: "ต้องมี", fish: "ตกปลาได้ด้วยที่", fishonly: "ตกปลาได้ที่", fishno: "ตกปลาได้ด้วย ยกเว้นที่", fishrare: "ตกปลาได้ด้วย (Ultra-Rare) ที่", nature: "นิสัย" },
    fishAny: "ตกปลาได้ด้วย",
    height: "ความสูง",
    range: (min, max) => (min === null ? `Y ${max} ลงไป` : max === null ? `Y ${min} ขึ้นไป` : `Y ${min} ถึง ${max}`),
    moreWhen: "พบบ่อยขึ้นตอน",
    moon: "คืนที่เป็น",
    or: " หรือ ",
    phases: { full: "พระจันทร์เต็มดวง", new: "เดือนมืด", waninggibbous: "ข้างแรมค่อนดวง", lastquarter: "ข้างแรมครึ่งดวง", waningcrescent: "ข้างแรมเสี้ยว", waxingcrescent: "ข้างขึ้นเสี้ยว", firstquarter: "ข้างขึ้นครึ่งดวง", waxinggibbous: "ข้างขึ้นค่อนดวง" },
    form: (name) => `ร่าง ${name}`,
    becomes: (name) => `ตัวที่วิวัฒนาการเป็นร่าง ${name}`,
    wild: "พบตามธรรมชาติได้ด้วย",
    notes: {
      firestone: "ใช้ Fire Stone กับ Vulpix ก็ได้",
      skylight: "ตรงที่แสงจากฟ้ามากกว่า 8",
      cobweb: "ในคืนที่อากาศแจ่มใส",
      letters: "มีครบทุกตัวอักษร",
      alolarattata: "ใต้ดินที่ Y 0 ลงไป เกิดได้ทั้งวัน ส่วนบนพื้นดินเกิดเฉพาะกลางคืนใน Dark Forest และ Pale Garden",
      bronzor: "ในซากโบราณต้อง Y 48 ขึ้นไป ส่วน Stony Peaks ต้อง Y 0 ขึ้นไป",
      yanmega: "ใน Lush Caves ต้องอยู่ที่ Y -41 ถึง 9",
      origin: "มีร่าง Origin Forme",
      vivillon: "มีมากกว่า 20 ลาย",
      flabebe: "มี 6 สี แต่ละสีเกิดใกล้ดอกไม้สีเดียวกัน",
      sixcolors: "สีฟ้า แดง ขาว เหลือง ชมพู ส้ม",
      furfrou: "มี 9 ทรง เปลี่ยนได้ด้วยสีย้อม 9 สี",
      zygarde: "Core และ Cell อยู่ใน Dripstone Caves และ Lush Caves",
      rockday: "วิวัฒนาการ Rockruff ตอนกลางวัน",
      rocknight: "วิวัฒนาการ Rockruff ตอนกลางคืน",
      rockdusk: "วิวัฒนาการ Rockruff ร่าง Dusk ตอนพระอาทิตย์ตก (เวลา 11,000–13,000)",
      meltan: "ที่ Beach หายากระดับ Ultra-Rare",
      tartapple: "ใช้ Tart Apple กับ Applin",
      sweetapple: "ใช้ Sweet Apple กับ Applin",
      sinistea: "มีร่าง Phony และ Antique",
      runerigus: "ใน Dark Forest ต้องเป็นกลางคืน และ Y 60 ขึ้นไป",
      palafin: "สลับ Palafin ออกโดยไม่ให้หมดสติ แล้วส่งกลับลงสนาม",
      kingambit: "ให้ Bisharp ชนะ Bisharp 3 ตัวติดกันโดยไม่หมดสติเลย",
      gholdengo: "Gimmighoul วิวัฒนาการเมื่อมี Gimmighoul Coin 999 เหรียญในกระเป๋า",
      stakes: "ต้องเก็บ Stake ชนิดเดียวกันให้ครบ 8 อันก่อน จึงใช้ศาลได้",
      poltchageist: "มีร่าง Counterfeit และ Artisan",
      sinistcha: "มีร่าง Unremarkable และ Masterpiece",
      porygon: "ใช้ Upgrade กับ Data Monitor ที่วางเดี่ยวๆ ได้ Porygon (มีโอกาส 20% ได้ Porygon2 แทน)",
      porygonz: "ใช้ Dubious Disc กับ Data Monitor ที่วางเดี่ยวๆ มีโอกาสได้ 50% ถ้าพลาดจะเสียแผ่นไป",
    },
    names: {
      same: "ไบโอมเดียวกัน",
      Village: "หมู่บ้าน (Village)", Mansion: "คฤหาสน์ (Mansion)", Beehive: "รังผึ้ง (Beehive)", Cobweb: "ใยแมงมุม (Cobweb)", Igloo: "อิกลู (Igloo)", "Slime Chunk": "สไลม์ชังก์ (Slime Chunk)",
      "Caves (Y 0 or lower)": "ถ้ำที่ Y 0 ลงไป", "Jungle Pyramid (Y 48+)": "Jungle Pyramid (Y 48 ขึ้นไป)", "Cobblemon Ruins (Y 48+)": "Cobblemon Ruins (Y 48 ขึ้นไป)",
      Lava: "ลาวา (Lava)", Water: "น้ำ", Flowers: "ดอกไม้", "Red Flowers": "ดอกไม้สีแดง", "Blue Flowers": "ดอกไม้สีฟ้า", Pumpkin: "ฟักทอง (Pumpkin)", "Carved Pumpkin": "ฟักทองแกะสลัก (Carved Pumpkin)",
      "White Bed": "เตียงสีขาว (White Bed)", Cake: "เค้ก (Cake)", Kelp: "สาหร่าย Kelp", Seagrass: "หญ้าทะเล (Seagrass)", "Dead Coral": "ปะการังตาย (Dead Coral)", Berries: "เบอร์รี่ของ Cobblemon",
      "Coal Ore": "แร่ถ่านหิน (Coal Ore)", "Iron Ore": "แร่เหล็ก (Iron Ore)", "Diamond Ore": "แร่เพชร (Diamond Ore)", "Iron Block": "บล็อกเหล็ก (Iron Block)", "Lightning Rod": "สายล่อฟ้า (Lightning Rod)",
    },
  },
  bstLabel: "พลังรวม",
  statLabels: {
    bst: "พลังรวม",
    hp: "HP",
    atk: "โจมตี",
    def: "ป้องกัน",
    spa: "โจมตีพิเศษ",
    spd: "ป้องกันพิเศษ",
    spe: "ความเร็ว",
  },
  trainerRoleLabels: {
    Balanced: "สมดุล",
    "Bulky Attacker": "ถึก·ตีแรง",
    Defensive: "สายป้องกัน",
    "Fast Physical": "สายเร็ว·กายภาพ",
    "Fast Special": "สายเร็ว·พิเศษ",
    "Physical Sweeper": "สายตีแรงกายภาพ",
    "Special Sweeper": "สายตีแรงพิเศษ",
    Speedster: "สายเร็ว",
    "Tank / Wall": "สายถึก",
  },
  typeNames: {
    normal: "ปกติ",
    fire: "ไฟ",
    water: "น้ำ",
    electric: "ไฟฟ้า",
    grass: "พืช",
    ice: "น้ำแข็ง",
    fighting: "ต่อสู้",
    poison: "พิษ",
    ground: "ดิน",
    flying: "บิน",
    psychic: "พลังจิต",
    bug: "แมลง",
    rock: "หิน",
    ghost: "ผี",
    dragon: "มังกร",
    dark: "ความมืด",
    steel: "เหล็ก",
    fairy: "แฟรี่",
  },
  statRoles: {
    fastPhysical: "สายเร็ว·กายภาพ",
    fastSpecial: "สายเร็ว·พิเศษ",
    physical: "สายตีแรงกายภาพ",
    special: "สายตีแรงพิเศษ",
    fast: "สายเร็ว",
    tank: "สายถึก",
    bulky: "ถึก·ตีแรง",
    balanced: "สมดุล",
  },
  loadMore: "โหลดเพิ่มเติม",

  trainerTitle: "เทรนเนอร์ที่ต้องรับมือ",
  trainerSubtitle: "ส่องทีม Gym Leaders, Elite Four และ Champion พร้อมธาตุที่ชนะทาง",
  modeLabel: "โหมดความยาก",
  modeDefault: "Default Cobbleverse",
  modeToughGyms: "Tough Gyms",
  modeHellMode: "Hell Mode",
  modeToughTriples: "Tough Triples",
  modeHellModeTriples: "Hell Mode Triples",
  roleGym: "Gym Leader",
  roleEliteFour: "Elite Four",
  roleChampion: "Champion",
  previousTrainer: "คนก่อนหน้า",
  nextTrainer: "คนถัดไป",
  weakOf: (weak, total) => `แพ้ ${weak} จาก ${total} ตัว`,
  upToLevel: (level) => `สูงสุด Lv.\u00a0${level}`,
  teamOf: (name) => `ทีมของ ${name}`,
  showTeamDetails: "ดูค่าพลังและสายวิวัฒนาการ",
  noHeldItem: "ไม่ถือไอเทม",
  selectTrainer: "เลือกเทรนเนอร์",
  teamWeaknessTitle: "ธาตุที่ควรพาไปสู้",
  teamWeaknessHint: "กดธาตุเพื่อหาโปเกม่อนธาตุนั้น",
  teamReadyTitle: "ทีมคุณพร้อมแค่ไหน",
  teamReadyCount: (good, total) => `ได้เปรียบ ${good} จาก ${total} ตัว`,
  teamReadyHint: (level, forms) => `คิดจากเซ็ตของคุณที่ Lv. ${level}${forms ? " และร่างพิเศษที่เทรนเนอร์ใช้" : ""} กดเพื่อดูวิธีเอาชนะ`,
  teamReadyNobody: "ในทีมยังไม่มีใครสู้ได้ดี",
  teamReadyFind: "หาตัวที่เหมาะ",
  cardMore: "ท่า ไอเทม อบิลิตี้",
  weakToLabel: "แพ้ทาง",
  clickTypeHint: "คลิกเพื่อค้นหาในหน้าจุดเกิด",
  itemLabel: "ไอเทม",
  abilityLabel: "อบิลิตี้",
  movesLabel: "ท่าโจมตี",
  natureLabel: "นิสัย",
  baseStatsLabel: "พลังพื้นฐาน",
  battleFormLabel: "ร่างต่อสู้",
  normalForm: "ร่างปกติ",
  noBattleForm: "ไม่ใช้ร่างพิเศษในศึกนี้",
  noStatData: "ไม่มีข้อมูลค่าพลัง",
  actualHpLabel: "HP จริง",
  dynamaxNote: "เพิ่มเฉพาะ HP ค่าอื่นเท่าเดิม",
  teraNote: "ค่าพลังเท่าเดิม แต่ท่าธาตุนี้แรงขึ้น และจุดอ่อนเปลี่ยน",
  zMoveNote: "พลังพื้นฐานเท่าเดิม ใช้ได้ 1 ครั้งต่อการต่อสู้ของทั้งทีม",
  zPowerLabel: "พลังท่า",
  zNoBonus: "ไม่มีผลเพิ่ม",
  zEffects: {
    clearnegativeboost: "ล้างค่าพลังที่ถูกลดทั้งหมดของตัวเอง",
    crit2: "เพิ่มโอกาสติดคริติคอล",
  },
  accuracyLabel: "ความแม่นยำ",

  formsTitle: "ร่างพิเศษ",
  formsSubtitle: "ค้นหาว่าโปเกม่อนตัวไหนมี Mega, Gigantamax หรือ Z-Move เฉพาะตัว และแรงขึ้นแค่ไหน",
  formsFilterLabel: "ร่างพิเศษ",
  formsFilters: { mega: "Mega / Primal", gmax: "Gigantamax", zmove: "Z-Move เฉพาะตัว" },
  formsViewSpawn: "ดูจุดเกิด",
  formsViewDetail: "ดูร่างพิเศษ",
  formsNoneShort: "ไม่มีร่างพิเศษเฉพาะตัว",
  formsGeneralTitle: "สิ่งที่โปเกม่อนแทบทุกตัวใช้ได้",
  formsGeneralItems: [
    "Dynamax: HP ×1.5 ถึง ×2 ตามเลเวล Dynamax ค่าอื่นเท่าเดิม ต้องอยู่ใกล้ Power Spot",
    "Tera: ท่าธาตุ Tera แรงขึ้น และจุดอ่อนเปลี่ยน ค่าพลังเท่าเดิม",
    "Z-Move ตามธาตุ: ถือ Z-Crystal ที่ธาตุตรงกับท่าที่มี",
  ],
  requiresLabel: "ต้องใช้",
  formNoTrigger: "ไม่พบวิธีแปลงร่างใน modpack",
  requiresMove: (move) => `ท่า ${move}`,
  onlyFormsLabel: "เฉพาะ",
  comparedWith: (form) => `เทียบกับร่าง ${form}`,
  gmaxMoveLabel: "ท่า G-Max",
  gmaxHpNote: "HP จริงในการต่อสู้ ×1.5 ถึง ×2 ตามเลเวล Dynamax ค่าอื่นเท่าเดิม",
  zFixedDamage: "ลด HP ที่เหลือของศัตรู 75%",
  clearSearch: "ล้างคำค้นหา",

  detailOpen: "ค่าพลังและท่า",
  detailTabStats: "ค่าพลัง",
  detailTabMoves: "ท่า",
  detailsLoading: "กำลังโหลดข้อมูล",
  detailsFailed: "โหลดข้อมูลไม่สำเร็จ",
  retry: "ลองใหม่",
  statView: { label: "ดูค่าพลัง", base: "ค่าพื้นฐาน", note: "แถบเข้มคือค่าต่ำสุด แถบจางคือค่าสูงสุด ขึ้นกับ IV, EV และนิสัย" },
  statLevels: { great: "สูงมาก", good: "สูง", fair: "ปานกลาง", low: "ต่ำ" },
  matchupWeak: "แพ้ธาตุ",
  matchupResist: "ทนธาตุ",
  matchupNone: "ไม่มี",
  detailNext: "ดูต่อ",
  matchupTitle: "จุดอ่อนและความต้านทาน",
  hiddenAbility: "อบิลิตี้ซ่อน",
  moreInfoTitle: "ข้อมูลเพิ่มเติม",
  evYieldLabel: "EV ที่ได้เมื่อล้ม",
  catchRateLabel: "อัตราจับ (สูงสุด 255)",
  sizeLabel: "ขนาด",
  eggGroupLabel: "กลุ่มไข่",
  genderLabel: "เพศ",
  genderless: "ไม่มีเพศ",
  movesSourceLabel: "วิธีเรียนท่า",
  moveSources: {
    all: "ทั้งหมด",
    level: "เลเวล",
    tm: "TM",
    tutor: "Tutor",
    egg: "Egg",
    legacy: "Legacy",
    special: "Star",
    form_change: "เปลี่ยนร่าง",
  },
  moveSearchPlaceholder: "ค้นหาชื่อท่า...",
  moveCategoryLabel: "ประเภทท่า",
  moveCategories: { physical: "กายภาพ", special: "พิเศษ", status: "สถานะ" },
  moveSortLabel: "เรียงตาม",
  moveSorts: { default: "เรียงตามปกติ", power: "แรงมากไปน้อย", name: "ชื่อ A–Z" },
  movesCount: (count) => `${count} ท่า`,
  movesNone: "ไม่พบท่าที่ตรงกับตัวกรอง",
  movePower: "แรง",
  moveAccuracy: "แม่น",
  moveLevel: (level) => `Lv.${level}`,
  movePriority: (priority) => `Priority ${priority > 0 ? "+" : ""}${priority} ${priority > 0 ? "ออกก่อน" : "ออกทีหลัง"}`,
  movePriorityLabel: "Priority",
  moveOrders: { first: "ออกก่อน", normal: "ปกติ", last: "ออกทีหลัง" },
  movePriorityHint: (priority) => (priority > 0 ? "ออกก่อนท่าทั่วไปเสมอ แม้ตัวเราจะช้ากว่า" : "ออกทีหลังท่าทั่วไปเสมอ แม้ตัวเราจะเร็วกว่า"),
  stabHint: "ธาตุตรงกับตัวเอง แรงขึ้น ×1.5",
  viewPaste: "เปิด PokePaste",
  noTeamData: "ไม่มีข้อมูลทีมสำหรับเทรนเนอร์นี้",
  teamMembers: (count) => `${count} ตัว`,

  quickPokemonNoMatch: "ไม่พบโปเกม่อนที่ค้นหา",
  typeChart: {
    matrix: {
      open: "ดูตารางรวม",
      title: "ตารางธาตุรวม",
      hint: "แถวซ้ายคือธาตุของท่า แถวบนคือธาตุของตัวที่โดน",
      press: "กดธาตุหรือช่องในตาราง เพื่อดูทีละคู่",
      attacking: "ท่า",
      defending: "ตัวที่โดน",
      attacker: (type) => `ท่าธาตุ${type} ตีแต่ละธาตุแรงแค่ไหน`,
      defender: (type) => `ธาตุ${type} โดนแต่ละท่าแรงแค่ไหน`,
      pair: (attacker, defender) => `ท่าธาตุ${attacker} ตีธาตุ${defender}`,
      legend: { strong: "ตีแรง", weak: "ตีเบา", zero: "ไม่เข้า", normal: "ปกติ" },
    },
    examples: { defense: "ตัวอย่างให้ลองกด", defenseHint: "แต่ละตัวมีธาตุที่ตีแล้วแรงถึง ×4", offense: "ธาตุที่ตีแรงได้หลายธาตุ", offenseHint: "กดเพื่อดูว่าตีธาตุไหนแรง และธาตุไหนต้านได้" },
    title: "ตารางธาตุ",
    subtitle: "ดูว่าธาตุไหนแพ้อะไร และท่าธาตุไหนตีแรง",
    pokemon: "ค้นจากชื่อโปเกม่อน",
    clear: "ล้างที่เลือก",
    none: "ไม่มี",
    find: "หาตัวในคลัง",
    typeOf: (type) => `ธาตุ${type}`,
    zero: "ไม่เข้า",
    zeroHint: "ไม่โดนเลย",
    neutral: (count) => `โดนปกติ ${count} ธาตุ`,
    defense: { view: "แพ้ธาตุอะไร", viewHint: "เลือก 1–2 ธาตุ หรือค้นชื่อโปเกม่อน", pick: "เลือก 1–2 ธาตุ", strong: "แพ้", strongHint: "โดนธาตุเหล่านี้ตีแล้วเจ็บ", weak: "ต้าน", weakHint: "โดนธาตุเหล่านี้ตีแล้วเจ็บน้อย" },
    offense: { view: "ตีธาตุไหนแรง", viewHint: "เลือกธาตุของท่าที่จะใช้", pick: "เลือกธาตุของท่า", strong: "ตีแรง", strongHint: "ใช้ตีธาตุเหล่านี้แล้วแรงขึ้น", weak: "ตีเบา", weakHint: "ธาตุเหล่านี้ต้านได้" },
  },

  viewEvolution: "ดูสายวิวัฒนาการ",
  noEvolution: "ไม่วิวัฒนาการ",
  noEvolutionShort: "ไม่วิวัฒนาการ",
  closeModal: "ปิด",
  clickToFindPokemon: "คลิกเพื่อค้นหาโปเกม่อนตัวนี้",
  evolutionLineLabel: "สาย",

  drops: {
    title: "ของดรอปและ Pasture",
    subtitle: "อยากได้ไอเทมไหน ดูได้ว่าต้องสู้หรือเลี้ยงโปเกม่อนตัวไหน",
    views: { items: "หาจากไอเทม", jobs: "งานใน Pasture" },
    search: "ค้นหาของดรอปหรือโปเกม่อน",
    groupLabel: "หมวด",
    groups: { evolution: "ใช้วิวัฒนาการ", berry: "เบอร์รี", cobblemon: "ไอเทมโปเกม่อนอื่น ๆ", minecraft: "ของ Minecraft" },
    wayLabel: "วิธีได้",
    ways: { pasture: "เลี้ยงใน Pasture", defeat: "สู้ชนะ", job: "งานใน Pasture" },
    count: (shown, total) => `แสดง ${shown} จาก ${total} ไอเทม`,
    noItems: "ไม่พบไอเทมที่ค้นหา",
    noItemsHint: "ของที่เก็บจากพืชหรือแร่ อยู่ในแท็บ \"งานใน Pasture\"",
    best: "ได้เยอะสุดจาก",
    moreSources: (n) => `และโปเกม่อนอีก ${n} ตัว`,
    item: "ไอเทม",
    perHour: "ชิ้น/ชม.",
    pieces: (n) => `${n} ชิ้น`,
    perRound: (chance) => `${chance} ต่อรอบ`,
    perRoundShort: "ต่อรอบ",
    onDefeat: (chance, n) => `สู้ชนะ ${chance} · ${n} ชิ้น`,
    notInPasture: "ไม่ตก",
    noPastureNote: "Pasture ใน modpack นี้ปิดไม่ให้ไอเทมนี้ตก ต้องสู้ชนะเท่านั้น",
    none: "ตัวนี้ไม่มีของดรอป",
    fromJobs: "จากงานใน Pasture",
    fromPokemon: (n) => `จากของดรอป (${n})`,
    places: {
      nether: "ใน Nether เฉพาะไบโอมที่มันเกิด",
      end: "ใน The End เฉพาะไบโอมที่มันเกิด",
      paleGarden: "ในไบโอม Pale Garden",
    },
    otherForm: (form) => `ร่าง ${form.replace(/-/g, " ")}`,
    jobsOf: "งานที่ทำได้ใน Pasture",
    noJobs: "ตัวนี้ไม่มีงานที่ทำได้",
    jobKinds: { make: "หาของและผลิตของ", harvest: "เก็บเกี่ยว", help: "ช่วยงาน" },
    needsType: "ธาตุ",
    needsMove: (count) => (count > 1 ? "มีท่าใดท่าหนึ่ง" : "ต้องมีท่า"),
    needsAbility: "อบิลิตี้",
    needsSpecies: "เฉพาะ",
    every: (s) => `ทุก ${s < 120 ? `${s} วินาที` : `${s / 60} นาที`}`,
    noWait: "ทำต่อเนื่อง ไม่ต้องรอ",
    inWater: "ต้องอยู่ในน้ำ",
    lootList: (n) => `ดูของที่ได้ (${n})`,
    notes: (p) => [
      `ความถี่: ดรอปเฉลี่ยตัวละ ${p.perHour} ครั้งต่อชั่วโมง`,
      `ความสนิท: ยิ่งสนิทยิ่งได้มาก สูงสุด ×${1 + p.friendshipBonus} ตัวเลขในหน้านี้คิดที่ 0`,
      `จำนวน: บล็อกละ ${p.slots} ตัว ตัวที่หมดสติไม่ดรอป`,
      `หยุดดรอปเมื่อ: ไม่มีคนอยู่ใกล้ หรือมีของบนพื้น ${p.maxItemsNearby} กองขึ้นไป`,
      `เก็บของ: วางหีบในระยะ ${p.workRadius} บล็อก (สูงต่ำไม่เกิน ${p.workHeight}) ของบนพื้นให้ธาตุพลังจิตช่วยเก็บ`,
      "งานที่ใช้ท่า: ต้องเป็น 1 ใน 4 ท่าที่ใช้อยู่",
    ],
  },
  items: {
    title: "หาไอเทม",
    subtitle: "พิมพ์ชื่อไอเทม แล้วดูวิธีที่ได้ง่ายที่สุดก่อน",
    open: "ดูทุกวิธีหา",
    search: "เฉพาะไอเทม, TM",
    groupLabel: "หมวดไอเทม",
    groups: { battle: "ของถือสู้", evolution: "วิวัฒนาการ", ball: "บอล", care: "ยาและลูกอม", berry: "เบอร์รี่", legendary: "ของตัวในตำนาน", forms: "ร่างพิเศษ", tm: "TM", food: "อาหาร", other: "อื่น ๆ", minecraft: "Minecraft" },
    count: (shown, total) => `แสดง ${shown} จาก ${total} ไอเทม`,
    noResults: "ไม่พบไอเทมที่ค้นหา",
    noResultsHint: "ลองใช้ชื่อภาษาอังกฤษ หรือเปลี่ยนหมวด ของ Minecraft มีเฉพาะชิ้นที่เกี่ยวกับ modpack",
    ways: { craft: "คราฟต์", shop: "ซื้อ", grow: "เก็บและปลูก", mine: "ขุดหรือทุบ", inside: "วางอยู่ในสถานที่", notes: "วิธีหา", chest: "หีบ", dig: "ขุดค้น", trainer: "รางวัลจากเทรนเนอร์", drop: "โปเกม่อนดรอป", raid: "Raid Den", alpha: "โปเกม่อน Alpha", expedition: "ส่งโปเกม่อนสำรวจ (ส่วนเสริม)", fishing: "ตกปลา", gacha: "กาชา" },
    best: "วิธีแนะนำ",
    others: "วิธีอื่น",
    moreWays: (n) => `มีอีก ${n} วิธี`,
    none: "ไม่พบวิธีหาใน modpack",
    stations: { pot: "ทำในหม้อ Campfire Pot", mixer: "ทำใน Mixer", furnace: "เผาในเตา", smithing: "ทำที่ Smithing Table", brewing: "ปรุงที่ Brewing Stand", forge: "หลอมด้วย Stark Forging" },
    stationTable: "คราฟต์ที่โต๊ะคราฟต์",
    craftAnywhere: "คราฟต์ในช่องเก็บของได้ ไม่ต้องใช้โต๊ะ",
    craftFree: "วางช่องไหนก็ได้",
    makes: (n) => `ได้ ${n} ชิ้น`,
    price: (n) => `${n.toLocaleString("en-US")} CobbleDollars`,
    chance: { chest: (c) => `${c} ต่อหีบ`, dig: (c) => `${c} ต่อบล็อก`, trainer: (c) => `${c} ต่อครั้งที่ชนะ`, drop: (c) => `${c} เมื่อสู้ชนะ` },
    unknownChance: "ไม่ทราบโอกาส",
    once: "เฉพาะครั้งแรกที่ชนะ",
    fromLevel: (level) => `โอกาสขึ้นกับเลเวล นี่คือที่ Lv. ${level}`,
    always: "มีแน่นอน",
    topOnly: "แสดง 3 อันดับที่โอกาสสูงสุด",
    wild: { mirage: "เก็บจากต้นที่ขึ้นเองในไบโอม Mirage Isles ซึ่งมาพร้อมภาค Hoenn", any: "เก็บจากต้นที่ขึ้นเองในธรรมชาติ ได้ทุกไบโอม", some: "เก็บจากต้นที่ขึ้นเองในธรรมชาติ เฉพาะไบโอมที่ผลนี้ชอบ", tree: "เก็บจากต้น Apricorn ในธรรมชาติ" },
    cross: (a, b) => `ปลูก ${a} ติดกับ ${b} มีโอกาสได้ผลนี้`,
    plantMore: "ได้มาแล้วปลูกเพิ่มเองได้",
    breakBlock: (blocks) => `ทุบ ${blocks}`,
    gachaNote: "กาชาเป็นส่วนเสริม ไม่ได้มากับ COBBLEVERSE",
    expeditionNote: "มาจาก Cobblemon Expeditions ซึ่งเป็นส่วนเสริม ไม่ได้มากับ COBBLEVERSE",
    allDrops: (n) => `ดูโปเกม่อนทั้งหมดที่ดรอป (${n})`,
    usesTitle: "ใช้ทำอะไร",
    evolution: "ดูตัวที่ใช้วิวัฒนาการ",
    breeding: "ใช้ผสมพันธุ์",
    legendary: "ใช้หาตัวในตำนาน",
    parts: (n) => `เป็นส่วนผสมของ ${n} อย่าง`,
    more: (n) => `และอีก ${n} อย่าง`,
    tmOf: (move) => `สอนท่า ${move}`,
    rules: [
      "โอกาสจากหีบ: ต่อ 1 หีบ คิดจากหีบที่ดีที่สุดของที่นั้น",
      "ลำดับที่แนะนำ: คราฟต์หรือซื้อ → ได้แน่นอน → โอกาสสูงสุด",
      "ของในสถานที่: เก็บได้ครั้งเดียว ถ้าหมดต้องหาที่ใหม่",
      "ราคา: ต่อ 1 ชิ้น",
    ],
  },
  berries: {
    title: "เบอร์รี่",
    subtitle: "เลือกเบอร์รี่ แล้วดูว่าหาได้ที่ไหน ต้องผสมอะไร และปลูกอย่างไรให้คุ้ม",
    open: "วิธีผสมและปลูก",
    search: "ค้นหาเฉพาะเบอร์รี่",
    useLabel: "ใช้ทำอะไร",
    uses: { heal: "ฟื้น HP", status: "แก้สถานะ", pp: "ฟื้น PP", resist: "ลดดาเมจตามธาตุ", battle: "ช่วยตอนสู้", ev: "ลด EV", cook: "ทำอาหาร" },
    count: (n) => `${n} ชนิด`,
    noResults: "ไม่พบเบอร์รี่",
    noResultsHint: "ลองคำอื่น หรือล้างตัวกรอง",
    pickWild: "เก็บจากต้นในธรรมชาติ",
    anyBiome: "ได้ทุกไบโอม",
    buy: (price) => `ซื้อ ${price}`,
    getTitle: "วิธีได้มา",
    getWays: { wild: "เก็บจากป่า", shop: "ซื้อจากร้าน", cross: "ผสมเท่านั้น" },
    crossTitle: (n) => `ผสม ${n} ขั้น`,
    sideBySide: "ปลูก 2 ต้นนี้ติดกัน",
    fromWild: "เก็บในป่า",
    fromShop: "ซื้อได้",
    fromStep: (n) => `จากขั้น ${n}`,
    newBerry: "มีโอกาสได้",
    noMulch: "ไม่ใส่ปุ๋ย",
    withSurprise: "ใส่ Surprise Mulch ทั้งคู่",
    about: (time) => `ราว ${time}`,
    duration: (m) => (m < 60 ? `${m} นาที` : `${Math.floor(m / 60)} ชม.${m % 60 ? ` ${m % 60} นาที` : ""}`),
    otherPairs: (n) => `คู่อื่นที่ผสมได้ (${n})`,
    alsoCross: (n) => `ผสมเองก็ได้ (${n} คู่)`,
    growTitle: "ปลูกให้คุ้ม",
    first: "เก็บครั้งแรก",
    again: "ครั้งต่อไปทุก",
    amount: "ได้ต่อครั้ง (ผล)",
    bestBiomes: (amount) => `ปลูกในไบโอมนี้ได้ ${amount} ผล`,
    mirage: "เฉพาะไบโอม Mirage Isles ซึ่งมาพร้อมภาค Hoenn",
    sameBiomes: "ไบโอมเดียวกับที่เก็บได้ในธรรมชาติ",
    mulchTitle: "เลือกปุ๋ยตามเป้าหมาย",
    goals: { fast: "อยากให้โตเร็ว", more: "อยากได้หลายผล", cross: "อยากผสมให้ติด" },
    growth: (first, again) => `ครั้งแรก ${first} ต่อไปทุก ${again} ใช้ได้ 5 รอบ`,
    rich: (most) => `เพิ่ม 1–2 ผล สูงสุด ${most} ผล ใช้ได้ 5 รอบ`,
    surprise: "โอกาสผสมเพิ่ม 4 เท่า ใช้ได้ 3 รอบ",
    elsewhere: "ปลูกนอกไบโอมข้างบน ใส่ปุ๋ยนี้แทนได้ผลเท่ากัน:",
    usesTitle: "เอาไปใช้อะไร",
    baitTitle: "ใส่ใน Poké Snack หรือ Poké Bait",
    bait: { type: (type) => `โปเกม่อนธาตุ${type}มามากขึ้น`, egg: (group) => `โปเกม่อนกลุ่มไข่ ${group} มามากขึ้น`, ev: (stat) => `โปเกม่อนที่ให้ EV ${stat} มามากขึ้น` },
    crossesInto: (n) => `ผสมต่อเป็นผลอื่น (${n})`,
    rules: [
      "ปลูก: ใช้เบอร์รี่กับดินที่พรวนแล้ว เก็บผลแล้วต้นยังอยู่ และออกผลใหม่ได้เรื่อย ๆ",
      "ผสม: วาง 2 ต้นให้ด้านข้างติดกัน แนวทแยงไม่นับ แยกจากต้นอื่นเพื่อไม่ให้ได้ผลที่ไม่ต้องการ",
      "โอกาสผสม: ต้นละ 12.5% ต่อรอบ ใส่ Surprise Mulch เป็น 50%",
      "ปุ๋ย: ใส่ได้ทีละชนิด และต้องใส่ก่อนต้นออกดอก",
      "เวลา: ต้นโตเมื่อมีผู้เล่นอยู่ใกล้ ถ้าไปไกลจะแทบไม่โต",
      "Bone Meal: ช่วยให้โตขึ้นทีละขั้น แต่ไม่ติดทุกครั้ง",
      "เก็บอัตโนมัติ: โปเกม่อนธาตุพืชใน Pasture Block ช่วยเก็บได้ (ส่วนเสริม Cobbleworkers)",
    ],
  },
  hints: {
    elsewhere: (text, page) => `ไม่มี “${text}” ในหน้า${/^[a-z]/i.test(page) ? ` ${page}` : page} แต่พบในหมวดอื่น กดเพื่อไปดู`,
    also: "ชื่อนี้มีในหมวดอื่นด้วย",
    close: (text) => `ไม่พบ “${text}” หมายถึงชื่อเหล่านี้ไหม`,
    nowhere: (text) => `ไม่พบ “${text}” ทั้งเว็บ ลองตรวจตัวสะกด หรือพิมพ์ให้สั้นลง`,
    hidden: (text, count) => `มี ${count} รายการที่ตรงกับ “${text}” แต่ถูกตัวกรองซ่อนไว้`,
    clearFilters: "ล้างตัวกรอง แล้วดูผลที่ค้นหา",
    inPage: (page) => `ดูในหน้า${/^[a-z]/i.test(page) ? ` ${page}` : page}`,
    openPage: "เปิดหน้านี้",
    searchThis: "ค้นหาชื่อนี้",
    notHere: (text) => `ไม่พบ “${text}” ในหน้านี้`,
    howToFind: "ดูวิธีหา",
  },
  counters: {
    open: "แก้ทางตัวนี้",
    openTeam: "ดูวิธีแก้ทางทีละตัว",
    title: "แก้ทาง",
    subtitle: "เลือกตัวที่สู้ไม่ผ่าน แล้วดูว่าใช้ตัวไหนกับท่าอะไรถึงจะชนะ",
    pick: "อยากชนะตัวไหน",
    clear: "เลือกตัวใหม่",
    acesTitle: "ตัวเด่นของหัวหน้ายิมและแชมเปี้ยน",
    acesHint: "คิดจากท่า ไอเทม และเลเวลที่เทรนเนอร์คนนั้นใช้จริง",
    examples: "ตัวที่คนมักสู้ไม่ผ่าน",
    useTypes: "ใช้ท่าธาตุนี้",
    avoidTypes: "ท่าธาตุนี้ได้ผลน้อย",
    itsAttacks: "มันโจมตีด้วยธาตุนี้",
    noWeakness: "ไม่แพ้ธาตุไหน ใช้ท่าที่แรงที่สุด",
    everythingElse: "ธาตุอื่นทั้งหมด",
    nothing: "ไม่มี",
    watchAbility: "ระวังอบิลิตี้",
    teamTitle: "ในทีมของคุณ ใช้ตัวไหนดี",
    noTeam: "ยังไม่มีทีม จัดทีมไว้แล้วจะบอกได้ว่าตัวไหนสู้ได้ดี",
    noneWins: "ในทีมยังไม่มีตัวที่ได้เปรียบ ลองดูตัวแนะนำด้านล่าง",
    bestTitle: "ตัวแนะนำ",
    limits: { Uncommon: "หาง่าย", "Ultra-Rare": "ทุกตัว ไม่รวมตัวในตำนาน", special: "รวมตัวในตำนาน" },
    beatsIn: (hits) => (hits === 1 ? "ล้มได้ในท่าเดียว" : `ล้มได้ใน ${hits} ท่า`),
    cannotBeat: "ล้มได้ช้ามาก",
    lasts: (hits) => (hits === 1 ? "โดนท่าเดียวก็ล้ม" : `โดน ${hits} ท่าถึงจะล้ม`),
    lastsLong: "ทนได้นานมาก",
    against: (foe) => `สู้กับ ${foe}`,
    ofTrainer: (trainer, pokemon) => `${pokemon} ของ ${trainer}`,
    fightTitle: "สู้กันแล้วเป็นอย่างไร",
    ifSet: (role) => `ถ้าเป็นเซ็ต ${role}`,
    setTitle: "เซ็ตที่ควรใช้",
    noSets: "ยังไม่มีข้อมูลเซ็ตของตัวนี้ในเลเวลนี้",
    noneFound: "ไม่มีตัวที่ได้เปรียบ ลองเลือกกลุ่มที่กว้างขึ้น",
    notes: [
      "คิดอย่างไร: สู้ 1 ต่อ 1 เลเวลเท่ากัน ตัวของเราฝึกตามเซ็ตและ IV เต็ม ไม่รวมสภาพอากาศ การเพิ่มพลัง และการฟื้น HP",
      "ตัวป่า: ใช้เซ็ตที่ตัวนั้นมักใช้ ตัวจริงที่เจออาจมีท่าไม่เหมือนกัน",
    ],
  },
  tera: {
    title: "Tera แล้วเปลี่ยนอะไร",
    lead: "ค่าพลังเท่าเดิม แต่ท่าบางธาตุแรงขึ้น และจุดอ่อนเปลี่ยน",
    power: "ความแรงของท่า",
    moves: (types) => `ท่าธาตุ${types}`,
    hasType: (type) => (type ? `ท่าธาตุ${type} ถ้าตัวนั้นมีธาตุ${type}อยู่แล้ว` : "ท่าธาตุ Tera ถ้าเป็นธาตุเดิมของตัวเอง"),
    lacksType: (type) => (type ? `ท่าธาตุ${type} ถ้าตัวนั้นไม่มีธาตุ${type}` : "ท่าธาตุ Tera ถ้าเป็นธาตุใหม่"),
    ownMoves: "ท่าธาตุเดิมของตัวเอง",
    otherMoves: "ท่าธาตุอื่น",
    same: "เท่าเดิม",
    stellarOnce: "แรงขึ้นธาตุละ 1 ครั้งต่อการต่อสู้ ยกเว้น Terapagos ที่แรงขึ้นทุกครั้ง",
    weakTitle: "จุดอ่อน",
    weakTo: (type) => `เหลือธาตุ${type}ธาตุเดียว จึงแพ้ท่าธาตุ`,
    weakSame: "แพ้ธาตุตามเดิม ไม่เปลี่ยน",
    weakOnly: "เหลือธาตุ Tera ธาตุเดียว จุดอ่อนจึงเปลี่ยนตาม",
    pickTitle: "เลือกธาตุไหนดี",
    pick: "อยากตีแรงสุดให้เลือกธาตุเดิมของตัวเอง อยากแก้จุดอ่อนให้เลือกธาตุอื่น",
    notesTitle: "กติกาการใช้ Tera",
    notes: [
      "ใช้ได้กี่ครั้ง: ทีมละ 1 ตัวต่อการต่อสู้ และเป็นธาตุนั้นไปจนจบ",
      "ใช้คู่กับร่างอื่น: Mega, Z-Move และ Dynamax ใช้ในการต่อสู้เดียวกันได้ แต่ต้องเป็นคนละตัว",
      "ตัวที่ใช้ไม่ได้: ตัวที่ถือ Z-Crystal หรือ Mega Stone ของตัวเอง ตัวที่กำลัง Dynamax และร่าง Primal",
      "ท่าที่พลังน้อย: ท่าธาตุ Tera ที่พลังต่ำกว่า 60 ส่วนใหญ่จะนับเป็น 60",
      "ท่าธาตุเดิม: ยังแรง ×1.5 เหมือนเดิม แม้ Tera เป็นธาตุอื่น",
      "Ogerpon และ Terapagos: สองตัวนี้ค่าพลังเพิ่มขึ้นด้วย",
    ],
  },
  faq: {
    title: "ถาม-ตอบ",
    subtitle: "หาของไม่เจอ หรือไม่แน่ใจว่าอ่านข้อมูลอย่างไร ดูที่นี่",
    searchPlaceholder: "ค้นหาคำถาม",
    open: "ดูคำถามที่พบบ่อย",
    all: "ทั้งหมด",
    groups: { find: "หาให้เจอ", read: "อ่านข้อมูลให้ถูก", site: "ใช้เว็บ" },
    none: "ไม่มีคำถามที่ตรงกัน",
    clear: "ดูทุกคำถาม",
    items: {
      missing: [
        "ไปถูกไบโอมแล้ว ทำไมยังไม่เกิด",
        "ไบโอมถูกอย่างเดียวยังไม่พอ เปิดการ์ดของตัวนั้นในหน้าคลัง แล้วเช็กทีละข้อ",
        "เวลาและอากาศ: บางตัวเกิดเฉพาะกลางคืนหรือตอนฝนตก",
        "ความสูง: บางตัวเกิดเฉพาะใต้ดิน หรือสูงเท่าที่การ์ดบอก",
        "ของใกล้ตัว: บางตัวต้องอยู่ใกล้บล็อกหรือสถานที่ที่กำหนด",
        "โอกาส: ถ้า % ต่ำต้องรอนาน ใช้อาหารช่วยเพิ่มโอกาสได้",
      ],
      where: ["อยากได้โปเกม่อนตัวหนึ่ง เริ่มที่ไหน", "กดค้นหาทั้งเว็บด้านบน พิมพ์ชื่อ แล้วเลือก “เกิดที่ไหน” การ์ดจะบอกไบโอม เวลา และเงื่อนไข"],
      names: [
        "ไม่รู้ชื่อโปเกม่อนหรือไอเทม หาอย่างไร",
        "พิมพ์ชื่อไทยหรือสะกดผิดเล็กน้อยก็หาเจอ ถ้าไม่รู้ชื่อเลย เลือกดูแทนได้",
        "โปเกม่อน: หน้าคลัง กรองด้วยธาตุ ความหายาก หรือ Gen",
        "ตัวที่เห็นแถวนี้: หน้าไบโอม เลือกไบโอมที่อยู่",
        "ไอเทม: หน้าหาไอเทม เลือกตามหมวด",
      ],
      many: ["อยากจับหลายตัวในรอบเดียว ทำอย่างไร", "ใส่ตัวที่อยากได้ในแผนล่า ได้ครั้งละ 12 ตัว แล้วแผนจะบอกว่าไปไบโอมไหนบ้างถึงจะครบโดยไปน้อยที่สุด"],
      item: ["อยากได้ไอเทม หาได้จากไหน", "หน้าหาไอเทมบอกทุกวิธีที่ได้ เช่น คราฟต์ ซื้อ หรือดรอป ถ้าอยากรู้ว่าในสิ่งก่อสร้างมีอะไรให้ดูหน้าสถานที่"],
      next: ["ไม่รู้ว่าต้องทำอะไรต่อในเกม", "ถ้าเพิ่งเริ่ม ทำตามหน้าวันแรกทีละขั้น ถ้าเล่นมาแล้ว หน้าเส้นทางบอกยิมถัดไปและวิธีไป"],
      percent: ["% การเกิดบนการ์ดหมายถึงอะไร", "เป็นโอกาสที่จะเป็นตัวนั้น ทุกครั้งที่มีโปเกม่อนเกิดใกล้คุณ คิดจากจุดและเวลาที่ดีที่สุด เช่น 5% คือเฉลี่ย 1 ใน 20 ตัว ยังไม่รวมผลของอาหาร"],
      pokenav: ["ทำไม % ไม่ตรงกับ PokéNav", "ติ๊ก Apply Bucket Chance ใน PokéNav ก่อน แล้วค่อยเทียบ เลขใน PokéNav คิดจากจุดที่ยืนอยู่ จึงมักต่ำกว่าบนการ์ด"],
      tera: [
        "Tera แล้วเก่งขึ้นอย่างไร",
        "ค่าพลังไม่เพิ่ม แต่ท่าที่ตรงกับธาตุ Tera แรงขึ้น และจุดอ่อนเปลี่ยน",
        "Tera เป็นธาตุเดิม: ท่าธาตุนั้นแรงจาก ×1.5 เป็น ×2",
        "Tera เป็นธาตุใหม่: ท่าธาตุนั้นแรงจาก ×1 เป็น ×1.5 ส่วนท่าธาตุเดิมยังได้ ×1.5",
        "จุดอ่อน: เหลือธาตุ Tera ธาตุเดียว ยกเว้น Stellar ที่จุดอ่อนเหมือนเดิม",
        "ใช้ได้: ทีมละ 1 ตัวต่อการต่อสู้ และห้ามถือ Z-Crystal หรือ Mega Stone ของตัวเอง",
      ],
      forms: ["ร่าง Alolan, Galarian, Hisuian ดูตรงไหน", "อยู่ในกล่อง “ฟอร์มพิเศษ” บนการ์ดของตัวนั้นในหน้าคลัง ส่วน Mega และ Gigantamax อยู่ในหน้าร่างพิเศษ"],
      legend: ["ทำไมตัวในตำนานหลายตัวไม่มี % การเกิด", "เพราะไม่ได้เกิดเองแบบสุ่ม ต้องไปที่เฉพาะหรือใช้ของอัญเชิญ หน้าตัวในตำนานบอกวิธีทีละขั้น"],
      groups: ["“All Forest biomes” หมายถึงอะไร", "ไปไบโอมไหนก็ได้ในกลุ่มนั้น กดที่ชื่อบนการ์ดเพื่อดูว่ามีไบโอมอะไรบ้าง"],
      saved: ["ทีมและความคืบหน้าจะหายไหม", "เก็บไว้ในเบราว์เซอร์ที่ใช้อยู่ เปลี่ยนเครื่องหรือล้างข้อมูลเบราว์เซอร์แล้วจะไม่เห็น ถ้าอยากเก็บหลายทีม ให้กด “บันทึกแผนนี้” ในหน้าจัดเซ็ต ถ้าจะย้ายทุกอย่างไปอีกเครื่อง ให้กด “สำรองหรือย้ายเครื่อง” ในหน้าของฉัน"],
      share: ["ส่งทีมหรือแผนให้เพื่อนอย่างไร", "ในหน้าจัดเซ็ตกด “คัดลอกลิงก์ทีม” ในหน้าแผนล่ากด “คัดลอกลิงก์แผน” แล้วส่งให้เพื่อนได้เลย ของเดิมที่เพื่อนบันทึกไว้จะไม่หาย"],
      server: ["ทำไมในเซิร์ฟเวอร์ที่เล่นไม่เหมือนในเว็บ", "เว็บนี้ใช้ข้อมูลของ COBBLEVERSE แบบดั้งเดิม เซิร์ฟเวอร์ที่ปรับการตั้งค่าหรือเพิ่มม็อดเองจึงอาจต่างไป"],
      wrong: ["เจอข้อมูลผิดหรืออยากเสนอแนะ แจ้งที่ไหน", "กดปุ่มด้านล่าง แล้วบอกว่าเจอที่หน้าไหนและควรเป็นอย่างไร ต้องมีบัญชี GitHub"],
    },
  },
  search: {
    button: "ค้นหาทั้งเว็บ",
    title: "ค้นหาทั้งเว็บ",
    placeholder: "โปเกม่อน ท่า อบิลิตี้ ไอเทม",
    recent: "เพิ่งเปิดดู",
    clearRecent: "ล้างรายการ",
    goalsTitle: "อยากทำอะไร",
    goals: {
      start: "เพิ่งเริ่มเล่น",
      spawns: "หาโปเกม่อน",
      catching: "จับให้ติด",
      fishing: "ตกปลา",
      items: "หาไอเทม",
      money: "หาเงิน",
      builds: "จัดทีมไปสู้",
      training: "ฝึกให้เก่งขึ้น",
      journey: "ดูว่าต้องไปไหนต่อ",
      shiny: "หาตัว Shiny",
    },
    kinds: { pokemon: "โปเกม่อน", move: "ท่า", ability: "อบิลิตี้", item: "ไอเทม", biome: "ไบโอม", biomeGroup: "กลุ่มไบโอม", place: "สถานที่", trainer: "เทรนเนอร์", faq: "คำถาม", fishing: "ตกปลา", page: "หน้าในเว็บ" },
    moveNote: "ตัวที่เรียนได้และวิธีสอน",
    biomeNote: "โปเกม่อนที่เกิดในไบโอมนี้",
    placeNote: "ของข้างในและวิธีไป",
    abilityNote: "ตัวที่มีและวิธีได้",
    fishWater: "ดูว่าตกอะไรได้",
    fishBait: "เหยื่อที่ช่วยเรื่องนี้",
    actions: {
      counters: "วิธีเอาชนะ",
      raid: "ดูใน Raid",
      legendary: "วิธีเจอ",
      spawns: "เกิดที่ไหน",
      catching: "ใช้บอลอะไร",
      fishing: "ไปตกที่ไหน",
      ride: "ขี่ตัวนี้",
      fossils: "ชุบจากฟอสซิล",
      builds: "จัดเซ็ต",
      evolution: "วิวัฒนาการ",
      drops: "ของดรอป",
      shiny: "หา Shiny",
    },
    more: (count) => `ดูอีก ${count} รายการ`,
    found: (count) => `พบ ${count} รายการ`,
    close: (text) => `ไม่มีชื่อ "${text}" ที่ใกล้เคียงคือ`,
    none: (text) => `ไม่พบ "${text}" ลองเลือกดูจากหน้าเหล่านี้`,
  },
  biomesPage: {
    monsTab: "โปเกม่อน",
    specialTab: "มีเงื่อนไข",
    onlyWhen: "เกิดเมื่อมีเงื่อนไขนี้",
    notListed: "ไม่พบว่าเกิดตามปกติในไบโอมนี้",
    tryAt: "ลองหาที่",
    title: "ไบโอม",
    subtitle: "เลือกไบโอมที่อยู่ตอนนี้ แล้วดูว่าแถวนี้มีโปเกม่อนอะไรบ้าง",
    searchPlaceholder: "ค้นหาเฉพาะไบโอม",
    count: (count) => `${count} ไบโอม`,
    open: (biome) => `ดูโปเกม่อนใน ${biome}`,
    except: "ยกเว้น",
    hoenn: "มาพร้อม Hoenn",
    sameSpawns: "ไบโอมเหล่านี้มีโปเกม่อนเหมือนกัน",
    timeTitle: "เวลา",
    spotTitle: "คุณอยู่ตรงไหน",
    spots: { land: "พื้นดิน", water: "ในน้ำ", cave: "ใต้ดิน", fishing: "ตกปลา" },
    stars: "เด่นของที่นี่",
    starsHint: "หาที่นี่ง่ายกว่าไบโอมอื่นส่วนใหญ่",
    common: "เจอบ่อย",
    rare: "หายาก",
    more: (count) => `ดูอีก ${count} ตัว`,
    fewer: "ย่อ",
    empty: "ไม่มีโปเกม่อนในจุดนี้ช่วงเวลานี้ ลองเปลี่ยนเวลาหรือจุดที่อยู่",
    specialHint: "เช่น ฝนตก ใกล้ดอกไม้ หรืออยู่ในสิ่งก่อสร้าง",
    needs: { lure: "ตกปลาด้วยเบ็ดที่มี Lure", other: "ความสูง ความลึก หรือแสงเฉพาะจุด" },
    morePlaces: (count) => `ดูอีก ${count} แห่ง`,
    notes: [
      "โอกาส: ต่อการเกิด 1 ครั้งในจุดแบบนั้น ตอนอากาศแจ่มใสและไม่ใช้อาหาร",
      "ในน้ำ: ผิวน้ำ ใต้น้ำ และพื้นใต้น้ำคิดโอกาสแยกกัน",
      "Alpha: เจอได้ในเกือบทุกไบโอม จึงไม่ได้แยกไว้ในรายชื่อ",
      "ไบโอมที่มาพร้อม Hoenn: จะมีหลังเปิดภาค Hoenn และเกิดเฉพาะพื้นที่ที่ยังไม่เคยไป",
    ],
  },
  placesPage: {
    shopTab: "ร้านค้า",
    monsTab: "โปเกม่อน",
    notInKind: "แบบนี้ไม่มี ลองเลือกแบบอื่น",
    notInKindShort: "ไม่มี",
    notListed: "ไม่มีข้อมูลของชิ้นนี้ในสถานที่นี้",
    title: "สถานที่",
    subtitle: "เลือกพื้นที่หรือของที่อยากได้ แล้วดูว่าควรไปที่ไหน ข้างในมีอะไร และไปอย่างไร",
    searchPlaceholder: "ค้นหาเฉพาะสถานที่",
    areaTitle: "พื้นที่",
    areas: { plains: "ทุ่งหญ้า", forest: "ป่า", desert: "ทะเลทราย", snow: "หิมะ", mountain: "ภูเขา", ocean: "ทะเล", cave: "ใต้ดิน", nether: "Nether", end: "End" },
    wantTitle: "อยากได้อะไร",
    wants: { evolution: "ของวิวัฒนาการ", ball: "บอล", battle: "ของใช้สู้", care: "ยา ลูกอม อาหาร", berry: "เบอร์รี่", forms: "ของร่างพิเศษ", legendary: "ของตัวในตำนาน", tm: "TM", minecraft: "ของ Minecraft" },
    count: (count) => `${count} สถานที่`,
    sorted: "เรียงจากโอกาสสูงสุด",
    none: "ไม่พบสถานที่ที่ตรงกับที่เลือก ลองล้างตัวกรอง",
    types: { world: "พบได้หลายแห่ง", special: "สถานที่พิเศษ", gym: "ยิม", league: "ลีก" },
    everywhere: "เกือบทุกไบโอมใน Overworld",
    moreBiomes: (count) => `+${count} ไบโอม`,
    fewer: "ย่อ",
    lying: "วางอยู่",
    mine: (blocks) => `ขุด ${blocks}`,
    kindTitle: "เลือกแบบ",
    howTitle: "ไปอย่างไร",
    biome: "ไบโอม",
    under: "อยู่ใต้ดินของ",
    apart: (blocks) => `ห่างกันเฉลี่ย ${blocks} บล็อก`,
    mapTitle: "ตัวช่วยนำทาง",
    how: { cartographer: "ซื้อแผนที่จากชาวบ้าน Cartographer", trader: "ซื้อแผนที่จาก Wandering Trader", eye: "ขว้าง Eye of Ender แล้วเดินตาม" },
    mapsIn: "มีแผนที่ในหีบของ",
    sameKind: "สถานที่แบบเดียวกัน",
    noMap: "ไม่มีแผนที่หรือไอเทมนำทาง ต้องเดินสำรวจในไบโอมนี้",
    legend: (name) => `วิธีเจอ ${name}`,
    journey: (region) => `ดูเส้นทาง ${region}`,
    lootTitle: "ของข้างใน",
    dig: "ขุดด้วยแปรง",
    tms: (count, chance) => `TM แบบสุ่ม ${count} แบบ โอกาสได้อย่างน้อย 1 แผ่น ${chance}`,
    moreItems: (count) => `ของอื่น ๆ อีก ${count} อย่าง`,
    only: "เฉพาะที่นี่",
    moreMons: (count) => `ดูอีก ${count} ตัว`,
    notes: [
      "โอกาส: คิดต่อ 1 หีบหรือ 1 จุดขุดที่ดีที่สุดของสถานที่นั้น อาคารแต่ละแบบมีหีบไม่เหมือนกัน ของที่ขึ้น 100% จึงอาจมีแค่ในบางแบบ",
      "วางอยู่: เป็นของที่อยู่ในตัวอาคาร เช่น ในหีบที่จัดไว้แล้วหรือบนชั้น เมืองแต่ละแห่งมีอาคารไม่เหมือนกัน",
      "ภาคที่ยังไม่เปิด: สถานที่ของ Johto, Hoenn และ Sinnoh จะเกิดหลังเปิดภาคนั้น และเกิดเฉพาะพื้นที่ที่ยังไม่เคยไป",
      "ไบโอมของ Terralith: มาพร้อมภาค Hoenn เช่น Mirage Isles และ Sakura Grove",
    ],
  },
  ridePage: {
    title: "ขี่โปเกม่อน",
    subtitle: "เลือกว่าอยากบิน วิ่ง หรือว่ายน้ำ แล้วดูว่าตัวไหนเร็วและหาง่าย",
    waysTitle: "อยากขี่แบบไหน (เลือกได้หลายแบบ)",
    ways: { air: "บิน", land: "บนบก", water: "ในน้ำ" },
    styles: { bird: "Bird", hover: "Hover", jet: "Jet", rocket: "Rocket", boat: "Boat", dolphin: "Dolphin", submarine: "Submarine" },
    stats: { speed: "ความเร็ว", accel: "อัตราเร่ง", skill: "การควบคุม", jump: "กระโดด" },
    easy: "หาง่าย",
    group: "นั่งได้หลายคน",
    starters: "ตัวแนะนำให้เริ่ม",
    startersHint: "ตัวที่เร็วที่สุดในกลุ่มที่หาไม่ยาก กดเพื่อดูรายละเอียด",
    searchPlaceholder: "ค้นหาโปเกม่อนที่ขี่ได้",
    count: (count) => `ขี่ได้ ${count} ตัว`,
    none: "ไม่มีตัวที่ตรงกับที่เลือก ลองเลือกให้น้อยลง",
    fastest: "เรียงเร็วสุดก่อน",
    seats: "จำนวนที่นั่ง",
    seatCount: (count) => (count === 1 ? "นั่งได้คนเดียว" : `นั่งได้ ${count} คน`),
    forms: "ร่าง",
    normal: "ร่างปกติ",
    upTo: (most) => `สูงสุด ${most}`,
    cannot: "ร่างนี้ขี่ไม่ได้",
    juiceTitle: "เพิ่มความเร็วและค่าอื่น",
    juiceHint: "ให้โปเกม่อนดื่ม Aprijuice เลือกค่าที่อยากเพิ่มเพื่อดูสูตร",
    cook: "ใส่ใน Campfire Pot",
    flavours: { sweet: "หวาน (Sweet)", spicy: "เผ็ด (Spicy)", dry: "ฝาด (Dry)", bitter: "ขม (Bitter)" },
    season: (count, flavour) => `เพิ่มเบอร์รี่รส${flavour} ชนิดเดียวกัน ${count} ลูกในช่องเครื่องปรุง`,
    buy: (price) => `ซื้อได้ ลูกละ ${price.toLocaleString("en-US")}`,
    wild: "พบในธรรมชาติ",
    cups: (count) => `เต็มใน ${count} แก้ว`,
    full: "ค่านี้เต็มอยู่แล้ว เพิ่มไม่ได้",
    toSpawns: "ดูที่เกิด",
    toCatching: "ดูโอกาสจับ",
    notes: [
      "การขี่: ไม่ต้องใช้อานและไม่จำกัดเลเวล แต่ต้องเป็นตัวของเราเอง และขี่ระหว่างต่อสู้ไม่ได้",
      "นั่งหลายคน: เจ้าของขึ้นก่อน แล้วเพื่อนจึงขึ้นตามได้",
      "ความอึด: ไม่มีวันหมดใน modpack นี้ แต่บางเซิร์ฟเวอร์อาจตั้งไว้ต่างกัน",
      "ระหว่างบิน: ลงกลางอากาศไม่ได้ ต้องร่อนลงพื้นก่อน",
      "ค่าสูงสุด: แต่ละตัวเพิ่มได้ไม่เท่ากัน และ Aprijuice ไม่ทำให้ค่าต่ำกว่าตอนเริ่มต้น",
    ],
  },
  upgrade: {
    editTeam: "แก้ทีมในหน้าจัดเซ็ต",
    startTeam: "ไปจัดทีม",
    editSet: "แก้เซ็ตนี้",
    addAndEdit: "เพิ่มเข้าทีมแล้วแก้เซ็ต",
    pickTitle: "โปเกม่อนของคุณ",
    pickHint: "เลือกแล้วจะบอกว่าควรเปลี่ยนเป็นอะไร หรือข้ามไปเลือกเองด้านล่างก็ได้",
    setTitle: "เซ็ตนี้แนะนำ กดเรื่องที่ยังไม่ตรง",
    title: "อัปเกรดโปเกม่อน",
    subtitle: "ปรับตัวที่มีอยู่ให้เก่งขึ้น ดูว่าต้องใช้อะไร กี่ชิ้น และหาจากไหน",
    goalsTitle: "อยากแก้อะไร?",
    goals: {
      nature: ["นิสัย", "เพิ่มค่าหนึ่ง ลดอีกค่า"],
      iv: ["IV", "ให้เต็ม 31 หรือเหลือ 0"],
      ability: ["อบิลิตี้", "สลับ หรือใช้แบบซ่อน"],
      tera: ["ธาตุ Tera", "เลือกธาตุตอน Tera"],
      dynamax: ["Dynamax Level", "ให้ HP เยอะขึ้นตอนร่างใหญ่"],
      gmax: ["Gigantamax", "ให้แปลงร่างพิเศษได้"],
    },
    clear: "เริ่มใหม่",
    raise: "อยากเพิ่มค่าไหน",
    lower: "ยอมลดค่าไหน",
    neutral: "ไม่เพิ่มไม่ลด",
    ivStat: "แก้ค่าไหน",
    allStats: "ทั้ง 6 ค่า",
    ivValue: "ให้เป็นเท่าไร",
    ivMax: "31 (สูงสุด)",
    ivZero: "0 (ต่ำสุด)",
    abilityTitle: "อยากได้อบิลิตี้แบบไหน",
    abilities: { other: "แบบธรรมดาอีกอัน", hidden: "แบบซ่อน", back: "จากแบบซ่อน กลับเป็นธรรมดา" },
    teraTitle: "อยากให้เป็นธาตุไหน",
    gmaxTitle: "ใช้กับตัวไหน",
    gmaxMost: "ตัวอื่นทั้งหมด",
    gmaxList: "ดูว่าตัวไหนมีร่าง Gigantamax",
    pickMore: "เลือกด้านบนก่อน แล้วจะบอกว่าต้องใช้อะไร",
    useThis: "ใช้",
    resultTitle: "ผลที่ได้",
    whereTitle: "หาจากไหน",
    battleTitle: "ตอนสู้ต้องมี",
    natureResult: (nature, up, down) => `ค่าพลังเป็นแบบนิสัย ${nature}: ${up} +10% และ${/^[A-Z]/.test(down) ? " " : ""}${down} −10%`,
    natureNone: "ค่าพลังเป็นแบบนิสัย Serious: ไม่มีค่าไหนเพิ่มหรือลด",
    ivResult: (stat, value) => (stat ? `IV ของ${/^[A-Z]/.test(stat) ? " " : ""}${stat}เป็น ${value}` : `IV ทั้ง 6 ค่าเป็น ${value}`),
    abilityResults: {
      other: "สลับไปเป็นอบิลิตี้ธรรมดาอีกอัน",
      hidden: "เปลี่ยนเป็นอบิลิตี้ซ่อน",
      back: "เปลี่ยนจากอบิลิตี้ซ่อนกลับเป็นแบบธรรมดา",
    },
    teraResult: (type) => `ธาตุ Tera เปลี่ยนเป็น${type === "Stellar" ? " " : "ธาตุ"}${type}`,
    dynamaxResult: `ชิ้นละ 1 เลเวล ใช้ ${DYNAMAX_LEVELS} ชิ้นจาก 0 จนเต็ม`,
    gmaxResult: "ตอน Dynamax จะกลายเป็นร่าง Gigantamax",
    tips: {
      nature: ["ใช้ได้ทุกเลเวล และเปลี่ยนใหม่ได้เรื่อย ๆ"],
      iv: ["ใช้ได้ทุกเลเวล แต่ใช้ระหว่างสู้ไม่ได้", "ไม่ส่งต่อถึงลูก ถ้าจะผสมพันธุ์ต้องใช้ตัวที่ IV สูงมาแต่เกิด"],
      ability: ["Ability Capsule ใช้ได้กับตัวที่มีอบิลิตี้ธรรมดา 2 แบบ", "Ability Patch ใช้ได้กับตัวที่มีอบิลิตี้ซ่อน"],
      tera: ["ต้องเป็น Shard ธาตุเดียวกันครบทุกชิ้น", "Ogerpon กับ Terapagos เปลี่ยนไม่ได้"],
      dynamax: [`Dynamax ได้เมื่อสู้ห่างจาก Power Spot ไม่เกิน ${POWER_SPOT_RANGE} บล็อก`, "Zacian, Zamazenta และ Eternatus ใช้ Dynamax ไม่ได้"],
      gmax: ["อย่าป้อนซ้ำ: กินอีกครั้งจะกลับเป็นแบบเดิม", `แปลงร่างได้เมื่อสู้ห่างจาก Power Spot ไม่เกิน ${POWER_SPOT_RANGE} บล็อก`],
    },
    moreTitle: "อยากเก่งขึ้นแบบอื่น",
    toEv: "ฝึก EV: ดูว่าต้องล้มกี่ตัว หรือใช้ไอเทมอะไร",
    toLevel: "เพิ่มเลเวล: ดูว่าต้องใช้ลูกอมกี่เม็ด",
  },
  fossilsPage: {
    title: "ชุบฟอสซิล",
    subtitle: "ดูว่าฟอสซิลที่มีชุบได้ตัวไหน ไปขุดที่ไหน และใช้เครื่องอย่างไร",
    viewPokemon: "ชุบได้ตัวไหน",
    viewMachine: "วิธีใช้เครื่อง",
    pickTitle: "มีฟอสซิลชิ้นไหนอยู่ (เลือกได้หลายชิ้น)",
    clear: "ล้างที่เลือก",
    found: (count) => `ใช้ฟอสซิลที่เลือก ${count} ตัว`,
    ready: "ของครบ",
    kinds: {
      single: ["ใช้ฟอสซิลชิ้นเดียว", "ใส่ 1 ชิ้นก็ชุบได้เลย"],
      pair: ["ใช้ฟอสซิล 2 ชิ้นรวมกัน", "ฟอสซิลภาค Galar จับคู่ต่างกัน ได้ตัวต่างกัน"],
      special: ["ตัวพิเศษของ COBBLEVERSE", "ใช้ของหายากแทนฟอสซิลทั่วไป"],
    },
    ivs: (count) => `IV เต็มอย่างน้อย ${count} ค่า`,
    versions: "แบบที่อยากได้",
    normal: "ปกติ",
    shinySure: "Shiny แน่นอน",
    need: (count) => (count === 1 ? "ต้องใช้" : `ต้องใช้ทั้ง ${count} ชิ้น`),
    allWays: "ดูวิธีได้ทั้งหมด",
    digAt: "ขุดที่ไหน",
    sure: "มีแน่ 1 ชิ้น",
    perhaps: "อาจมี",
    maybeAt: "มีโอกาสน้อยที่:",
    lastWarning: (fossil) => `ใส่ของให้ครบก่อนเติมวัสดุ เพราะ ${fossil} ชิ้นเดียวก็ชุบเป็นตัวอื่นได้ ถ้าเครื่องเต็มอยู่แล้วจะเริ่มทันที`,
    toMachine: "ดูวิธีใช้เครื่อง",
    toSpawns: "ดูในคลังโปเกม่อน",
    toLegendary: "ดูในหน้าตัวในตำนาน",
    minutes: (count) => `${count} นาที`,
    minutesNote: "ต่อการชุบ",
    oneIn: (count) => `1 ใน ${count}`,
    steps: {
      build: ["วางเครื่อง", "วาง Data Monitor บน Fossil Analyzer แล้ววาง Restoration Tank ติดด้านข้าง กดที่บล็อกเพื่อดูสูตร"],
      fossil: ["ใส่ฟอสซิล", "ถือฟอสซิลแล้วคลิกขวาที่เครื่อง ถ้าใส่ผิด ใช้มือเปล่าคลิกขวาเพื่อเอาออก"],
      fill: ["เติมวัสดุให้เต็ม", "ถือของแล้วคลิกขวาที่เครื่อง เลือกแค่อย่างเดียวก็เต็มได้ หรือจะผสมกันก็ได้"],
      take: ["รอแล้วรับโปเกม่อน", "เมื่อชุบเสร็จ ถือ Poké Ball แล้วคลิกขวาที่เครื่อง ตัวที่ได้จะอยู่ในบอลลูกนั้น"],
    },
    ownerNote: (minutes) => [`รับภายใน ${minutes} นาที`, "ช่วงนี้มีแค่คนที่ใส่ฟอสซิลรับได้ หลังจากนั้นใครก็รับได้"],
    breakNotes: [
      ["ทุบเครื่องระหว่างชุบ", "ได้ฟอสซิลคืน แต่เสียวัสดุที่เติมไว้"],
      ["ทุบเครื่องหลังชุบเสร็จ", "โปเกม่อนจะออกมาอยู่ข้างนอก ไม่ได้เข้าทีม"],
    ],
    notes: [
      "วิธีขุด: ใช้ Brush ปัดที่ Suspicious Sand หรือ Suspicious Gravel ถ้าทุบบล็อก ของข้างในจะหาย",
      "วัสดุอื่นที่ใส่ได้: อาหาร พืช เนื้อ และปลาเกือบทุกชนิด ของที่ได้แต้มน้อย เช่น เมล็ดพืช ต้องใส่หลายชิ้น",
      "ใช้ Hopper: ใส่ฟอสซิลและวัสดุแทนมือได้ แต่ Genesect ต้องใส่ชิ้นที่ 3 ด้วยมือ",
    ],
  },
  welcome: {
    label: "ช่วยแนะนำหน้า",
    reopen: "ไม่รู้จะเริ่มตรงไหน ให้ช่วยแนะนำหน้า",
    step: (n, total) => `คำถาม ${n} จาก ${total}`,
    back: "ย้อนกลับ",
    skip: "ข้าม",
    questions: { first: "คุณเล่น COBBLEVERSE มาแค่ไหนแล้ว?", new: "เลือกตัวเริ่มต้นหรือยัง?", playing: "วันนี้อยากทำอะไร?", beaten: "ชนะถึงใครแล้ว?" },
    beatenHint: "เลือกคนล่าสุดที่ชนะ คนก่อนหน้าจะนับว่าชนะแล้วด้วย",
    beatenNone: "ยังไม่ชนะใคร",
    levels: {
      new: ["มือใหม่", "เพิ่งเริ่ม หรือยังไม่ได้เข้าเกม"],
      playing: ["เล่นอยู่แล้ว", "รู้พื้นฐานแล้ว อยากหาข้อมูล"],
    },
    answers: {
      choose: ["ยังไม่ได้เลือก", "ช่วยดูว่าตัวไหนผ่านยิมง่าย"],
      chosen: ["เลือกแล้ว", "บอกหน่อยว่าทำอะไรต่อ"],
      journey: ["ไปสู้ยิมถัดไป", "ดูทางไปและของรางวัล"],
      builds: ["จัดทีม", "ท่า ของถือ และทีม"],
      spawns: ["หาโปเกม่อน", "เกิดที่ไหน เมื่อไร"],
      items: ["หาไอเทม", "ได้จากไหน ซื้อที่ไหน"],
    },
  },
  stars: {
    star: "ติดดาวไว้",
    remove: "เอาดาวออก",
    added: "เก็บไว้ในหน้าของฉันแล้ว",
    removed: "เอาดาวออกแล้ว",
    removedName: (name) => `เอาดาวออกจาก ${name} แล้ว`,
    full: (most) => `ติดดาวได้ ${most} อย่าง เอาอันเก่าออกก่อน`,
    pokemon: "โปเกม่อนติดดาว",
    items: "ไอเทมติดดาว",
    noPokemon: "ยังไม่มีโปเกม่อนที่ติดดาว",
    noItems: "ยังไม่มีไอเทมที่ติดดาว",
    how: "กดปุ่มดาวบนการ์ดหรือในหน้าต่างรายละเอียด",
    findPokemon: "ไปหาโปเกม่อน",
    findItems: "ไปหาไอเทม",
  },
  backup: {
    open: "สำรองหรือย้ายเครื่อง",
    title: "สำรองหรือย้ายเครื่อง",
    hint: "คัดลอกทุกอย่างเป็นลิงก์ แล้วเปิดในอีกเครื่อง",
    copyTab: "คัดลอกจากเครื่องนี้",
    pasteTab: "วางในเครื่องนี้",
    team: "ตัวในทีมที่จัดอยู่",
    beaten: "เทรนเนอร์ที่ชนะแล้ว",
    copy: "คัดลอกลิงก์",
    copied: "คัดลอกแล้ว",
    copyHint: "ส่งลิงก์ให้ตัวเอง แล้วเปิดในอีกเครื่อง เว็บจะถามก่อนนำเข้า",
    copyFailed: "คัดลอกให้ไม่ได้ กดค้างที่ลิงก์ด้านล่างแล้วเลือกคัดลอกเอง",
    text: "ลิงก์สำรอง",
    once: "สองเครื่องไม่ได้เชื่อมกัน ถ้าแก้อะไรเพิ่ม ให้คัดลอกใหม่อีกครั้ง คนที่มีลิงก์นี้จะเห็นข้อมูลของคุณ",
    nothing: "เครื่องนี้ยังไม่มีอะไรให้คัดลอก",
    placeholder: "วางลิงก์จากอีกเครื่องที่นี่",
    found: "ในลิงก์นี้มี",
    bad: {
      none: "ไม่ใช่ลิงก์สำรองของเว็บนี้",
      cut: "ลิงก์ไม่ครบหรือถูกแก้ ลองคัดลอกใหม่ทั้งหมดแล้ววางที่นี่",
    },
    restore: "นำเข้าเครื่องนี้",
    join: "รวมกับของเดิม",
    joinHint: "ของในเครื่องนี้อยู่ครบ ส่วนยิมใช้ความคืบหน้าของเครื่องที่ชนะมากกว่า",
    replace: "แทนที่ของเดิมทั้งหมด",
    replaceHint: "เครื่องนี้จะมีแค่สิ่งที่อยู่ในลิงก์",
    long: (size) => `ลิงก์ยาว ${size.toLocaleString("en-US")} ตัวอักษร ส่งใน Discord ข้อความเดียวไม่ได้ ใช้อีเมลหรือโน้ตแทน`,
    incoming: "นำเข้าจากอีกเครื่อง",
    incomingHint: "ถ้าเปิดจากในแอปแชต ให้เปิดลิงก์ในเบราว์เซอร์ที่ใช้เข้าเว็บนี้ประจำ เพราะข้อมูลเก็บแยกกัน",
    done: "นำเข้าเรียบร้อยแล้ว",
    doneLeft: (n) => `นำเข้าแล้ว แต่มี ${n} อย่างที่ใส่ไม่พอ`,
  },
  mine: {
    settings: "ตั้งค่า",
    recent: "หน้าที่เพิ่งเปิด",
    modeHint: "เลือกให้ตรงกับเซิร์ฟเวอร์ที่เล่น ใช้กับหน้าเส้นทาง แก้ทาง และแผนสู้ยิม",
    language: "ภาษา",
    data: "ข้อมูลของฉัน",
    dataHint: "เก็บไว้ในเบราว์เซอร์นี้เท่านั้น ล้างข้อมูลเบราว์เซอร์แล้วจะหาย",
    clear: "ล้างข้อมูลในเครื่องนี้",
    clearTitle: "ล้างข้อมูลในเครื่องนี้?",
    clearHint: "แผนสู้ยิม ดาว ทีม ยิมที่ชนะแล้ว แผนล่า ตะกร้า และหน้าที่เพิ่งเปิดจะหายไป กดย้อนกลับได้จนกว่าจะออกจากหน้านี้",
    clearNow: "ล้างทั้งหมด",
    cleared: "ล้างข้อมูลแล้ว",
    nothing: "ยังไม่มีข้อมูลให้ล้าง",
  },
  plans: {
    team: "ทีมที่จัดอยู่",
    teamCount: (n, most) => `มี ${n}/${most} ตัว`,
    noTeam: "ยังไม่มีทีม",
    noTeamHint: "เลือกตัวที่ใช้ แล้วดูเซ็ตที่แนะนำ",
    keptLabel: "สิ่งที่เก็บไว้",
    battlesHint: "เปิดแผนเพื่อดูว่าใครควรสู้กับใคร",
    title: "ของฉัน",
    subtitle: "สิ่งที่ทำค้างไว้ ทีมที่จัดไว้สู้ และสิ่งที่ติดดาว เก็บไว้ในเบราว์เซอร์นี้",
    ongoing: "ทำค้างไว้",
    battles: "แผนสู้ยิม",
    build: "ไปจัดทีม",
    keep: "บันทึกแผนนี้",
    keepHint: "เก็บทีมนี้ไว้คู่กับคู่ต่อสู้ กลับมาเปิดได้ทุกเมื่อ",
    keepTeamHint: "เก็บทีมนี้ไว้ แล้วจัดทีมใหม่ได้โดยทีมเดิมไม่หาย",
    kept: (name) => `บันทึกไว้แล้วใน “${name}”`,
    changed: (name) => `มีการแก้จาก “${name}” ที่ยังไม่ได้บันทึก`,
    keepChanges: "บันทึกการแก้ไข",
    keepNew: "บันทึกเป็นแผนใหม่",
    see: "ดูแผนที่เก็บไว้",
    full: (most) => `เก็บได้ ${most} แผน ลบแผนที่ไม่ใช้ก่อนเพื่อบันทึกเพิ่ม`,
    against: (trainer) => `ทีมสู้ ${trainer}`,
    anyone: "ทีมทั่วไป",
    noTrainer: "ยังไม่ได้เลือกคู่ต่อสู้",
    level: (level) => `คิดที่ Lv. ${level}`,
    states: { next: "คนถัดไป", beaten: "ชนะแล้ว" },
    open: "เปิดแผน",
    name: "ชื่อแผน",
    rename: "เปลี่ยนชื่อ",
    keepName: "บันทึกชื่อ",
    remove: "ลบแผน",
    removed: (name) => `ลบ “${name}” แล้ว`,
    unsaved: "ทีมที่จัดอยู่ยังไม่ได้บันทึก",
    empty: "ยังไม่มีแผนที่บันทึกไว้",
    emptyHint: "จัดทีมและเลือกคู่ต่อสู้ แล้วกด “บันทึกแผนนี้”",
    replaceTitle: "ทีมที่จัดอยู่ยังไม่ได้บันทึก",
    replaceHint: (name) => `ถ้าเปิด “${name}” ทีมนี้จะถูกแทนที่`,
    keepFirst: "บันทึกทีมนี้ก่อน แล้วเปิด",
    replace: "เปิดเลย ไม่บันทึก",
    cancel: "ยกเลิก",
    noJourney: "ยังไม่ได้เริ่ม",
    noJourneyHint: "ติ๊กยิมที่ชนะแล้ว เพื่อดูว่าใครเป็นคนถัดไป",
    journeyDone: "ชนะครบแล้ว",
    noHunt: "ยังไม่มีตัวที่จะล่า",
    noHuntHint: (most) => `เลือกได้ถึง ${most} ตัว แล้วดูว่าต้องไปที่ไหน`,
    huntLeft: (n) => `เหลืออีก ${n} ตัว`,
    huntDone: "จับครบแล้ว",
    huntCount: (got, all) => `จับแล้ว ${got}/${all} ตัว`,
    noBasket: "ตะกร้าว่าง",
    noBasketHint: "ใส่ของที่อยากซื้อ แล้วดูว่าต้องใช้เงินเท่าไร",
    basketKinds: (n) => `ของที่จะซื้อ ${n} อย่าง`,
    basketPieces: (n) => `รวม ${n.toLocaleString("en-US")} ชิ้น`,
  },
  resume: {
    title: "เล่นต่อจากเดิม",
    nextGym: (name) => `ยิมถัดไป: ${name}`,
    nextTrainer: (name, role) => `คนถัดไป: ${name} (${role})`,
    nextStep: (title) => `ขั้นถัดไป: ${title}`,
    cap: (level) => `เพดาน Lv. ${level}`,
    way: "ดูทางไป",
    team: "จัดทีมไปสู้",
    beaten: "ชนะแล้ว",
    allSteps: "ดูทุกขั้น",
    stepDone: "ทำแล้ว",
    undo: "กดผิด",
    hide: "ซ่อนจนกว่าจะมีความคืบหน้าใหม่",
  },
  start: {
    title: "เริ่มเล่นวันแรก",
    subtitle: "ตั้งแต่เข้าเกมครั้งแรกจนพร้อมสู้ยิมแรก",
    kitTitle: "ของฟรีที่ได้",
    kitHint: "ได้ทันทีที่เลือกตัวเริ่มต้น",
    kit: {
      iron_backpack: ["Iron Backpack", "กระเป๋าสะพายไว้เก็บของเพิ่ม"],
      pokedex_red: ["Pokédex", "ส่องดูข้อมูลโปเกม่อน"],
      poke_ball: ["Poké Ball", "ไว้จับโปเกม่อน"],
      oran_berry: ["Oran Berry", "ฟื้น HP เล็กน้อย"],
      trainer_card: ["Trainer Card", "ดูเพดานเลเวล และทำให้เทรนเนอร์เกิด"],
      written_book: ["Guidebook", "คู่มือของ COBBLEVERSE"],
      map: ["แผนที่ยิมแรก", "พาไปหา Brock"],
    },
    pickTitle: "เลือกตัวเริ่มต้น",
    pickHint: "แถบบอกว่าผ่าน 4 ยิมแรกได้ง่ายแค่ไหน กดการ์ดเพื่อดูว่าต้องระวังอะไร",
    easiest: "ผ่านง่ายสุด",
    ease: { easy: "ผ่านง่าย", medium: "ปานกลาง", hard: "ต้องมีตัวช่วย" },
    gymsLabel: "ชนะได้กี่ตัวในแต่ละยิม",
    beats: (gym, n, team) => `${gym}: ชนะ ${n} จาก ${team} ตัว`,
    region: (name) => `กลุ่ม ${name}`,
    line: "ร่างต่อไป",
    atLevel: (level) => `Lv. ${level}`,
    byFriendship: "สนิทกัน",
    noLine: "พัฒนาร่างได้หลายแบบ ส่วนใหญ่ใช้หิน ดูวิธีได้ที่หน้าวิวัฒนาการ",
    gymsTitle: "สู้ 4 ยิมแรก",
    gymsHint: "ถ้าใช้ตัวนี้ตัวเดียว ไม่ฟื้น HP",
    by: (name, cap) => `${name} Lv. ${cap}`,
    move: "ท่าที่ดีที่สุด",
    stop: "แพ้ให้กับ",
    helpers: "ตัวช่วยที่จับได้ง่าย",
    watch: (gyms) => `เตรียมตัวช่วยไว้สู้ ${gyms}`,
    watchNone: "ผ่านได้ดีทั้ง 4 ยิม",
    more: "ดูต่อ",
    openSpawn: "ค่าพลังและท่า",
    openBuilds: "จัดเซ็ต",
    openEvolution: "วิวัฒนาการ",
    stepsTitle: "ทำอะไรต่อ",
    stepsDone: (done, total) => `ทำแล้ว ${done} จาก ${total}`,
    reset: "เริ่มนับใหม่",
    saved: "จำไว้ในเครื่องนี้",
    steps: {
      pick: ["เลือกตัวเริ่มต้น", "กด C เพื่อเปิดหน้าเลือก แล้วของฟรีจะมาเอง", "ดูตัวเริ่มต้น"],
      carry: ["พก Trainer Card ไว้ตลอด", "ถ้าไม่มีในช่องเก็บของ เทรนเนอร์จะไม่เกิดรอบตัวคุณ", "ดูเทรนเนอร์"],
      balls: ["ทำ Poké Ball เพิ่ม", "Red Apricorn 4 + Copper Ingot 1 ได้ 4 ลูก", "ดู Poké Ball"],
      catch: ["จับเพื่อน 2–3 ตัว", "เลือกตัวที่ช่วยในยิมที่ตัวเริ่มต้นแพ้", "ดูตัวที่ควรจับ"],
      village: ["หาหมู่บ้าน", "ใช้ Healing Machine ใน Poké Center ฟื้นทั้งทีม", "ดูหมู่บ้าน"],
      train: ["เก็บเลเวลให้ถึง 20", "Brock มีตัวแรงสุด Lv. 20 ส่วนเพดานของคุณคือ Lv. 25", "ดูวิธีเก็บเลเวล"],
    },
    earlyTitle: "ตัวที่ควรจับก่อน",
    earlyHint: "เจอบ่อย เลเวลต่ำ และช่วยใน 4 ยิมแรกได้",
    levels: (low, high) => `Lv. ${low}–${high}`,
    times: { day: "กลางวัน", night: "กลางคืน" },
    helps: "ช่วยสู้",
    moreBiomes: (n) => `และอีก ${n} แห่ง`,
    journeyTitle: "พร้อมแล้ว ไปสู้ Brock",
    journeyText: "ดูทาง ของรางวัล และยิมถัดไปทั้งหมดที่หน้าเส้นทาง",
    notes: [
      "คะแนนตัวเริ่มต้น: เป็นค่าประมาณ คิดที่เพดานเลเวลของแต่ละยิม ใช้ท่าจากการอัปเลเวล ไม่ใส่ของ และสู้กับทีมโหมด Default",
      "เพดานเลเวล: เริ่มที่ 25 แล้วเพิ่มเมื่อชนะหัวหน้ายิม ตัวที่เลเวลเกินเพดานใช้สู้เทรนเนอร์ไม่ได้",
      "มอนสเตอร์และความหิว: COBBLEVERSE ปิดไว้ทั้งคู่ตั้งแต่แรก จึงสำรวจตอนกลางคืนได้สบาย",
      "Healing Machine: ทำเองต้องใช้ Max Revive ช่วงแรกจึงใช้ในหมู่บ้านคุ้มกว่า",
      "หาเงินซื้อของ: วาง Display Case ข้างชาวบ้านที่ไม่มีอาชีพ จะได้พ่อค้าที่ขายของด้วย CobbleDollars",
      "Exp ในทีม: ตัวที่ไม่ได้ลงสู้ได้ Exp ครึ่งหนึ่ง แต่ถ้าแพ้จะไม่ได้เลย",
    ],
  },
  held: {
    title: "ของถือ",
    subtitle: "เลือกว่าอยากให้ของช่วยเรื่องอะไร แล้วดูว่าหาได้จากไหนและเหมาะกับตัวไหน",
    open: "ช่วยอะไร เหมาะกับใคร",
    searchPlaceholder: "ค้นหาเฉพาะของถือ",
    goalsTitle: "อยากให้ของช่วยเรื่องอะไร",
    goals: { power: "ตีแรงขึ้น", speed: "เร็วหรือออกก่อน", bulk: "ถึกขึ้น", heal: "ฟื้นเลือด", guard: "กันผลร้าย", disrupt: "ป่วนศัตรู", field: "อากาศและสนาม", raise: "เก็บเลเวลและ EV" },
    berries: "เบอร์รี่ก็ถือได้ ดูที่หน้าเบอร์รี่",
    count: (count) => `${count} รายการ`,
    order: "ของที่นิยมใช้ขึ้นก่อน",
    none: "ไม่พบของถือที่ค้นหา",
    kinds: (count) => `มี ${count} แบบ`,
    only: (names) => `ใช้ได้เฉพาะ ${names}`,
    pick: "เลือกแบบที่ต้องการ",
    pickFirst: (count) => `กดเพื่อเลือกจาก ${count} แบบ แล้วดูวิธีหา`,
    users: (count) => `แนะนำให้ ${count} ตัว`,
    lost: "หายหลังสู้",
    kept: "ครั้งเดียวต่อการสู้",
    keptNote: "ทำงานครั้งเดียวต่อการต่อสู้ แต่จบแล้วยังอยู่ ไม่ต้องหาใหม่",
    lostNote: { always: "ถ้าถูกใช้ระหว่างสู้ ของจะหายไปเลย", notPlayers: "ถ้าถูกใช้ตอนสู้กับโปเกม่อนป่าหรือเทรนเนอร์ ของจะหายไปเลย สู้กับผู้เล่นไม่หาย", notWild: "ถ้าถูกใช้ตอนสู้กับเทรนเนอร์หรือผู้เล่น ของจะหายไปเลย สู้กับโปเกม่อนป่าไม่หาย" },
    noneNote: "ถือไว้ก็ไม่เกิดอะไรขึ้น ไม่ต้องเสียเวลาหา",
    whoTitle: (count) => `เหมาะกับ ${count} ตัว`,
    whoHint: "กดที่ตัวโปเกม่อนเพื่อดูเซ็ตเต็ม",
    waysTitle: "วิธีหา",
    openFinder: "ดูในหน้าหาไอเทม",
    notes: ["ถือได้กี่ชิ้น: โปเกม่อนหนึ่งตัวถือได้ครั้งละ 1 ชิ้น", "Choice: ล็อกท่าแรกที่ใช้ สลับตัวออกแล้วเลือกท่าใหม่ได้", "Eject Button: ยังไม่พบวิธีหาใน modpack จึงไม่อยู่ในรายการ", "หินเมก้าและ Z-Crystal: อยู่ที่หน้าร่างพิเศษ"],
  },
  abilitiesPage: {
    title: "ค้นหาอบิลิตี้",
    subtitle: "เลือกอบิลิตี้ที่อยากได้ แล้วดูว่าตัวไหนมี และทำอย่างไรถึงจะได้",
    searchPlaceholder: "ค้นหาเฉพาะอบิลิตี้",
    goalsTitle: "อยากได้อบิลิตี้แบบไหน",
    goals: { field: "เรียกอากาศหรือสนาม", immune: "กันธาตุ", power: "เพิ่มความแรงของท่า", raise: "เพิ่มค่าพลัง", lower: "ลดพลังศัตรู", speed: "เพิ่มความเร็ว", first: "ออกท่าก่อน", bulk: "ลดความเสียหาย", heal: "ฟื้นเลือด", cure: "กันสถานะ", inflict: "ทำให้ติดสถานะ", trap: "กันศัตรูหนี" },
    count: (count) => `${count} อบิลิตี้`,
    none: "ไม่พบอบิลิตี้ที่ตรงกับที่เลือก ลองล้างตัวกรอง",
    slots: { normal: "ปกติ", hidden: "ซ่อน", special: "ร่างพิเศษ" },
    owners: (count) => `มี ${count} ตัว`,
    slotLabel: "ชนิดของอบิลิตี้",
    worldBadge: "มีผลนอกการต่อสู้",
    worldTitle: "ผลนอกการต่อสู้",
    world: {
      levitate: "ตกจากที่สูงช้าลง แรงโน้มถ่วงเหลือครึ่งเดียว",
      lightningrod: "ล่อฟ้าผ่ามาหาตัวเอง และได้บัฟ Strength II นาน 1 นาทีเมื่อโดนฟ้าผ่า",
      voltabsorb: "ฟื้นเลือดทันทีเมื่อโดนฟ้าผ่า",
      motordrive: "ได้บัฟ Speed II นาน 1 นาทีเมื่อโดนฟ้าผ่า",
    },
    whoTitle: (count) => `ตัวที่มี ${count} ตัว`,
    whoHint: "กดที่ตัวเพื่อดูวิธีได้",
    usedFirst: "เรียงตัวที่แนะนำไว้บนสุด",
    recommended: "แนะนำ",
    ways: { always: "มีอยู่แล้ว", share: "จับตัวที่มี", capsule: "ใช้ Ability Capsule", meal: "กินอาหารก่อนออกหา", patch: "ใช้ Ability Patch", raid: "จับจาก Raid Den", breed: "ผสมพันธุ์", fish: "ตกปลาด้วย Enigma Berry", form: "เปลี่ยนร่าง" },
    how: {
      always: (name) => `${name} ทุกตัวมีอบิลิตี้นี้ ยกเว้นตัวที่ได้อบิลิตี้ซ่อน`,
      share: (name, other) => `${name} แต่ละตัวสุ่มได้อันนี้หรือ ${other}`,
      capsule: "ใช้กับตัวที่มีอยู่ เพื่อสลับไปเป็นอบิลิตี้ปกติอีกแบบ ใช้ไม่ได้ถ้าตัวนั้นมีอบิลิตี้ซ่อนอยู่",
      meal: (name, sauces, each, blocks) => `ปรุงอาหารของ CobbleCuisine ใส่ Sour Bean Sauce ${sauces} ขวดในช่องเครื่องปรุง (ขวดละ ${each}%) กินแล้วไปหา ${name} ตัวที่เกิดใหม่ในระยะ ${blocks} บล็อก`,
      evolve: (name) => `แล้วพัฒนาเป็น ${name} อบิลิตี้ซ่อนจะอยู่ต่อ`,
      patch: "ใช้กับตัวที่มีอยู่ได้เลย ถ้าใช้ซ้ำจะสลับกลับเป็นอบิลิตี้ปกติ",
      raid: "บอสตัวนี้มีโอกาสได้อบิลิตี้ซ่อน เท่ากันทุกระดับดาว",
      breed: (without) => `ถ้าแม่ (หรือตัวที่คู่กับ Ditto) มีอบิลิตี้ซ่อน ไข่ได้ 60% ถ้าไม่มี ได้ ${without}%`,
      fish: "ใช้ Enigma Berry เป็นเหยื่อ ตัวที่ตกได้มีโอกาสได้อบิลิตี้ซ่อน",
      formItem: (item) => `ได้อบิลิตี้นี้เมื่อเปลี่ยนร่างด้วย ${item}`,
      formMove: (move) => `ได้อบิลิตี้นี้เมื่อเปลี่ยนร่าง ต้องรู้ท่า ${move}`,
      form: "ได้อบิลิตี้นี้เมื่อเปลี่ยนร่าง",
    },
    links: { capsule: "วิธีหา Ability Capsule", meal: "วิธีทำ Sour Bean Sauce", patch: "วิธีหา Ability Patch", raid: "ดูบอสตัวนี้", breed: "วางแผนผสมพันธุ์", fish: "วิธีหา Enigma Berry", form: "ดูร่างพิเศษ" },
    notes: [
      "โปเกม่อนป่า: ปกติไม่มีอบิลิตี้ซ่อน ต้องใช้อาหารหรือเหยื่อช่วย",
      "วิวัฒนาการ: ตัวที่มีอบิลิตี้ซ่อนจะยังมีอยู่หลังพัฒนาร่าง แต่ชื่ออาจเปลี่ยนตามร่างใหม่",
      "ต้นน้ำผึ้ง: ทา Honey Bottle ที่ Saccharine Log ตัวที่มาหามีโอกาส 5% ที่จะมีอบิลิตี้ซ่อน",
      "Ability Capsule กับ Ability Patch: Capsule สลับอบิลิตี้ปกติ ส่วน Patch สลับระหว่างปกติกับซ่อน",
    ],
  },
  movesPage: {
    pokemonLabel: "หาโปเกม่อน",
    pokemonPlaceholder: "ชื่อโปเกม่อน",
    title: "ค้นหาท่า",
    subtitle: "เลือกท่าที่อยากได้ แล้วดูว่าตัวไหนเรียนได้ และสอนอย่างไรง่ายที่สุด",
    searchPlaceholder: "ค้นหาเฉพาะท่า",
    goalsTitle: "อยากได้ท่าแบบไหน",
    goals: { first: "โจมตีก่อน", heal: "ฟื้นเลือด", up: "เพิ่มพลังตัวเอง", down: "ลดพลังศัตรู", sleep: "ทำให้หลับ", par: "ทำให้ชา", brn: "ทำให้ไหม้", psn: "ใส่พิษ", protect: "ป้องกัน", hazard: "วางกับดัก", swap: "สลับตัว", field: "เปลี่ยนอากาศหรือสนาม" },
    moveType: "ธาตุของท่า",
    clear: "ล้างตัวกรอง",
    noMoves: "ไม่พบท่าที่ตรงกับที่เลือก ลองล้างตัวกรอง",
    learners: (count) => `เรียนได้ ${count.toLocaleString("en-US")} ตัว`,
    neverMisses: "ไม่พลาด",
    sortLabel: "เรียงตาม",
    sorts: { "": "แนะนำ", power: "แรง", accuracy: "แม่น", learners: "เรียนได้มาก" },
    howTitle: "สอนอย่างไร",
    easiest: "ง่ายที่สุด",
    otherWays: (count) => `วิธีอื่น (${count})`,
    worksFor: (count) => `ใช้ได้กับ ${count.toLocaleString("en-US")} ตัว`,
    ways: { tm: "ใช้ TM", level: "เก็บเลเวล", breed: "ผสมพันธุ์", breeder: "ซื้อจาก Pokémon Breeder", tutor: "ซื้อจาก Move Tutor", legacy: "ใช้ท่า Legacy", form: "เปลี่ยนร่าง", star: "ยังไม่มีวิธีได้" },
    how: {
      tm: "ถือ TM แล้วคลิกขวาที่โปเกม่อนของเรา ใช้แล้วหมดไป ตัวที่ได้ท่านี้จากเลเวลก็ใช้ได้ทันที ไม่ต้องรอให้เลเวลถึง",
      level: (name, level) => (level <= 1 ? `${name} มีท่านี้ตั้งแต่แรก` : `เก็บเลเวล ${name} ให้ถึง ${level}`),
      levelAll: "เก็บเลเวลให้ถึงที่กำหนด เลเวลของแต่ละตัวอยู่ในรายชื่อด้านล่าง",
      breed: "เป็น Egg Move ต้องให้ตัวที่มีท่านี้ช่วยส่งต่อ หน้าผสมพันธุ์จัดคู่ให้ได้",
      breeder: (emeralds, gems, gem) => `ชาวบ้านอาชีพ Pokémon Breeder ขายในราคา ${emeralds} Emerald + ${gem} ${gems} ชิ้น ท่าที่ขายเป็นแบบสุ่ม`,
      tutor: (emeralds, gems, gem) => `ชาวบ้านอาชีพ Move Tutor ขายในราคา ${emeralds} Emerald + ${gem} ${gems} ชิ้น ท่าที่ขายเป็นแบบสุ่ม`,
      legacy: "เผา TM ของท่านี้ในเตาเผา จะได้ไอเทมแบบ Legacy แล้วคลิกขวาที่โปเกม่อนของเรา",
      form: "ได้ท่านี้เมื่อเปลี่ยนร่าง",
      star: "ต้องใช้ไอเทมสอนท่าที่ยังไม่มีทางหาได้ใน modpack",
    },
    getTm: "วิธีหา TM",
    getBlock: "วิธีทำโต๊ะอาชีพ",
    planBreeding: "วางแผนผสมพันธุ์",
    whoTitle: (count) => `ตัวที่เรียนได้ ${count.toLocaleString("en-US")} ตัว`,
    whoHint: "กดที่ตัวเพื่อดูวิธีสอน",
    sortedBy: (stat) => `เรียงตาม ${stat} มากไปน้อย`,
    wayLabel: "วิธีได้ท่า",
    pokemonCount: (count) => `${count.toLocaleString("en-US")} ตัว`,
    noPokemon: "ไม่มีตัวที่ตรงกับที่เลือก",
    atLevel: (level) => (level <= 1 ? "มีตั้งแต่แรก" : `เลเวล ${level}`),
    open: "ตัวไหนเรียนได้บ้าง และวิธีสอน",
    notes: [
      "TM ใช้ได้กว้าง: ใช้กับตัวที่ได้ท่าจากเลเวลหรือจาก TM และใช้ได้ครั้งเดียว",
      "ชาวบ้านสอนท่า: วางโต๊ะอาชีพใกล้ชาวบ้านที่ยังไม่มีงาน ท่าราคาแพงจะมาเมื่อชาวบ้านเลเวลสูงขึ้น",
      "Legacy: ทำได้โดยเผา TM ในเตาเผา ใช้ได้เฉพาะตัวที่เรียนแบบ Legacy ได้",
      "ลำดับรายชื่อ: เรียงตามค่าพลังที่ท่านั้นใช้ ท่ากายภาพดู Attack ท่าพิเศษดู Sp. Atk",
    ],
  },
  fishing: {
    title: "ตกปลา",
    subtitle: "ดูว่าแหล่งน้ำไหนตกอะไรได้ และใช้เบ็ดกับเหยื่อแบบไหนถึงเจอเร็วสุด",
    views: { place: "อยู่ตรงนี้", pokemon: "อยากได้ตัวนี้", bait: "เลือกเหยื่อ" },
    viewHints: { place: "ดูว่าตกอะไรได้บ้าง", pokemon: "ดูที่ตก เบ็ด และเหยื่อ", bait: "ดูว่าแต่ละอย่างช่วยอะไร" },
    whereAreYou: "ตกปลาที่ไหน",
    waters: { river: "แม่น้ำ", ocean: "ทะเล", coast: "ชายหาด", swamp: "หนองน้ำ", jungle: "ป่าดงดิบ", forest: "ป่า", plains: "ทุ่งราบ", dry: "ที่แห้งแล้ง", cold: "ที่หนาวและภูเขา", mushroom: "เกาะเห็ด", cave: "ใต้ดิน", structure: "สิ่งก่อสร้าง" },
    which: "แบบไหน",
    mostBiomes: "ไบโอมส่วนใหญ่",
    manyBiomes: (n) => `ได้หลายที่ (${n} ไบโอม)`,
    anyCave: "แหล่งน้ำใต้ดิน เกือบทุกไบโอม",
    alsoIn: (names) => `เหมือนกันที่ ${names}`,
    sameIn: (n) => `ดูไบโอมที่ได้เท่ากัน ${n} แห่ง`,
    time: "ช่วงเวลา",
    found: (n, wait) => `ตกได้ ${n} แบบ · ปลากินเบ็ดทุก ~${wait}`,
    empty: (share) => `อีก ${share} จะดึงขึ้นมาแล้วไม่ได้อะไร`,
    cardHint: "% คือโอกาสที่ตัวที่กัดเบ็ดเป็นตัวนี้ ด้านล่างคือเวลารอโดยเฉลี่ย กดเพื่อดูเหยื่อที่ช่วย",
    showAll: (n) => `ดูทั้งหมด ${n} รายการ`,
    showLess: "แสดงน้อยลง",
    myRod: "เบ็ดของฉัน",
    enchants: { lure: "Lure", luck: "Luck of the Sea" },
    enchantHints: { lure: "กินเบ็ดเร็วขึ้น", luck: "เจอตัวหายากขึ้น" },
    none: "ไม่มี",
    fastest: "เร็วสุด",
    never: "ตกไม่ได้",
    seconds: (n) => `~${Math.round(n)} วิ`,
    duration: (s) => (s < 95 ? `${Math.round(s)} วินาที` : s < 5700 ? `${Math.round(s / 60)} นาที` : `${Number((s / 3600).toFixed(s < 36000 ? 1 : 0)).toLocaleString("en-US")} ชม.`),
    pick: "โปเกม่อนที่อยากตก",
    clear: "ล้างที่เลือก",
    allFish: (n) => `โปเกม่อนที่ตกได้ ${n} ชนิด`,
    notFished: (name) => `${name} ตกปลาไม่ได้`,
    seeSpawns: "ดูที่เกิดแบบอื่น",
    needsLure: (name, level) => `จะตก ${name} ได้ เบ็ดต้องมี Lure ระดับ ${level}`,
    useLure: (level) => `ใช้ Lure ระดับ ${level}`,
    fishAt: "ไปตกที่",
    chance: "โอกาส",
    waiting: "เวลารอเฉลี่ย",
    otherPlaces: "เลือกที่ตก",
    baitTitle: "ใส่เหยื่ออะไรดี",
    picks: { easy: "ง่ายสุด", best: "โอกาสสูงสุด", rare: "ถ้ามีของหายาก" },
    direct: "ใส่เบ็ดได้เลย ไม่ต้องปรุง",
    cook: (item) => `ใส่เป็นเครื่องปรุงตอนทำ ${item} ใน Campfire Pot แล้วใส่เบ็ด`,
    wish: "อยากได้อะไร",
    wishes: { rarity: "ตัวหายาก", bite: "รอสั้นลง", shiny: "Shiny", type: "ธาตุ", egg: "กลุ่มไข่", ev: "EV", iv: "IV", nature: "นิสัย", other: "อื่น ๆ" },
    howToUse: "ใส่เบ็ดได้ทีละอย่าง ถ้าอยากรวมผล ให้ใส่เป็นเครื่องปรุงใน Poké Bait ได้ 3 ชิ้น",
    chanceOf: (share) => `โอกาส ${share}`,
    effects: {
      rarity: (from, to) => `กลุ่มหายาก ${from} → ${to}`,
      bite: (percent) => (percent >= 100 ? "กินเบ็ดแทบทันที" : `ช่วงรอสั้นลง ${percent}%`),
      shiny: (times) => `โอกาส Shiny ×${times}`,
      type: (type, times) => `ธาตุ${type} ×${times}`,
      egg: (group, times) => `กลุ่มไข่ ${group} ×${times}`,
      ev: (stat) => `เจอเฉพาะตัวที่ให้ EV ${stat}`,
      iv: (stat, n) => `IV ${stat} +${n}`,
      nature: (stat) => `นิสัยที่เพิ่ม${/^[A-Z]/.test(stat) ? " " : ""}${stat}`,
      gender: { male: "ได้เพศผู้", female: "ได้เพศเมีย" },
      level: (n) => `เลเวล +${n}`,
      size: { up: (percent) => `ตัวใหญ่ขึ้น ${percent}%`, down: (percent) => `ตัวเล็กลง ${percent}%` },
      mark: (times) => `โอกาสได้ Mark ×${times}`,
      friendship: (n) => `ความสนิท +${n}`,
      ability: "ได้ Hidden Ability",
      alpha: "ได้ตัว Alpha",
      drops: "สุ่มของดรอปเพิ่ม 1 ครั้ง",
    },
    startTitle: "เริ่มตกปลาอย่างไร",
    getRod: "ดูวิธีหาเบ็ด",
    steps: (price) => [
      ["หาเบ็ด", `ซื้อ Poké Rod ราคา ${price} CobbleDollars เบ็ดธรรมดาของ Minecraft ตกโปเกม่อนไม่ได้`],
      ["เสกเบ็ด", "Lure ให้กินเบ็ดเร็วขึ้น ส่วน Luck of the Sea ให้เจอตัวหายากขึ้น"],
      ["ใส่เหยื่อ", "ในช่องเก็บของ ถือเหยื่อแล้วคลิกขวาที่เบ็ด"],
      ["ดึงให้ทัน", "พอทุ่นจม ให้ดึงภายใน 1–2 วินาที ตัวหายากให้เวลาน้อยกว่า"],
    ],
    notes: (items) => [
      "%: โอกาสที่โปเกม่อนที่กินเบ็ด 1 ตัวจะเป็นตัวนั้น",
      `ไอเทม: ${items}% ของที่กินเบ็ดเป็นไอเทม ไม่ใช่โปเกม่อน`,
      "เวลา: นับเฉพาะตอนรอให้กินเบ็ด ไม่รวมตอนสู้หรือเหวี่ยงเบ็ดใหม่",
      "เหยื่อ: ใช้ 1 ชิ้นต่อโปเกม่อน 1 ตัว ถ้าได้ไอเทมหรือดึงไม่ทันจะไม่เสีย",
      "เบ็ด: ทุกสีตกได้เหมือนกัน ยกเว้น Love Rod ตก Wooper ลายหัวใจได้ และ Master Rod ตก Whiscash ลาย Nero ได้",
      "ตอนจับ: Lure Ball จับตัวที่ตกได้ดีขึ้น 4 เท่า",
    ],
  },
  training: {
    title: "ฝึก EV และเลเวล",
    subtitle: "เลือกค่าพลังที่อยากเพิ่ม แล้วดูว่าต้องสู้กี่ตัว ไปที่ไหน หรือซื้ออะไรแทนได้",
    views: { ev: "เก็บ EV", level: "เพิ่มเลเวล" },
    viewHints: { ev: "ทำให้ค่าพลังที่ต้องการสูงขึ้น", level: "ต้องใช้ลูกอมกี่ชิ้น เงินเท่าไร" },
    stats: { hp: "HP", atk: "โจมตี", def: "ป้องกัน", spa: "โจมตีพิเศษ", spd: "ป้องกันพิเศษ", spe: "ความเร็ว" },
    statLabel: "อยากเพิ่มค่าไหน",
    planTitle: (name) => (name ? `EV ของเซ็ต ${name}` : "EV ของเซ็ตที่เลือก"),
    clearPlan: "ล้างเซ็ต",
    amountLabel: "EV ที่ต้องเพิ่ม",
    full: (n) => `เต็ม ${n}`,
    fightTitle: (n, stat) => `ล้มกี่ตัวถึงได้ ${stat} +${n}`,
    heldItem: "ของถือ",
    withItem: "ถือของ Power",
    withoutItem: "ไม่ถือ",
    gives: (n, stat) => `ตัวที่ให้ ${stat} ${n}`,
    givesOther: "ตัวอื่น ๆ",
    toBeat: "ตัว",
    never: "ไม่ได้ค่านี้",
    holdItem: (name) => `ให้ตัวที่ฝึกถือ ${name} ได้เพิ่ม +8 ทุกตัวที่ล้ม`,
    powerParts: "คราฟต์จากเพชร 2 ใบมินต์ 2 และคอนกรีต 4 ใช้ซ้ำได้ตลอด",
    otherWarning: (total) => `ตัวอื่น ๆ ให้ EV ค่าอื่นติดมาด้วย และรวมทุกค่าได้ไม่เกิน ${total} สู้กับตัวที่ให้ค่านี้จึงดีกว่า`,
    spotsTitle: (stat) => `ไปเก็บ ${stat} ที่ไหนดี`,
    spotsHint: "เรียงจากที่ได้ EV เฉลี่ยต่อตัวมากสุด กดการ์ดเพื่อดูทุกตัวที่เกิด",
    drinkTitle: (name) => `ดื่ม ${name} ก่อน`,
    drinkText: (stat) => `ตัวที่เกิดใกล้คุณจะมีแต่ตัวที่ให้ ${stat}`,
    giveIt: "ให้ค่านี้",
    moreBiomes: (n) => `และอีก ${n} ไบโอม`,
    showAll: (n) => `ดูทั้งหมด ${n} ที่`,
    showLess: "แสดงน้อยลง",
    appears: (chance) => `โอกาสเจอ ${chance}`,
    alsoIn: "ไบโอมอื่นที่เหมือนกัน:",
    giversTitle: (stat, share) => `ตัวที่ให้ ${stat} (${share})`,
    othersTitle: (n) => `ตัวอื่นที่เจอที่นี่ (${n})`,
    itemsTitle: "ใช้ของแทนการสู้",
    cheapest: "ถูกสุด",
    each: (n, price) => `ชิ้นละ +${n} · ${price}`,
    undoTitle: "ใส่ผิดค่า อยากเอาออก",
    lowers: (stat, n) => `ลด ${stat} ครั้งละ ${n}`,
    resets: "ล้าง EV ทุกค่าเป็น 0",
    pick: "โปเกม่อน (ไม่เลือกก็ได้)",
    usualGrowth: "ยังไม่ได้เลือกโปเกม่อน จึงใช้ค่า EXP แบบที่พบบ่อยที่สุด",
    from: "เลเวลตอนนี้",
    to: "เลเวลที่ต้องการ",
    badLevels: "เลเวลที่ต้องการต้องสูงกว่าเลเวลตอนนี้",
    expTitle: (from, to) => `เลเวล ${from} ถึง ${to} ต้องใช้`,
    withCandies: "ใช้ลูกอมเท่านี้",
    orBeat: (n) => `หรือล้มโปเกม่อนป่าเลเวลเท่ากันราว ${n} ตัว`,
    tipsTitle: "ช่วยให้คุ้มขึ้น",
    eggTip: (times) => `ถือไว้ได้ EXP จากการสู้ ${times} เท่า`,
    shareTip: "ตัวที่ถือได้ EXP ครึ่งหนึ่งโดยไม่ต้องลงสู้",
    xlTip: "ไม่มีร้านขาย คราฟต์จากขนาด L 3 ชิ้น",
    rules: {
      ev: [
        "เพดาน: ค่าละ 252 รวมทุกค่าไม่เกิน 510",
        "ได้ผลจริง: ที่เลเวล 100 ทุก 4 EV เพิ่มค่าพลัง 1 หน่วย",
        "ใครได้ EV: ตัวที่ได้เจอศัตรูที่ล้ม และตัวที่ถือ Exp. Share ซึ่งได้ EV เต็ม",
        "จับแทนล้ม: จับระหว่างสู้ได้ EV แต่ปาบอลนอกการสู้ไม่ได้",
        "ถึงเพดานเลเวล: เลเวลไม่ขึ้นแล้ว แต่ยังเก็บ EV ได้",
        "โอกาสเจอ: คิดจากที่โล่งในอากาศแจ่มใส ฝน สิ่งก่อสร้าง และบล็อกพิเศษทำให้ตัวที่เกิดต่างไป",
      ],
      level: [
        "เพดานเลเวล: ถึงเพดานของยิมถัดไปแล้ว EXP จะไม่ขึ้น รวมถึงจากลูกอมและ Rare Candy ดูเพดานได้ในหน้าเส้นทาง",
        "ลูกอม: ขนาด XS ถึง L ราคาเท่ากันเมื่อเทียบต่อ EXP",
        "Rare Candy: เพิ่ม 1 เลเวล ไม่มีร้านขาย เก็บไว้ใช้ตอนเลเวลสูงจะคุ้มกว่า",
        "ได้ EXP มากขึ้น: ตัวที่แลกมาได้ 1.5 เท่า และตัวที่สนิทมากได้ 1.2 เท่า",
      ],
    },
  },
  money: {
    title: "หาเงิน (CobbleDollars)",
    subtitle: "เงินมาจากไหน ได้เท่าไร และวิธีไหนเหมาะกับช่วงที่เล่นอยู่",
    goalLabel: "อยากได้เงินเท่าไร",
    goalPlaceholder: "จำนวนเงิน หรือชื่อของ",
    goalNotFound: "ไม่มีร้านไหนขายไอเทมนี้",
    stages: { early: "เริ่มต้น", middle: "กลางเกม", late: "ท้ายเกม", added: "ส่วนเสริม (ไม่ได้มากับ COBBLEVERSE)" },
    units: { win: "ต่อครั้งที่ชนะ", item: "ต่อชิ้น", hour: "ต่อชั่วโมงต่อตัว", trip: "ต่อรอบ" },
    needed: {
      win: (n, atBest) => `${atBest ? "อย่างน้อย " : "ราว "}${n.toLocaleString("en-US")} ครั้ง`,
      item: (n) => `${n.toLocaleString("en-US")} ชิ้น`,
      hour: (n) => `ราว ${n.toLocaleString("en-US")} ชั่วโมงถ้ามีตัวเดียว`,
      trip: (n) => `อย่างน้อย ${n.toLocaleString("en-US")} รอบ`,
    },
    howTo: "ทำอย่างไร",
    perWin: "เงินเฉลี่ยต่อครั้งที่ชนะ",
    perTrip: "เงินต่อรอบ",
    openPage: (page) => `ไปหน้า ${page}`,
    duration: (min) => (min < 60 ? `${min} นาที` : `${Number((min / 60).toFixed(1))} ชั่วโมง`),
    calcTitle: "คำนวณเงิน",
    views: { calc: "คำนวณเงิน", ways: "วิธีหาเงิน" },
    viewHints: { calc: "สู้หรือขายได้เท่าไร ซื้อของรวมเท่าไร", ways: "ทำอะไรดีในแต่ละช่วงของเกม" },
    calcs: { battle: "สู้ชนะ", sell: "ขายของ", buy: "ซื้อของ", pasture: "เลี้ยง Gimmighoul" },
    opponent: "คู่ต่อสู้",
    wild: "โปเกม่อนป่า",
    count: "จำนวนตัว",
    level: "เลเวล",
    min: "ต่ำสุด",
    average: "เฉลี่ย",
    max: "สูงสุด",
    battleNote: "คิดจากเลเวลของทุกตัวในทีมที่แพ้ ไม่ใช่เฉพาะตัวที่ออกมาสู้",
    item: "ของที่จะขาย",
    itemSearch: "พิมพ์ชื่อ หรือเลือกหมวด",
    itemNotFound: "Cobble Merchant ไม่รับซื้อชิ้นนี้ กดหมวดด้านบนเพื่อดูของที่รับซื้อ",
    kinds: "หมวดของที่รับซื้อ",
    sellGroups: { popular: "น่าขาย", vitamins: "PP และวิตามิน", healing: "ยา", valuables: "ของมีค่า", food: "อาหารในม็อด", vanilla: "อาหาร Minecraft" },
    moreItems: (count) => `ดูอีก ${count} ชิ้น`,
    amount: "จำนวน",
    total: "ขายได้รวม",
    packed: (items, total) => `ทำเป็นของชิ้นนี้ก่อนขายได้มากกว่า: ${items} = ${total}`,
    sellNote: "ย่อตัว (Sneak) แล้วคลิกขวาที่ Cobble Merchant เพื่อขาย รับซื้อเฉพาะของในหมวดเหล่านี้",
    mons: (slots) => `จำนวน Gimmighoul (สูงสุด ${slots})`,
    friendly: (times) => `สนิทเต็ม 255 (ได้ ×${times})`,
    perHour: "เงินเฉลี่ยต่อชั่วโมง",
    pastureNote: "คิดราคา Relic Coin แบบขายแยก ถ้ารวมเป็น Relic Coin Sack ก่อนจะได้มากขึ้นราว 11%",
    rules: (multiplier) => [
      `สู้ชนะ: (เลเวลทั้งทีมที่แพ้รวมกัน)² ÷ 10 × ${multiplier} แล้วคูณสุ่ม 1.5–3 เท่า`,
      "สู้หลายคนพร้อมกัน: ได้เงินจากคนเดียว",
      "สู้กับผู้เล่น: ไม่ได้เงิน",
      "Raid Den: ได้เงินตายตัวตามระดับดาว",
      "ซื้อมาขายต่อ: ไม่มีของที่ได้กำไร",
    ],
    earn: "หาเงินให้พอ",
    sells: (price) => `ขายได้ชิ้นละ ${price} ที่ Cobble Merchant`,
  },
  basket: {
    title: "ตะกร้า",
    search: "ค้นหาของที่จะซื้อ",
    kinds: "หมวดของที่มีขาย",
    popular: "ซื้อบ่อย",
    pick: "กดเพื่อใส่ตะกร้า",
    add: (name) => `ใส่ ${name} ลงตะกร้า`,
    see: (kinds) => `ดูตะกร้า · ${kinds} อย่าง`,
    empty: "กดของที่อยากซื้อ แล้วดูยอดรวมตรงนี้",
    clear: "ล้างตะกร้า",
    total: "รวม CobbleDollars",
    each: (price) => `ชิ้นละ ${price}`,
    dearer: (shops) => `ที่อื่นแพงกว่า: ${shops}`,
    less: (name) => `ลด ${name}`,
    more: (name) => `เพิ่ม ${name}`,
    moreTen: (name) => `เพิ่ม ${name} 10 ชิ้น`,
    howMany: (name) => `จำนวน ${name}`,
    remove: (name) => `เอา ${name} ออก`,
    put: "ใส่ตะกร้า",
    open: (count) => `ดูตะกร้า (${count.toLocaleString("en-US")} ชิ้น)`,
  },
  legendary: {
    title: "ตัวในตำนานได้มาอย่างไร",
    subtitle: "กดที่การ์ดเพื่อดูขั้นตอนทีละข้อ ตั้งแต่หาสถานที่จนถึงเรียกออกมา",
    open: "วิธีได้มา",
    search: "ค้นหาเฉพาะตัวในตำนาน",
    wayLabel: "วิธีได้มา",
    ways: { summon: "เรียกที่แท่น", wild: "เกิดตามธรรมชาติ", place: "เกิดในสถานที่เฉพาะ", other: "ชุบชีวิต / ฟักไข่ / วิวัฒนาการ" },
    regionLabel: "ต้องเปิดภาค",
    regions: { kanto: "Kanto (ตั้งแต่เริ่ม)", johto: "Johto", hoenn: "Hoenn", sinnoh: "Sinnoh" },
    anyRegion: "ตั้งแต่เริ่ม",
    needRegion: (region) => `ต้องเปิด ${region} ก่อน`,
    count: (shown, total) => `แสดง ${shown} จาก ${total} ตัว`,
    noResults: "ไม่พบโปเกม่อนที่ตรงกับตัวกรอง",
    noResultsHint: "ลองเปลี่ยนคำค้น หรือล้างตัวกรอง",
    levels: (min, max) => (min === max ? `Lv. ${min}` : `Lv. ${min}-${max}`),
    shiny: (percent) => `โอกาส Shiny ${percent}%`,
    raid: "มีใน Raid Den",
    shinyTitle: "อยากได้ตัว Shiny",
    shinyText: (item, insteadOf) => `ใช้ ${item} แทน ${insteadOf} ได้ตัว Shiny แน่นอน`,
    raidNote: "อีกทาง: เป็นบอสที่สุ่มเจอใน Raid Den ได้ด้วย",
    places: { nightmare: "Newmoon Island (มิติฝันร้าย)", temple: "Temple of Sinnoh", machine: "Resurrection Machine", breed: "Pasture Block", evolve: "วิวัฒนาการ" },
    dims: { overworld: "Overworld", nether: "เนเธอร์", end: "The End", distortion: "Distortion World" },
    unlock: "เปิดภาค",
    unlockText: { johto: "ชนะแชมเปี้ยน Blue (Kanto)", hoenn: "ชนะแชมเปี้ยน Lance (Johto)", sinnoh: "ชนะแชมเปี้ยน Rocco (Hoenn)" },
    reopen: "แล้วปิดและเปิดโลกหรือเซิร์ฟเวอร์ใหม่ 1 ครั้ง สถานที่ใหม่จะเกิดในพื้นที่ที่ยังไม่เคยไป",
    terralithNote: "ไบโอมเหล่านี้มาพร้อมภาค Hoenn",
    find: "หาสถานที่",
    findEither: "ไปที่ใดที่หนึ่งก็ได้",
    seePlace: "ดูในหน้าสถานที่",
    anyBiome: "ไบโอมใดก็ได้",
    apart: (blocks) => `ห่างกันเฉลี่ย ${blocks} บล็อก`,
    useTable: (finder, table) => `ใส่ ${finder} กับแผนที่เปล่า (Map) ใน ${table} จะได้แผนที่ไปยังสถานที่`,
    noFinder: "ไม่มีเรดาร์สำหรับที่นี่ ต้องเดินสำรวจในไบโอมนี้",
    seeker: (item) => `ถ้าขึ้นว่าหาไม่เจอ ให้ย้ายที่แล้วลองใหม่ หรือใส่ ${item} เพื่อค้นได้ไกลขึ้น`,
    prepare: "เตรียมไอเทม",
    call: { summon: "เรียกออกมา", wild: "ออกไปหา", place: "รอให้เกิด", other: "ทำตามนี้" },
    where: "หาได้ที่",
    whereForm: (form) => `ร่าง ${form}`,
    everywhere: "ทุกไบโอมใน Overworld",
    moreBiomes: (n) => `และอีก ${n} ไบโอมที่มาพร้อมภาค Hoenn`,
    time: { day: "กลางวัน", night: "กลางคืน" },
    weather: { rain: "ตอนฝนตก", thunder: "ตอนพายุฟ้าคะนอง", dry: "ตอนฝนไม่ตก" },
    sky: "กลางแจ้ง",
    noSky: "ในที่มองไม่เห็นฟ้า",
    below: (y) => `ต่ำกว่า Y ${y}`,
    near: (block) => `ใกล้ ${block}`,
    on: (block) => `บน ${block}`,
    water: "ในน้ำ",
    boost: { rain: (n) => `ฝนตกเกิดง่ายขึ้น ${n} เท่า`, thunder: (n) => `พายุฟ้าคะนองเกิดง่ายขึ้น ${n} เท่า` },
    recipe: "คราฟต์จาก",
    makes: (n) => `ทำหนึ่งครั้งได้ ${n} ชิ้น`,
    once: "ได้แน่นอนเฉพาะครั้งแรกที่ชนะ",
    later: (percent) => `ครั้งต่อไปมีโอกาส ${percent}%`,
    gacha: "มีในตู้กาชาของแพ็กเสริม Doctors ด้วย",
    placeOf: (name, biomes) => `${name} อยู่ที่ ${biomes}`,
    notes: "ควรรู้",
  },
  hunt: {
    copyLink: "คัดลอกลิงก์แผน",
    open: "ไปจับทีมนี้ที่ไหนดี",
    inPlan: "อยู่ในแผน",
    fullShort: "แผนเต็ม",
    openPlan: (n) => `ดูแผนล่า (${n})`,
    addAndOpen: "ใส่ในแผนล่า",
    title: "แผนล่า",
    subtitle: "เลือกตัวที่อยากได้หลายตัว แล้วดูว่าไปที่ไหนถึงจะครบโดยเดินทางน้อยที่สุด",
    pick: (n, most) => `เพิ่มตัวที่อยากได้ (${n}/${most})`,
    useTeam: "ใช้ทีมของฉัน",
    clear: "ล้างแผน",
    cleared: "ล้างแผนแล้ว",
    full: (most) => `ใส่ได้ครั้งละ ${most} ตัว เอาตัวที่จับแล้วออกก่อนเพื่อเพิ่มตัวใหม่`,
    sharedList: "แผนนี้มาจากลิงก์ แผนเดิมของคุณยังอยู่",
    backToMine: "กลับไปแผนของฉัน",
    keepShared: "ใช้แผนนี้แทน",
    empty: "อยากได้ตัวไหนบ้าง",
    addMore: "เพิ่มอีกไหม",
    emptyHint: "กดเลือกได้หลายตัว หรือค้นหาด้านบน",
    caught: "จับแล้ว",
    remove: "เอาออกจากแผน",
    done: "จับครบแล้ว!",
    summary: (stops, pokemon) => `ไป ${stops} ที่ ได้ครบ ${pokemon} ตัว`,
    catches: (n) => `หาได้ ${n} ตัว`,
    orAt: (names, more) => `หรือไปที่ ${names}${more > 0 ? ` และอีก ${more} ที่` : ""}`,
    noneNear: "หาไบโอมนี้ไม่เจอ?",
    instead: "ไปที่เหล่านี้แทนได้ โอกาสใกล้เคียงกัน",
    skip: "ตัดไบโอมนี้ออกจากแผน",
    openBiome: "ดูไบโอมนี้",
    skipped: "ไบโอมที่ตัดออก",
    onlyThere: (names) => `${names} อยู่เฉพาะในไบโอมที่ตัดออก`,
    putBack: (biome) => `เอา ${biome} กลับเข้าแผน`,
    thenEvolve: (name) => `แล้ววิวัฒนาการเป็น ${name}`,
    howToEvolve: "วิธีวิวัฒนาการ",
    perSpawn: "ต่อการเกิด 1 ครั้ง",
    food: "อาหารที่คุ้มสุด",
    moreFood: "อาหารอื่น",
    balls: "ใช้บอลไหนดี",
    elsewhere: "ตัวที่ไม่เกิดเองตามธรรมชาติ",
    fossil: "ดูวิธีชุบฟอสซิล",
    otherWay: "ดูวิธีได้มา",
    notes: [
      "เลือกที่อย่างไร: ใช้จำนวนไบโอมให้น้อยที่สุด โดยโอกาสต้องไม่ต่ำกว่าครึ่งของที่ที่ดีที่สุดของตัวนั้น",
      "จับร่างก่อนหน้า: ถ้าร่างก่อนวิวัฒนาการหาง่ายกว่าชัดเจน แผนจะให้จับร่างนั้นแทน",
      "ระยะทาง: แผนไม่รู้ว่าไบโอมอยู่ไกลแค่ไหนในโลกของคุณ ถ้าไกลไปให้ตัดออก แล้วแผนจะหาที่อื่นให้",
    ],
  },
  food: {
    title: "อาหารช่วยหาโปเกม่อน",
    subtitle: "เลือกตัวที่อยากเจอ แล้วดูว่าอาหารไหนเพิ่มโอกาสเกิดได้คุ้มสุด",
    open: "อาหารช่วยหา",
    pick: "โปเกม่อนที่อยากเจอ",
    clear: "ล้างที่เลือก",
    empty: "เลือกโปเกม่อนที่อยากเจอ",
    emptyHint: "ค้นหาด้านบน หรือลองตัวอย่างเหล่านี้",
    form: "ร่าง",
    findBy: "วิธีหา",
    wild: "เดินหาในไบโอม",
    fishing: "ตกปลา",
    whereTitle: "1. ไปหาที่ไหน",
    foodTitle: "2. ใช้อาหารอะไร",
    needsMore: "มีเงื่อนไขเพิ่ม",
    allPlaces: (n) => `ดูทั้ง ${n} ที่`,
    fewerPlaces: "แสดงน้อยลง",
    ordinarySpots: "หาได้ทั่วไป",
    specialSpots: "ต้องมีเงื่อนไขพิเศษ",
    without: "ไม่ใช้อาหาร",
    oneIn: (n) => `ประมาณ 1 ใน ${n} ครั้งที่เกิด`,
    times: (n) => `×${n}`,
    dayTimes: { day: "กลางวัน", night: "กลางคืน", dusk: "พลบค่ำ", dawn: "รุ่งสาง" },
    anyTime: "ได้ทั้งวัน",
    positions: { grounded: "บนพื้น", surface: "ผิวน้ำ", submerged: "ใต้น้ำ", seafloor: "พื้นใต้น้ำ", fishing: "ตกปลา" },
    positionsInLava: "ในลาวา",
    openSky: "กลางแจ้ง",
    shade: "ใต้ร่มไม้",
    underground: "ใต้ดิน",
    deep: "ลึกกว่า Y 0",
    height: (y) => `ความสูงราว Y ${y}`,
    weather: { rain: "ตอนฝนตก", thunder: "ตอนพายุฟ้าคะนอง" },
    inStructure: (name) => `ใน${/^[A-Za-z]/.test(name) ? " " : ""}${name}`,
    nearBlock: (name) => `ใกล้${/^[A-Za-z]/.test(name) ? " " : ""}${name}`,
    onBlock: (name) => `บน${/^[A-Za-z]/.test(name) ? " " : ""}${name}`,
    moons: ["คืนจันทร์เต็มดวง", "จันทร์ข้างแรม", "จันทร์ครึ่งดวงข้างแรม", "จันทร์เสี้ยวข้างแรม", "คืนเดือนมืด", "จันทร์เสี้ยวข้างขึ้น", "จันทร์ครึ่งดวงข้างขึ้น", "จันทร์ข้างขึ้น"],
    slimeChunk: "ในสไลม์ชังก์",
    lure: (level) => `เบ็ดที่มี Lure ระดับ ${level}`,
    bestValue: "คุ้มสุด",
    bestChance: "โอกาสสูงสุด",
    withRare: "ถ้ามีของหายาก",
    runnerUp: "ตัวเลือกรอง",
    rare: "ใช้ของหายาก",
    ways: { meal: "กินเอง", snack: "วางบนพื้น", bait: "ใส่เบ็ด" },
    snackTotal: (n, chance) => `วางหนึ่งชิ้นเรียกได้ ${n} ตัว เจออย่างน้อยหนึ่งตัว ${chance}`,
    plain: (chance) => `ไม่ใส่เครื่องปรุงได้ ${chance}`,
    ingredients: (n) => `วัตถุดิบ ${n} ชิ้น`,
    inPot: "ทำใน Campfire Pot",
    inMixer: "ทำในเครื่องปั่น (Mixer)",
    seasoningSlots: "ช่องเครื่องปรุง",
    makes: (n) => `ทำหนึ่งครั้งได้ ${n} ชิ้น`,
    others: "อาหารอื่นที่ช่วยได้",
    showAll: (n) => `ดูทั้งหมด ${n} แบบ`,
    noSpawn: (name) => `${name} ไม่เกิดเองตามธรรมชาติ`,
    noSpawnHint: "อาหารจึงช่วยไม่ได้ กดปุ่มด้านล่างเพื่อดูวิธีได้มา",
    noSpawnOther: "อาหารจึงช่วยไม่ได้ ดูวิธีได้มาในหน้าคลัง",
    nothingHelps: "ที่นี่ไม่ต้องใช้อาหาร",
    nothingHelpsHint: "โอกาสสูงเกือบเต็มที่แล้ว อาหารเพิ่มได้ไม่ถึง 3%",
    notes: (r, mealCap) => [
      "%: โอกาสที่การเกิด 1 ครั้งจะเป็นตัวที่เลือก",
      ...(mealCap ? [`อาหารที่กิน: ไม่เพิ่มความหายาก ที่นี่ได้ไม่เกิน ${mealCap}`, `ผลของอาหาร: ระยะ ${r.distance} บล็อก นาน ${r.minutes} นาที กินซ้อนได้ ${r.maxMeals} อย่าง`] : []),
      `อยากได้ตัวหายาก: ใส่แคร์รอตทองหรือแอปเปิ้ลทองใน ${mealCap ? "Poké Snack" : "Poké Bait"}`,
      "คุ้มสุด: ได้ % เพิ่มมากสุดต่อวัตถุดิบ 1 ชิ้น ไม่นับสูตรแอปเปิ้ลทองร่ายมนตร์",
      "จุดที่ยืน: มีทั้งบกและน้ำ โอกาสจะต่ำลง",
    ],
  },
  builds: {
    open: "จัดเซ็ตไว้สู้",
    openForTrainer: "จัดเซ็ตสู้ทีมนี้",
    title: "จัดเซ็ต",
    subtitle: "จัดทีม 6 ตัว พร้อมแนะนำท่า ไอเทม และ EV ใช้เฉพาะท่าที่เรียนได้และไอเทมที่หาได้ใน Cobbleverse",
    pickHint: "เลือกโปเกม่อนตัวแรกเพื่อดูเซ็ตแนะนำและเริ่มจัดทีม",
    pickForTeam: "เพิ่มโปเกม่อนเข้าทีม",
    pickForSlot: (slot) => `โปเกม่อนในช่อง ${slot}`,
    team: "ทีมของฉัน",
    overview: "ภาพรวมทีม",
    addToTeam: "เพิ่มเข้าทีม",
    emptySlot: "เพิ่ม",
    removeFromTeam: "เอาออกจากทีม",
    clearTeam: "ล้างทีม",
    teamCleared: "ล้างทีมแล้ว",
    undo: "เลิกทำ",
    transformNote: (label, needs, delta) => `เซ็ตนี้คิดจากร่าง ${label}: ใช้ ${needs} แปลงร่างระหว่างสู้ ค่าพลังรวม ${delta}`,
    powersTitle: "พลังพิเศษเฉพาะตัว",
    powersHint: "ไม่ได้รวมในผลคำนวณการเจอศัตรู",
    gmaxTurns: "HP ×1.5 ถึง ×2 นาน 3 เทิร์น ต้องอยู่ใกล้ Power Spot",
    zReady: (move) => `มีท่า ${move} ในเซ็ตนี้แล้ว`,
    zNeeds: (move) => `ต้องใส่ท่า ${move} แทนท่าใดท่าหนึ่งในเซ็ตนี้`,
    copyLink: "คัดลอกลิงก์ทีม",
    copied: "คัดลอกแล้ว",
    sharedTeam: "ทีมนี้มาจากลิงก์ ทีมเดิมของคุณยังอยู่",
    backToMine: "กลับไปทีมของฉัน",
    keepShared: "ใช้ทีมนี้แทนทีมเดิม",
    teamFull: (name) => `ทีมเต็มแล้ว ให้ ${name} มาแทนตัวไหน`,
    swapHint: "กดตัวที่จะเอาออกจากทีม",
    swapBest: "แนะนำ",
    takeOut: "เอาตัวนี้ออก",
    swapWins: (wins, total) => `ทีมจะได้เปรียบศัตรู ${wins}/${total} ตัว`,
    swapWeak: (types) => (types ? `ทีมจะแพ้ทาง ${types} ธาตุ` : "ทีมจะไม่มีจุดอ่อนร่วม"),
    swapAny: (result) => `ไม่ว่าเอาตัวไหนออก ${result}`,
    lookFirst: "ดูเซ็ตก่อน",
    notInTeam: (name) => `${name} ยังไม่อยู่ในทีม เพราะทีมเต็มแล้ว`,
    chooseSwap: "เลือกตัวที่จะเอาออก",
    cancel: "ไม่เพิ่ม",
    teamTypesTitle: "จุดอ่อนของทีม",
    teamTypesNeedTwo: "เพิ่มอย่างน้อย 2 ตัวเพื่อดูธาตุที่แพ้ร่วมกัน",
    weaknessesTitle: "ธาตุที่แพ้ร่วมกัน",
    weaknessesHint: "แพ้ทางตั้งแต่ 2 ตัว และมีตัวที่ทนได้น้อยกว่า",
    weakCount: (weak, resist) => `แพ้ ${weak} · ทน ${resist}`,
    noWeaknesses: "ไม่มีธาตุที่ทีมแพ้ร่วมกัน",
    uncoveredTitle: "ธาตุที่ยังไม่มีใครตีชนะทาง",
    uncoveredHint: "คิดจากท่าในเซ็ตที่เลือกของทุกตัว",
    allCovered: "ทีมมีท่าที่ชนะทางครบทุกธาตุ",
    teamMatchups: (name) => `ส่งใครสู้ทีมของ ${name}`,
    unhandled: (names) => `ทั้งทีมยังรับมือไม่ได้: ${names}`,
    send: "ส่ง",
    othersToo: (names) => `ตัวอื่นที่ได้เปรียบ: ${names}`,
    suggestTitle: "ตัวที่ควรเพิ่ม",
    suggestHint: "หาตัวที่อุดจุดอ่อนของทีมนี้ จากโปเกม่อนทุกตัวที่มีได้ในเลเวลนี้",
    suggestHintFoe: (name) => `หาตัวที่ช่วยสู้ทีมของ ${name} จากโปเกม่อนทุกตัวที่มีได้ในเลเวลนี้`,
    suggestStart: "หาตัวที่ควรเพิ่ม",
    suggestLoading: "กำลังเทียบโปเกม่อนทุกตัว",
    suggestNone: "ไม่มีตัวที่ตรงเงื่อนไข ลองเลือกความหายากให้กว้างขึ้น",
    suggestSpare: "ทีมนี้ได้เปรียบศัตรูครบทุกตัวแล้ว ด้านล่างคือตัวสำรองที่ดี",
    rarityLimits: {
      Common: "ทั่วไปเท่านั้น",
      Uncommon: "ถึงค่อนข้างหายาก",
      Rare: "ถึงหายาก",
      "Ultra-Rare": "ทั้งหมด ไม่รวมตัวในตำนาน",
      special: "ทั้งหมด รวมตัวในตำนาน",
    },
    foundAs: (name, rarity) => `หาจาก ${name} (${rarity})`,
    fillsGap: "ช่วยจุดที่ทีมยังไม่ได้เปรียบ",
    beatsWith: (foe, move) => `ได้เปรียบ ${foe}${move ? ` ใช้ ${move}` : ""}`,
    moreGaps: (count) => `และอีก ${count} ตัว`,
    reasonWins: (wins, total) => `ได้เปรียบศัตรู ${wins}/${total} ตัว`,
    resistsTitle: "ทนธาตุที่ทีมแพ้",
    coversTitle: "ตีธาตุที่ทีมยังตีไม่แรง",
    reasonStats: "ค่าพลังรวมสูง เข้ากับทีมได้โดยไม่เพิ่มจุดอ่อนมาก",
    level: "เลเวล",
    form: "ร่าง",
    opponent: "จะสู้กับใคร (ไม่บังคับ)",
    noOpponent: "ยังไม่ได้เลือก ตอนนี้แสดงเซ็ตทั่วไป",
    pickOpponent: "เลือกคู่ต่อสู้",
    changeOpponent: "เปลี่ยน",
    clearOpponent: "ไม่ระบุคู่ต่อสู้",
    levelMovesOnly: "ใช้เฉพาะท่าที่ได้จากเลเวล (ยังไม่มี TM หรือท่า Egg)",
    none: "ยังไม่มีท่าให้แนะนำ",
    noneHint: "ลองเพิ่มเลเวล หรือปิดตัวเลือกใช้เฉพาะท่าจากเลเวล",
    setLabel: "รูปแบบเซ็ต",
    roles: {
      "Fast Attacker": "บุกเร็ว",
      "Setup Sweeper": "เพิ่มพลังแล้วบุก",
      Wallbreaker: "เจาะตัวรับ",
      "Tera Blast user": "บุกด้วย Tera Blast",
      "Bulky Attacker": "บุกแบบอึด",
      "Bulky Setup": "อึดและเพิ่มพลัง",
      "Fast Bulky Setup": "เพิ่มพลังไว",
      "Bulky Support": "ตัวรับ / ซัพพอร์ต",
      "Fast Support": "ซัพพอร์ตเร็ว",
      "AV Pivot": "รับแล้วสลับ",
      "Z-Move user": "บุกด้วย Z-Move",
      Staller: "ตัวถ่วงเวลา",
      Standard: "มาตรฐาน",
    },
    customRole: "คำนวณจากค่าพลัง",
    winsShort: (wins, total) => `ได้เปรียบ ${wins}/${total}`,
    adapted: "บางท่าในเซ็ตเต็มยังเรียนไม่ได้ จึงเติมด้วยท่าที่ดีที่สุดที่มีตอนนี้",
    borrowed: (name) => `ปรับจากเซ็ตของ ${name} ซึ่งเป็นร่างสุดท้าย`,
    tailored: (added, removed) => `ปรับท่าให้เหมาะกับทีมนี้: ใส่ ${added} แทน ${removed}`,
    moves: "ท่า",
    items: "ไอเทม",
    mainItem: "แนะนำ",
    otherItems: "ใช้แทนได้",
    itemSources: { craft: "คราฟต์ได้", shop: "ซื้อได้", loot: "ดรอป / หีบ", gacha: "กาชา" },
    megaNote: "ใช้แปลงร่าง Mega ระหว่างสู้",
    zNote: "ใช้ท่า Z-Move ได้ 1 ครั้งต่อการต่อสู้",
    ability: "อบิลิตี้",
    nature: "นิสัย",
    natureNeutral: "ไม่เปลี่ยนค่าพลัง",
    fixTitle: "ตัวของคุณยังไม่ตรงเซ็ต?",
    fixNote: "กดเรื่องที่ยังไม่ตรง ดูว่าต้องใช้อะไรแก้",
    fixIv: "31 ทุกค่า",
    evs: "นิสัยและ EV",
    plans: {
      fastAttack: "เน้นโจมตีก่อนและแรง",
      bulkyAttack: "เน้นยืนรับแล้วโจมตีแรง",
      physicalWall: "เน้นรับท่ากายภาพ",
      specialWall: "เน้นรับท่าพิเศษ",
    },
    statsAt: (level) => `ค่าพลังจริงที่ Lv.${level} (IV เต็ม) และ EV ที่ควรเก็บ`,
    tera: "ธาตุ Tera",
    kinds: {
      setup: "เพิ่มพลังก่อนบุก",
      heal: "ฟื้น HP ให้อยู่นาน",
      hazard: "วางกับดักใส่ตัวที่สลับเข้ามา",
      screen: "ลดดาเมจให้ทั้งทีม",
      field: "เปลี่ยนสภาพสนามให้ได้เปรียบ",
      status: "ทำให้ศัตรูติดสถานะ",
      pivot: "สลับตัวออกอย่างปลอดภัย",
      protect: "กันท่าและถ่วงเวลา",
      support: "ก่อกวนหรือช่วยทีม",
    },
    stabMove: "ท่าหลัก ธาตุตรงกับตัวเอง",
    covers: (types) => `ชนะทาง ${types}`,
    neutralMove: "ท่าโจมตีเสริม",
    matchups: (name) => `เจอทีมของ ${name}`,
    matchupsHint: "เปลี่ยนร่างของศัตรูได้ ผลจะคิดใหม่ให้",
    verdicts: { good: "ได้เปรียบ", even: "สูสี", avoid: "ควรเลี่ยง" },
    faster: "เราเร็วกว่า",
    slower: "ศัตรูเร็วกว่า",
    use: "ใช้",
    nothingWorks: "ไม่มีท่าที่ทำดาเมจได้",
    foeBest: "ท่าแรงสุดของศัตรู",
    firstTurns: (turns) => `ศัตรูใช้ท่า Max ${turns} เทิร์นแรก`,
    once: "ศัตรูใช้ Z-Move (ครั้งเดียว)",
    afterwards: "หลังจากนั้น",
    allSpecial: "ใช้ร่างพิเศษทุกตัว",
    allNormal: "ร่างปกติทุกตัว",
    foeNothing: "ศัตรูทำดาเมจใส่เราไม่ได้",
    ofHp: (min, max) => `${min}–${max}% ของ HP`,
    limits:
      "คิดแบบ 1 ต่อ 1 ไม่รวมสภาพอากาศ การเพิ่มพลัง การฟื้น HP และการสลับตัว",
  },

  feedbackLabel: "แจ้งปัญหา / เสนอแนะ",
  feedbackShort: "แจ้งปัญหา",
  aboutLabel: "ที่มาข้อมูล",
  notesTitle: "ควรรู้",

  shiny: {
    title: "หา Shiny",
    subtitle: "เลือกตัวที่อยากได้ แล้วดูว่าวิธีไหนมีโอกาส Shiny สูงสุด",
    open: "หา Shiny",
    pick: "โปเกม่อนที่อยากได้ตัว Shiny",
    clear: "ล้างที่เลือก",
    examples: "เลือกโปเกม่อนที่อยากได้",
    examplesHint: "ค้นหาด้านบน หรือลองตัวอย่างเหล่านี้",
    normal: (rate) => `โอกาส Shiny ปกติ 1 ใน ${rate}`,
    againTitle: "เรียกซ้ำเพื่อลุ้น Shiny",
    againHint: "ตัวในตำนานที่เรียกจากแท่น สุ่ม Shiny ใหม่ทุกครั้งที่เรียก กดที่ชื่อเพื่อดูวิธี",
    again: {
      same: { label: "ใช้แท่นเดิมซ้ำได้", text: "แท่นไม่หาย และหาไอเทมเรียกใหม่ได้เรื่อย ๆ" },
      item: { label: "แท่นเดิมได้ แต่ไอเทมจำกัด", text: "แท่นไม่หาย แต่ไอเทมเรียกหาใหม่ได้ยาก" },
      new: { label: "ต้องหาสถานที่ใหม่", text: "แท่นหายไปหลังเรียก 1 ครั้ง" },
    },
    methods: {
      sure: { name: "ได้ Shiny แน่นอน", per: "" },
      altar: { name: "เรียกที่แท่น", per: "ต่อการเรียก 1 ครั้ง" },
      meal: { name: "กินอาหารเพิ่ม Shiny", per: "ต่อตัวที่เกิดใกล้คุณ" },
      snack: { name: "วาง Poké Snack", per: "ต่อตัวที่ถูกเรียกมา" },
      bait: { name: "ตกปลาด้วย Poké Bait", per: "ต่อตัวที่ตกได้" },
      fossil: { name: "ชุบฟอสซิล", per: "ต่อการชุบ 1 ครั้ง" },
      porygon: { name: "ใส่แผ่นใน Monitor", per: "ต่อตัวที่ออกมา" },
      breed: { name: "ฟักไข่", per: "ต่อไข่ 1 ฟอง" },
    },
    best: "โอกาสสูงสุด",
    ways: "เลือกวิธีที่จะใช้",
    waysHint: "เรียงจากโอกาสสูงสุด กดเพื่อดูวิธีทำ",
    oneIn: (n) => `1 ใน ${n}`,
    certain: "100%",
    times: (n) => `×${n} ของโอกาสปกติ`,
    triesTitle: "ต้องลองประมาณกี่ครั้ง",
    tries: (n) => `${n} ครั้ง`,
    triesFor: (share) => `มีโอกาสได้ ${share}`,
    shownAbove: "ตัวเลขที่แสดงด้านบน",
    evolve: (name) => `หา ${name} แบบ Shiny แล้ววิวัฒนาการ`,
    how: "วิธีทำ",
    compare: "เทียบโอกาส",
    steps: {
      gift: "มีวิธีที่ได้ตัว Shiny แน่นอน ดูในหัวข้อ \"ควรรู้\" ของวิธีได้มา",
      meal: (item, nugget, slots) => `ทำ ${item} ใน Campfire Pot ใส่ ${nugget} ${slots} ชิ้นในช่องเครื่องปรุง แล้วกิน`,
      mealTime: (minutes, distance) => `อยู่ได้ ${minutes} นาที มีผลกับตัวที่เกิดเองในระยะ ${distance} บล็อก ไม่มีผลกับ Poké Snack และการตกปลา`,
      mealMix: "กินคู่กับอาหารที่ทำให้ตัวนี้เกิดง่ายขึ้นได้ ดูที่ปุ่มด้านล่าง",
      snack: (item, slots) => `ทำ ${item} ใน Campfire Pot ใส่เครื่องปรุง ${slots} ชิ้นตามตาราง แล้ววางในที่ที่ตัวนี้เกิด`,
      snackSpawns: (n) => `หนึ่งชิ้นเรียกได้ ${n} ตัว สุ่ม Shiny แยกกันทุกตัว แต่ไม่ได้เป็นตัวที่ต้องการทุกตัว`,
      bait: (item, slots) => `ทำ ${item} ใน Campfire Pot ใส่เครื่องปรุง ${slots} ชิ้นตามตาราง แล้วใส่เบ็ดไปตกในที่ที่ตัวนี้เกิด`,
      starf: "Starf Berry มีโอกาสกลายพันธุ์ออกมาเมื่อปลูก Pomeg Berry ติดกับ Grepa Berry หรือ Hondew Berry",
      altar: "สุ่ม Shiny ใหม่ทุกครั้งที่เรียก",
      fossil: (items) => `ใส่ ${items} ในเครื่อง Resurrection Machine`,
      machine: "เติมวัตถุดิบอินทรีย์จนเต็ม แล้วรอจนเสร็จ",
      porygon: (upgrade) => `ใส่ ${upgrade} ใน Monitor ได้ Porygon หรือ Porygon2 (20%)`,
      porygonZ: (disc) => `ใส่ ${disc} ใน Monitor มีโอกาส 50% ได้ Porygon-Z`,
      breed: "ใส่ใน Pasture Block คู่กับ Ditto หรือคู่ที่อยู่กลุ่มไข่เดียวกัน",
      breedForeign: "ให้พ่อแม่มาจากผู้เล่นคนละคน เช่น แลกกับเพื่อนมาหนึ่งตัว",
      breedTime: (min, max) => `ได้ไข่ 1 ฟองทุก ${min}-${max} นาที`,
    },
    rows: {
      plain: "ไม่ใส่เครื่องปรุง",
      foreign: "พ่อแม่คนละเจ้าของ",
      sameTrainer: "พ่อแม่เจ้าของเดียวกัน",
      oneShiny: "มีพ่อหรือแม่ Shiny 1 ตัว",
      twoShiny: "พ่อแม่ Shiny ทั้งคู่",
    },
    findFood: "หาที่เกิดและอาหารช่วย",
    none: (name) => `ไม่มีวิธีเพิ่มโอกาส Shiny ของ ${name}`,
    noneHint: (rate) => `ตัวที่ได้มามีโอกาส Shiny ตามปกติ 1 ใน ${rate}`,
    notes: (rate) => [
      `โอกาสปกติ: 1 ใน ${rate} รวมอยู่ในตัวเลขทุกวิธีแล้ว`,
      "โอกาสสูงสุด: เทียบต่อการลอง 1 ครั้ง บางวิธีโอกาสต่ำกว่าแต่ลองได้เร็วกว่า",
      "ลองครบแล้วไม่ได้: เกิดขึ้นได้ เพราะสุ่มใหม่ทุกครั้ง",
      "วิวัฒนาการ: ยังเป็น Shiny เหมือนเดิม",
    ],
  },
  breeding: {
    clearGoals: "ล้างที่เลือก",
    setsTitle: "กดเลือกตามเซ็ตแนะนำ",
    ownGoals: "หรือเลือกเอง",
    owners: "พ่อแม่มาจากผู้เล่น",
    oneOwner: "คนเดียวกัน",
    twoOwners: "คนละคน (โอกาส ×2)",
    eggs: (n) => `${n} ฟอง`,
    everyEggShort: "ได้ตามที่เลือกทุกฟอง",
    waiting: (time) => `รอไข่ราว ${time} ถ้าใช้ Pasture Block บล็อกเดียว`,
    needsIvs: (n) => `IV เต็ม ${n} ค่า`,
    holds: (item) => `ถือ ${item}`,
    findPair: "หาคู่",
    pairAny: (names) => `ใช้ ${names} ตัวไหนก็ได้ คู่กับ Ditto ไม่ต้องดูเพศ`,
    pairOne: (name) => `ใช้ ${name} คู่กับ Ditto ไม่ต้องดูเพศ`,
    title: "ผสมพันธุ์",
    subtitle: "เลือกตัวที่อยากได้และสิ่งที่ต้องการ แล้วดูว่าใช้คู่ไหน ถืออะไร และต้องฟักกี่ฟอง",
    open: "วางแผนผสมพันธุ์",
    openSet: "ผสมพันธุ์ให้ได้เซ็ตนี้",
    pick: "โปเกม่อนที่อยากได้",
    clear: "ล้าง",
    examples: "เลือกโปเกม่อนเพื่อเริ่ม",
    examplesHint: "พิมพ์ชื่อด้านบน หรือลองกดตัวอย่าง",
    hatchesAs: (name) => `ฟักออกมาเป็น ${name} แล้วค่อยวิวัฒนาการ`,
    chance: "โอกาสต่อฟอง",
    average: "ต้องใช้ไข่เฉลี่ย",
    most: "ให้มีโอกาส 90%",
    time: (hours) => (hours < 1.5 ? `${Math.round(hours * 60)} นาที` : `${Math.round(hours).toLocaleString("en")} ชั่วโมง`),
    parts: { ivs: "IV", hidden: "อบิลิตี้ซ่อน", shiny: "Shiny", species: "ได้ตัวนี้" },
    everyEgg: "ไข่ทุกฟองได้ตัวนี้",
    everyEggGoal: "ไข่ทุกฟองได้ตามที่เลือก",
    everyEggHint: "เลือกเป้าหมาย ถ้าอยากได้มากกว่านี้",
    tooMany: "ตั้งหลายเป้าพร้อมกันต้องใช้ไข่มาก แนะนำให้ทำ IV กับอบิลิตี้ก่อน แล้วใช้ตัวที่ได้เป็นพ่อแม่เพื่อหา Shiny ต่อ",
    none: (name) => `${name} ผสมพันธุ์ไม่ได้`,
    noneHint: "ตัวนี้ไม่ออกจากไข่ ต้องหาด้วยวิธีอื่น",
    noneDitto: "Ditto ไม่ออกจากไข่ แต่ใช้เป็นคู่ให้ตัวอื่นที่ผสมพันธุ์ได้",
    goals: "อยากได้อะไรบ้าง",
    iv: "IV 31",
    ivNote: "ค่าพลังประจำตัวเต็ม",
    nature: "Nature",
    natureNote: "เพิ่มค่าหนึ่ง ลดอีกค่า",
    noHidden: "ตัวนี้ไม่มีให้เลือก",
    shinyNote: "สีพิเศษ",
    movesNote: (max) => `เลือกได้ไม่เกิน ${max} ท่า`,
    noMoves: "ตัวนี้ไม่มี Egg Move",
    planTitle: "ทำตามนี้",
    pairTitle: "คู่ที่ใช้",
    dittoOnly: "ตัวนี้ใช้ได้กับ Ditto เท่านั้น",
    dittoHint: (raid) => `Ditto ใช้ได้กับทุกตัวที่ผสมพันธุ์ได้${raid ? ` ตัวจาก Raid ${raid[0]}★ มี IV เต็มอย่างน้อย ${raid[1]} ค่า จึงเหมาะเป็นพ่อแม่` : ""}`,
    dittoSpawn: "ดูที่เกิด Ditto",
    dittoRaid: (stars) => `Ditto ใน Raid ${stars}★`,
    prepareTitle: "เตรียมพ่อแม่",
    needIvs: "ตัวเลขไข่คิดจากพ่อแม่ที่มี IV 31 ครบทั้งคู่ ถ้ายังไม่ครบ ให้ใช้ลูกที่ดีกว่ามาเป็นพ่อแม่แทนไปเรื่อย ๆ",
    needHidden: (ability, chance, normal) => `แม่ต้องมีอบิลิตี้ซ่อนอยู่แล้ว (ร่างนี้คือ ${ability}) ลูกจะได้ ${chance} แม่ธรรมดาให้ได้แค่ ${normal} ถ้าคู่กับ Ditto ให้ดูที่ตัวที่ไม่ใช่ Ditto`,
    needShiny: "ไข่มีโอกาส Shiny สูงกว่าตัวที่เกิดเองอยู่แล้ว และเพิ่มเป็น 2 เท่าถ้าพ่อแม่มาจากผู้เล่นคนละคน เช่น แลกกับเพื่อนมาหนึ่งตัว",
    needForeign: "ใช้พ่อหรือแม่ที่ได้จากผู้เล่นคนอื่นหนึ่งตัว เช่น แลกกับเพื่อน",
    shinyPage: "ดูวิธีอื่นในหน้า Shiny",
    held: {
      ivs: "ให้ตัวไหนถือก็ได้ ลูกจะได้ IV จากพ่อแม่ 5 ค่า แทนที่จะเป็น 3",
      power: (stat) => `ให้ตัวที่มี ${stat} 31 ถือ ลูกจะได้ค่านี้แน่นอน`,
      nature: (nature) => `ให้ตัวที่เป็น ${nature} ถือ ลูกจะได้ Nature นี้ทุกฟอง`,
      lightBall: "ให้ตัวไหนถือก็ได้ Pichu ที่ฟักออกมาจะมี Volt Tackle",
      mirror: "ให้ตัวที่จะเรียนท่าถือ ใช้แล้วไม่หาย",
    },
    eggTitle: "รอไข่",
    eggStart: "ใส่ทั้งคู่ในบล็อกนี้ แล้วกดปุ่มเปิดผสมพันธุ์ในหน้าต่างของบล็อก",
    eggTime: (min, max, eggs) => `ได้ไข่ 1 ฟองทุก ${min}-${max} นาที เก็บไว้ในบล็อกได้ ${eggs} ฟอง คลิกขวาที่บล็อกเพื่อหยิบ`,
    eggOther: (name) => `ไข่ครึ่งหนึ่งจะเป็น ${name}`,
    hatchTitle: (minutes) => `ฟักไข่ ${minutes} นาที`,
    hatchTime: "เก็บไข่ไว้ในช่องเก็บของ ฟักหลายฟองพร้อมกันได้",
    hatchFast: "เหลือครึ่งเวลาถ้าในทีมมีตัวที่มีอบิลิตี้ Flame Body, Magma Armor หรือ Steam Engine",
    hatchEvolve: (baby, name) => `วิวัฒนาการ ${baby} เป็น ${name}`,
    moveTitle: "เพิ่ม Egg Move ด้วย Mirror Herb",
    moveHow: (name, seconds) => `ให้ ${name} ที่ฟักแล้วถือ Mirror Herb แล้วใส่ Pasture Block เดียวกับตัวที่มีท่านี้ รอราว ${seconds} วินาที ท่าจะไปอยู่ในรายการที่สลับมาใช้ได้ ตัวที่ให้ท่าเป็นสายพันธุ์ใดก็ได้`,
    moveFrom: (move) => `หา ${move} จาก`,
    moveFromNone: "ไม่มีตัวไหนเรียนท่านี้เองได้ ต้องใช้ตัวที่มีท่านี้อยู่แล้ว",
    moveBuy: (emeralds, gems, gem) => `หรือซื้อจากชาวบ้านอาชีพ Pokémon Breeder: ${emeralds} Emerald + ${gem} ${gems} ชิ้น`,
    moveOr: "อีกวิธีคือใช้พ่อที่มีท่านี้ผสมโดยตรง ตัวที่ให้ท่าได้ขึ้นเป็นอันดับแรกในรายการคู่ด้านล่าง",
    whereToGet: "วิธีหา",
    buy: (price, shop) => `ซื้อ ${price.toLocaleString("en-US")} CobbleDollars ที่${shop}`,
    craft: "คราฟต์ด้วย",
    cook: "ปรุงใน Campfire Pot ด้วย",
    craftMakes: (n) => `คราฟต์ด้วย (ได้ ${n} ชิ้น)`,
    dropsFrom: (names) => `ดรอปจาก ${names}`,
    alsoIn: (places) => `มีใน ${places}`,
    places: {
      mine: "แร่ที่ขุดได้",
      chest: "หีบสมบัติบางแห่ง",
      trainer: "ของรางวัลจากเทรนเนอร์",
      dig: "การขุดซากโบราณ",
      fishing: "การตกปลา",
      expedition: "ของรางวัลจาก Expedition Board (ส่วนเสริม)",
      raid: "ของรางวัลจาก Raid Den",
      gacha: "กาชา (แพ็กเสริม)",
    },
    partnersTitle: "คู่อื่นที่ใช้ได้",
    partnersHint: (groups) => `ใช้ตัวเมียของสายนี้ กับตัวผู้ที่อยู่กลุ่มไข่เดียวกัน (${groups}) เรียงจากตัวที่หาง่าย กดเพื่อดูที่เกิด`,
    partnersSame: (name) => `ตัวผู้กับตัวเมียในสายของ ${name} เองก็ได้`,
    seeSpawn: "ดูที่เกิด",
    rules: [
      "คู่: เพศผู้กับเพศเมียกลุ่มไข่เดียวกัน หรือตัวใดก็ได้กับ Ditto (Ditto คู่กันไม่ได้)",
      "ลูก: ร่างแรกในสายของแม่ ถ้าคู่กับ Ditto ดูที่อีกตัว",
      "IV: ได้จากพ่อแม่ 3 ค่า หรือ 5 ค่าถ้ามี Destiny Knot ที่เหลือสุ่ม",
      "Nature: สุ่ม หรือได้ตามตัวที่ถือ Everstone",
      "อบิลิตี้: ได้ตามแม่ 80% หรือ 60% ถ้าเป็นอบิลิตี้ซ่อน",
      "Egg Move: ได้จากทั้งพ่อและแม่ ถ้าเกิน 4 ท่าจะสุ่มเหลือ 4",
      "บอล: ได้ตามแม่ ชนิดเดียวกันสุ่มจากทั้งคู่ ยกเว้น Master และ Cherish Ball จะเป็น Poké Ball",
      "หลายคู่ในบล็อกเดียว: สุ่มว่าได้ไข่คู่ไหน ใส่คู่เดียวดีที่สุด",
      "จำนวนไข่: เป็นค่าเฉลี่ย",
    ],
  },
  catching: {
    title: "จับโปเกม่อน",
    subtitle: "เลือกตัวที่อยากจับ แล้วดูว่าใช้บอลไหนดี โอกาสเท่าไร และควรเตรียมกี่ลูก",
    open: "จับอย่างไร",
    pick: "โปเกม่อนที่อยากจับ",
    clear: "เริ่มใหม่",
    examples: "เลือกโปเกม่อนที่อยากจับ",
    examplesHint: "พิมพ์ชื่อในช่องด้านบน หรือลองกดตัวอย่าง",
    situation: "สถานการณ์",
    rate: (rate) => `อัตราจับ ${rate} จาก 255`,
    hpLabel: "เลือดที่เหลือ",
    hp: { full: "เต็ม", half: "ครึ่ง", low: "1 ใน 5", one: "1 HP" },
    statusLabel: "สถานะ",
    status: { none: "ปกติ", weak: "อัมพาต ไหม้ พิษ", sleep: "หลับ" },
    whereLabel: "ปาบอลตอนไหน",
    inBattle: "ระหว่างต่อสู้",
    outBattle: "ไม่ได้ต่อสู้",
    more: "เลเวลและเงื่อนไขอื่น",
    level: "เลเวลของตัวที่จะจับ",
    ownLevel: "เลเวลตัวเก่งสุดของเรา",
    conditions: {
      late: "สู้มาแล้ว 10 เทิร์น",
      dim: "ที่มืด (แสง 1–7)",
      dark: "มืดสนิท (แสง 0)",
      water: "ตัวจมอยู่ในน้ำ",
      wilds: "ป่าหรือทุ่งราบ",
      moon: "คืนพระจันทร์เต็มดวง",
      fished: "ตกขึ้นมาด้วยเบ็ด",
      caught: "เคยจับชนิดนี้แล้ว",
      mate: "ตัวเราคนละเพศ",
      twin: "คนละเพศและชนิดเดียวกัน",
    },
    meal: "กินอาหารเพิ่มโอกาสก่อน",
    moreHint: "เช่น ที่มืด ในน้ำ หรือเคยจับแล้ว",
    tipsHint: "กดเพื่อดูว่าบอลที่แนะนำเปลี่ยนเป็นอะไร",
    tipsHintOnce: "เทียบกับบอลที่ปาซ้ำได้ กดเพื่อดูบอลที่แนะนำใหม่",
    reset: "กลับเป็นค่าเริ่มต้น",
    recommended: "บอลที่แนะนำ",
    best: "โอกาสสูงสุด",
    cheapest: "จ่ายน้อยสุด",
    bring: (count) => `เตรียม ${count.toLocaleString("en-US")} ลูก`,
    bringNote: "% ต่อการปา 1 ลูก · เตรียมตามจำนวนนี้มีโอกาสจับได้ 90%",
    onlyFirst: "ปาเป็นลูกแรกลูกเดียว",
    cost: (total) => `รวม ${total} CobbleDollars`,
    each: (price) => `ลูกละ ${price}`,
    noShop: "ไม่มีขาย",
    needs: {
      out: "×1.5 เมื่อไม่ได้ต่อสู้",
      fast: "×4 กับตัวที่ Speed พื้นฐาน 100 ขึ้นไป",
      heavy: "×1.5 ตั้งแต่ 100 กก., ×2.5 ตั้งแต่ 200 กก., ×4 ตั้งแต่ 300 กก.",
      net: "×3 กับธาตุน้ำหรือแมลง",
      nest: "ดีขึ้นเมื่อเลเวลต่ำกว่า 30 สูงสุด ×4 ที่เลเวล 1",
      level: "×2 เมื่อตัวที่เราใช้สู้เลเวลสูงกว่า, ×3 เมื่อเกิน 2 เท่า, ×4 เมื่อเกิน 4 เท่า",
      love: "×2.5 เมื่อตัวที่เราใช้สู้คนละเพศ, ×8 ถ้าเป็นชนิดเดียวกันด้วย",
      moon: "×4 ในคืนพระจันทร์เต็มดวง คืนใกล้เคียงได้ ×2.5 และ ×1.5",
      dusk: "×3 เมื่อแสง 1–7, ×3.5 เมื่อมืดสนิท",
      water: "×3.5 กับตัวที่จมอยู่ในน้ำ",
      wilds: "×2.5 ในป่าหรือทุ่งราบ",
      fished: "×4 กับตัวที่ตกขึ้นมาด้วยเบ็ด",
      caught: "×3.5 กับชนิดที่เคยจับแล้ว",
      timer: "เพิ่มขึ้นทุกเทิร์น สูงสุด ×4 ที่เทิร์น 10",
      quick: "×5 ในเทิร์นแรก และได้โบนัสแค่ลูกแรก",
      sleep: "×4 กับตัวที่หลับ",
      beast: "×5 กับ Ultra Beast ตัวอื่นเหลือ ×0.1",
      always: "จับได้แน่นอน",
    },
    outleveled: "เลเวลเราต่ำกว่าตัวนี้ 50 เลเวลขึ้นไป อัตราจับจึงเหลือ 1 ใน 10 ใช้ทีมที่เลเวลสูงขึ้น หรือปาตอนไม่ได้ต่อสู้",
    tipsTitle: "ทำอย่างไรให้โอกาสสูงขึ้น",
    tips: {
      battle: "เริ่มต่อสู้ก่อนปาบอล",
      one: "ลดเลือดให้เหลือ 1 HP เช่น ใช้ท่า False Swipe",
      sleep: "ทำให้หลับ",
      late: "สู้ให้ครบ 10 เทิร์น",
      dim: "สู้ในที่มืด",
    },
    tipMeal: (name) => `กิน ${name} ก่อนจับ`,
    with: (ball) => `เมื่อใช้ ${ball}`,
    allBalls: "ดูบอลทั้งหมดและเงื่อนไข",
    flat: (times) => `×${times} เสมอ`,
    sameAs: (names) => `โอกาสเท่ากับ Poké Ball: ${names}`,
    sameStrong: (names) => `โอกาสเท่ากับ Great Ball หรือ Ultra Ball และไม่ถูกกว่า: ${names}`,
    rules: [
      "ตัวคูณของบอล: คูณอัตราจับ ไม่ได้คูณ % ตรง ๆ",
      "ไม่ได้ต่อสู้: อัตราจับเหลือครึ่งเดียว",
      "แช่แข็ง: ได้โบนัสเท่ากับหลับ แต่ใช้กับ Dream Ball ไม่ได้",
      "ต่ำกว่า Lv. 9: จับง่ายขึ้น",
      "Golden Candied Razz Berry: ใส่ Gold Nugget เพิ่มได้ชิ้นละ 0.5 สูงสุด ×3",
      "จับคริติคอล: ไม่ได้รวมไว้ มีโอกาสเกิดเมื่อจับเกิน 30 ชนิด",
      "Raid Den: ใช้ระบบจับแยก ไม่รวมในหน้านี้",
    ],
  },
  evolution: {
    title: "วิวัฒนาการ",
    subtitle: "ดูว่าโปเกม่อนวิวัฒนาการอย่างไร หาไอเทมได้จากไหน หรือเลือกจากไอเทมที่มี",
    open: "ดูวิธีวิวัฒนาการ",
    pick: "โปเกม่อน",
    views: { pokemon: "ค้นหาโปเกม่อน", items: "มีไอเทมนี้" },
    viewHints: { pokemon: "ดูว่าตัวนี้วิวัฒนาการอย่างไร", items: "ดูว่าไอเทมนี้ใช้กับใครได้" },
    allItems: "ไอเทมทั้งหมด",
    itemSearch: "ชื่อไอเทม หรือโปเกม่อน",
    groups: { stone: ["หินวิวัฒนาการ", "ใช้กับโปเกม่อนได้เลย"], use: ["ไอเทมอื่นที่ใช้ได้เลย", "ใช้กับโปเกม่อนได้เลย"], hold: ["ไอเทมที่ต้องให้ถือ", "ให้โปเกม่อนถือไว้ก่อนวิวัฒนาการ"] },
    noItems: "ไม่พบไอเทมที่ตรงกับที่ค้นหา",
    seeHow: (name) => `ดูวิธีวิวัฒนาการของ ${name}`,
    usedBy: (n) => `ใช้วิวัฒนาการได้ ${n} แบบ`,
    lineOf: (name) => `สายวิวัฒนาการของ ${name}`,
    or: " หรือ ",
    orElse: "หรือ",
    orTrade: "หรือแลกกับผู้เล่นอื่น",
    level: (n) => `Lv. ${n} ขึ้นไป`,
    useItem: (item) => `ใช้ ${item}`,
    tradeWith: (name) => `แลกกับ ${name}`,
    hold: (item) => `ถือ ${item}`,
    learned: (how) => (typeof how === "number" ? `เรียนได้ที่ Lv. ${how}` : { tm: "เรียนจาก TM", tutor: "เรียนจากผู้สอนท่า", egg: "ได้จากไข่", other: "เรียนด้วยวิธีพิเศษ" }[how]),
    moreBiomes: (n) => ` และอีก ${n} แห่ง`,
    allBiomes: (n) => `ดูไบโอมทั้ง ${n} แห่ง`,
    wildTitle: "ถ้าจับจากบางไบโอม",
    wildHint: (from, to, biomes) => `บางตัวในสายของ ${from} ที่จับใน ${biomes} หน้าตาปกติ แต่จะเป็น ${to} ด้วยเงื่อนไขนี้แทน`,
    needs: {
      friendship: (n) => `ความสนิท ${n} ขึ้นไป`,
      crits: (n) => `โจมตีติดคริติคอล ${n} ครั้งในการต่อสู้เดียว`,
      recoil: (n) => `เสีย HP จากแรงสะท้อนของท่ารวม ${n}`,
      damage: (n) => `เสีย HP รวม ${n} โดยไม่หมดสติ`,
      walk: (n) => `เดินด้วยกัน ${n} บล็อก`,
      coins: (n) => `ให้ Relic Coin ${n} เหรียญ`,
      netherite: (n) => `เคลือบด้วย Netherite Scrap ${n} ชิ้นขึ้นไป`,
      biomes: (names) => `อยู่ใน ${names}`,
      notBiomes: (names) => `ไม่อยู่ใน ${names}`,
      moveType: (type) => `มีท่าธาตุ${type}`,
      party: (name) => `มี ${name} ในทีม`,
      partyType: (type) => `มีโปเกม่อนธาตุ${type}ในทีม`,
      nature: (names) => `Nature: ${names}`,
      nickname: (names) => `ตั้งชื่อเล่นว่า ${names}`,
      rain: "ตอนฝนตก",
      overworld: "อยู่ใน Overworld",
      village: "อยู่ในหมู่บ้าน",
      allVivillon: "ทำความสำเร็จสะสม Vivillon ครบทุกลาย",
      fullMoon: "คืนพระจันทร์เต็มดวง",
      random: "สุ่มตั้งแต่เกิด",
      shed: "มี Poké Ball และช่องว่างในทีม",
      sweet: "ถือ Sweet ชิ้นใดก็ได้",
      time: { day: "ตอนกลางวัน", night: "ตอนกลางคืน", dusk: "ตอนพลบค่ำ" },
      gender: { male: "เพศผู้", female: "เพศเมีย" },
      move: (move, learned) => `มีท่า ${move} (${learned})`,
      use: (move, times, learned) => `ใช้ท่า ${move} ${times} ครั้ง (${learned})`,
      defeat: (count, name) => `ชนะ ${name} ${count} ตัว`,
    },
    tips: {
      friendship: "ให้ถือ Soothe Bell ความสนิทจะเพิ่มเร็วขึ้น",
      random: "แต่ละตัวถูกกำหนดไว้แล้วว่าจะเป็นแบบไหน เปลี่ยนไม่ได้",
      shed: "จะได้ Shedinja เพิ่มมาอีกตัวตอนที่ Nincada วิวัฒนาการเป็น Ninjask",
      coins: "Relic Coin Pouch นับเป็น 9 เหรียญ ส่วน Relic Coin Sack นับเป็น 81 เหรียญ",
      stats: "เทียบค่าพลังจริงของตัวนั้น ไม่ใช่ค่าพื้นฐาน",
      sweet: "Sweet กำหนดของตกแต่ง ส่วนช่วงเวลากำหนดสีครีม ดูสูตรของแต่ละชิ้นได้ที่ปุ่ม “มีไอเทมนี้”",
    },
    looks: {
      vivillon_wings: (n) => `ลายปีก ${n} แบบ`,
      tree: (n) => `ต้นไม้บนหลัง ${n} แบบ`,
      netherite_coating: (n) => `เคลือบ Netherite ${n} ระดับ (ไม่บังคับ)`,
      decoration: (n) => `ของตกแต่ง ${n} แบบ`,
      cream: (n) => `สีครีม ${n} แบบ`,
      punk_form: (n) => `${n} ร่างตาม Nature`,
    },
    stage: (n) => `ระดับ ${n}`,
    stageFull: "เต็มตัว",
    rules: [
      "วิธีกด: ให้อยู่ในทีม พอเงื่อนไขครบ เปิดเมนูของตัวนั้นแล้วยืนยัน",
      "เวลาและไบโอม: ครบเมื่อไรก็พร้อมทันที ไม่ต้องรอเลเวลอัป",
      "Link Cable: ใช้แทนการแลก ใช้แล้วหมดไป ถ้าต้องถือไอเทมก็ยังต้องถือ",
      "Everstone: ตัวที่ถืออยู่จะไม่วิวัฒนาการ",
      "ไบโอม: แพ็กที่เพิ่มไบโอมอาจมีที่อื่นให้ใช้ได้อีก",
    ],
  },
  raid: {
    title: "Raid Den",
    subtitle: "เจอคริสตัลแล้วควรสู้ยังไง ได้อะไร และตัวที่อยากได้อยู่ระดับไหน",
    open: "ดู Raid",
    stars: "คริสตัลกี่ดาว",
    crystal: "ธาตุของคริสตัล",
    startHint: "เลือกดาวและธาตุของคริสตัลที่เจอ เพื่อดูวิธีสู้และของรางวัล หรือค้นหาตัวที่อยากได้ด้านล่าง",
    forYou: "แนะนำ",
    forYouText: (cap, stars) => `ตอนนี้ใช้ได้ถึง Lv. ${cap} แนะนำ ${stars} ดาว`,
    forYouNote: "เทียบจากเลเวลเท่านั้น ดาวสูงบอสเลือดเยอะ ควรมีเพื่อนช่วย",
    teamHint: (level) => `เรียงจากท่าที่ตีแรงสุด คิดจากเซ็ตของคุณที่ Lv. ${level} ยังไม่ดูท่าของบอส`,
    teamNone: "ในทีมยังไม่มีท่าที่ตีธาตุนี้แรง ลองหาตัวที่ใช้ท่าธาตุด้านบนได้",
    teamHintBoss: (level) => `ตัวที่ตีแรงและทนท่าบอสขึ้นก่อน คิดจากเซ็ตของคุณที่ Lv. ${level} และท่าบอสที่รู้แน่นอน`,
    teamPick: "เลือกธาตุของคริสตัลด้านบน แล้วจะบอกว่าใช้ตัวไหนในทีมดี",
    danger: (move, multiplier) => `ระวัง ${move} ×${multiplier}`,
    takesWell: "ทนท่าบอสได้ดี",
    takesNormally: "รับท่าบอสได้ปกติ",
    noProgress: "อยากรู้ว่าควรลงกี่ดาว บอกก่อนว่าชนะยิมไหนมาแล้ว",
    setProgress: "เลือกยิมที่ชนะ",
    fight: "วิธีสู้",
    chooseType: "เลือกธาตุของคริสตัลด้านบน แล้วจะบอกว่าควรใช้ท่าธาตุอะไร",
    sevenHint: "7★ ส่วนใหญ่เป็น Mega, Gigantamax และตัวในตำนาน ซึ่งใช้ธาตุของตัวเอง กดที่บอสด้านล่างเพื่อดูว่าแพ้ธาตุอะไร",
    teraHint: "ดูธาตุจากคริสตัล ไม่ใช่ธาตุเดิมของโปเกม่อน เพราะบอสราว 9 ใน 10 ตัวเป็น Tera",
    oneOnly: "ใช้โปเกม่อนได้คนละ 1 ตัว เลือกในทีมก่อนเริ่มสู้",
    holdBall: "ชนะแล้วถือ Poké Ball แล้วกด Catch จับได้แน่นอนและใช้บอล 1 ลูก",
    useTypes: "ใช้ท่าธาตุเหล่านี้",
    avoidTypes: "ท่าที่ทำดาเมจได้น้อย",
    noStrongTypes: "ไม่มีธาตุไหนตีแรงเป็นพิเศษ",
    abilityStops: (ability, types) => `บอสมี ${ability} ท่าธาตุ${types}จึงไม่ได้ผล`,
    abilityOnly: (ability) => `บอสมี ${ability} ใช้ได้ผลเฉพาะท่าธาตุด้านบน`,
    gives: (stars) => `Raid ${stars}★`,
    level: "เลเวลบอส",
    maxPlayers: "เล่นได้สูงสุด",
    playerCount: (n) => `${n} คน`,
    minDamage: "ทำดาเมจขั้นต่ำ",
    found: (percent) => `มี ${percent}% ของคริสตัลหลังรีเซ็ต`,
    crystalOf: (type) => `คริสตัลธาตุ${type}`,
    changeType: "เปลี่ยนธาตุ",
    seeBosses: (count) => `ดูบอสที่เจอได้ ${count} ตัว`,
    catchLine: (level, ivs) => `โปเกม่อน Lv. ${level}${ivs === 6 ? " IV เต็มทุกค่า" : ivs ? ` IV เต็ม ${ivs} ค่า` : ""}`,
    lootChance: (percent) => `โอกาส ${percent}%`,
    allLoot: "ของในถุงรางวัลทั้งหมด",
    lootHint: "% คือโอกาสได้อย่างน้อย 1 ครั้งต่อถุง",
    teraShards: "Tera Shard ตามธาตุคริสตัล",
    maxMushrooms: "Max Mushroom",
    fromTera: "ได้ทุกครั้งที่บอสเป็น Tera",
    fromDynamax: "เมื่อเป็น Dynamax",
    lootGroups: {
      apricorns: "Apricorn",
      balls: "Poké Ball แบบต่าง ๆ",
      tumblestones: "Tumblestone",
      medicine: "ยาฟื้นฟู",
      battleItems: "ไอเทมเพิ่มพลังตอนสู้ (X Attack ฯลฯ)",
      mintLeaves: "ใบมินต์",
      mintSeeds: "เมล็ดมินต์",
      feathers: "ขนนกเพิ่ม EV",
      vitamins: "วิตามินเพิ่ม EV",
      berries: "เบอร์รี่",
      materials: "วัตถุดิบ Minecraft",
      candiesUp: "ลูกอมเพิ่ม IV",
      candiesDown: "ลูกอมลด IV",
      gem: "Gem ตามธาตุคริสตัล",
    },
    bosses: "บอสที่เจอได้",
    bossesHint: "ตามดาวและธาตุที่เลือกไว้ด้านบน",
    search: "ค้นหาเฉพาะบอส Raid",
    count: (shown, total) => `พบ ${shown} จาก ${total} ตัว`,
    noResults: "ไม่พบบอสที่ตรงกับที่เลือก",
    noResultsHint: "บางตัวไม่มีใน Raid Den เช่น Mewtwo ลองดูที่หน้าตัวในตำนาน หรือล้างตัวกรอง",
    kinds: { mega: "Mega", gmax: "Gigantamax" },
    cardChance: (percent) => `${percent}% ของบอสระดับนี้`,
    versions: "เลือกแบบของบอส",
    otherWay: "วิธีได้แบบอื่น",
    meet: "โอกาสเจอ",
    chance: (stars, percent) => `${percent}% ของคริสตัล ${stars}★`,
    oneIn: (n) => `นับทุกระดับดาว เฉลี่ยรีเซ็ตคริสตัลราว ${n} ครั้งจะเจอ 1 ครั้ง`,
    pickCrystal: "คริสตัลที่เจอเป็นธาตุอะไร",
    chooseTera: (percent) => `บอสตัวนี้เป็น Tera ${percent}% เลือกธาตุเพื่อดูว่าแพ้ท่าอะไรจริง ด้านล่างคิดแบบไม่ใช่ Tera`,
    buildIt: "จัดเซ็ตให้ตัวนี้",
    huntIt: "เพิ่มในแผนล่า",
    moves: "ท่าของบอส",
    extraMoves: (n) => `และอีก ${n} ท่าที่เกมเลือกจากท่าโจมตีที่ตัวนี้เรียนได้`,
    safeTypes: "ธาตุที่ทนท่าของบอสได้ดี",
    safeTypesKnown: "ธาตุที่ทนท่าของบอสได้ดี (คิดจากท่าที่รู้แน่นอน)",
    reward: "สิ่งที่ได้",
    rewardLine: (name, level, ivs) => `${name} Lv. ${level}${ivs === 6 ? " IV เต็มทุกค่า" : ivs ? ` IV เต็มอย่างน้อย ${ivs} ค่า` : ""}`,
    getsNormal: "ตัวที่ได้เป็นร่างปกติ ไม่ใช่ร่างที่สู้ใน Raid",
    getsGmax: "ตัวที่ได้เป็นร่างปกติ และใช้ร่าง Gigantamax ได้",
    getsTera: "ถ้าบอสเป็น Tera ตัวที่ได้จะมีธาตุ Tera เดียวกัน",
    ownLoot: "ของเฉพาะบอสตัวนี้",
    source: "อบิลิตี้ของบอสตัวนี้ไม่แน่นอน จึงไม่ได้นำมาคิด",
    rules: (d) => [
      `รีเซ็ต: บอสและดาวเปลี่ยนทุก ${d.resetHours} ชั่วโมงที่เล่น`,
      "หา 6★ และ 7★: คริสตัลที่เพิ่งเกิดแทบไม่มี จดจุดไว้แล้วกลับมาหลังรีเซ็ต",
      `จำนวนครั้ง: ชนะได้รวม ${d.clears} ครั้งต่อรอบ คนละครั้ง แพ้แล้วลองใหม่ได้`,
      `เล่นหลายคน: เลือดบอสเพิ่ม ${d.extraHp}% ต่อคน ดาเมจไม่ถึงขั้นต่ำไม่ได้รางวัล`,
      `อบิลิตี้ลับ: โอกาส ${d.hidden}%`,
      "Shiny: ถ้าบอสเป็น Shiny ทุกคนที่ได้รางวัลได้ Shiny",
      "Level Cap: ถ้าตัวที่ได้เลเวลเกินและอยู่ในทีม หัวหน้ายิมจะไม่สู้",
      `Raid Shard: ชนะแล้วได้พลังงาน ${d.tiers[0].energy} (1★) ถึง ${d.tiers[6].energy} (7★) ครบ ${d.energy} สร้างคริสตัลเองได้`,
      "ใช้ใน Raid ไม่ได้: เช่น Perish Song, Destiny Bond, Super Fang, Wonder Guard",
      "Tera Stellar: หายากมาก และยังแพ้ธาตุตามร่างเดิม",
    ],
  },
  journey: {
    title: "เส้นทางการเล่น",
    subtitle: "ดูว่าต้องสู้ใครต่อ ใช้เลเวลได้ถึงเท่าไร และไปหาที่ไหน",
    region: "ภาค",
    regions: { kanto: "Kanto", johto: "Johto", hoenn: "Hoenn", sinnoh: "Sinnoh" },
    addon: "โหมดนี้มาจากส่วนเสริม Doctors AIO Series ไม่ใช่ของ COBBLEVERSE เปลี่ยนโหมดได้ที่ป้ายในยิม แล้วคุยกับ Trainer Association เพื่อเปลี่ยน series ให้ตรงกัน แต่การเปลี่ยนกลางทางจะเริ่มนับชัยชนะใหม่",
    list: "ลำดับการสู้",
    progress: (done, total) => `ชนะแล้ว ${done}/${total}`,
    clear: "ล้างทุกภาค",
    restore: "เอากลับคืน",
    saved: "กดวงกลมเมื่อชนะ เว็บจะจำไว้ในเครื่องนี้",
    states: { next: "คนถัดไป", done: "ชนะแล้ว", later: "ยังไม่ถึง" },
    stop: (n) => `ลำดับที่ ${n}`,
    roles: { gym: "หัวหน้ายิม", "elite-four": "จตุรเทพ", champion: "แชมเปี้ยน" },
    cap: "Level Cap",
    teamLevel: (level) => `ทีมคู่ต่อสู้ สูงสุด Lv. ${level}`,
    beat: "ชนะแล้ว ไปคนถัดไป",
    beatUpTo: "ชนะถึงคนนี้แล้ว",
    beatName: (name) => `ชนะ ${name} แล้ว`,
    undo: "ยังไม่ชนะคนนี้",
    team: "ดูทีมเต็ม",
    findGym: "หายิม",
    findLeague: "หาลีก",
    gymOf: (name) => `ยิมของ ${name}`,
    sameLeague: "อยู่ในลีกเดียวกับคนก่อนหน้า",
    inDimension: (dim) => `ต้องทำแผนที่ใน ${dim}`,
    mapGuide: "ซื้อแผนที่ยิมจาก Map Guide ในหมู่บ้านบางแห่งก็ได้",
    before: "เตรียมทีม",
    capRule: (cap) => `ถ้าในทีมมีตัวที่เกิน Lv. ${cap} คู่ต่อสู้จะไม่ยอมสู้ด้วย`,
    orderRule: "ต้องชนะทุกคนก่อนหน้าในภาคนี้ก่อน",
    rewards: "รางวัลเมื่อชนะ",
    badgeBox: (name) => `${name} (กล่องใส่เข็มกลัด)`,
    rewardsMode: "รางวัลของโหมด Default โหมดนี้อาจได้ต่างไปเล็กน้อย",
    oneOf: (items) => `หนึ่งใน: ${items.join(", ")}`,
    tm: (moves) => (moves.length > 1 ? `TM หนึ่งใน: ${moves.join(", ")}` : `TM ${moves[0]}`),
    anyTm: "TM แบบสุ่ม",
    legendaries: (region) => `ตัวในตำนานที่หาได้ในภาค ${region}`,
    finished: (region) => `จบภาค ${region} แล้ว`,
    finishedNext: (region) => `ภาคต่อไปคือ ${region} ทำตามขั้นตอนด้านล่างเพื่อเปิดภาค`,
    finishedAll: "ชนะครบทุกภาคที่มีใน modpack ตอนนี้แล้ว",
    goTo: (region) => `ไปภาค ${region}`,
    unlock: (region) => `วิธีเปิดภาค ${region}`,
    unlockSteps: (champion, from, to, cap) => [
      `ชนะแชมเปี้ยน ${champion} (${from})`,
      "ปิดและเปิดโลกหรือเซิร์ฟเวอร์ใหม่ 1 ครั้ง ยิมใหม่จะเกิดในพื้นที่ที่ยังไม่เคยไป",
      `คุยกับ Trainer Association ใน ${from} League แล้วแลก Trainer Card เป็นของ ${to}`,
      `Level Cap จะลดเหลือ Lv. ${cap} เตรียมทีมเลเวลต่ำไว้ด้วย ผู้เล่นคนอื่นไม่ได้รับผล`,
    ],
    notes: (above) => [
      `Level Cap: เลเวลสูงสุดในทีมของคนถัดไป +${above} ไม่เกิน 100`,
      "Petra (Hoenn): Level Cap คือ 26 แม้หนังสือในเกมเขียนว่า 25",
    ],
  },
  about: {
    title: "ข้อมูลในเว็บนี้มาจากไหน",
    subtitle: "จาก COBBLEVERSE และส่วนเสริมที่ลงเพิ่มเอง",
    basedOn: (modpack, minecraft) => `อ้างอิง COBBLEVERSE ${modpack} · Minecraft ${minecraft}`,
    addedTitle: "ส่วนเสริมที่ลงเพิ่มเอง",
    addedText: "ไม่ได้มากับ COBBLEVERSE ต้องลงเพิ่มเองถึงจะมี",
    usedIn: "ใช้ในหน้า",
    notUsed: "ยังไม่รวมในเว็บ",
    file: "ไฟล์",
    packTitle: "มากับ COBBLEVERSE",
    packText: "ลง modpack แล้วมีครบ",
    picturesTitle: "รูปไอเทม",
    picturesText: "รูปเป็นของผู้สร้างม็อดแต่ละตัว ใช้โดยไม่ดัดแปลง ส่วนไอเทมอื่นรวมถึงของ Minecraft ใช้ไอคอนแทน",
    otherTitle: "มาจากนอกเกม",
    otherText: "เว็บไซต์ที่ใช้ข้อมูลเสริม",
    feedbackTitle: "เจอข้อมูลไม่ตรง หรืออยากให้เพิ่มอะไร",
    feedbackText: "บอกชื่อโปเกม่อนหรือหน้าที่เจอ พร้อมเวอร์ชัน modpack ที่เล่น จะช่วยให้แก้ได้เร็วขึ้น",
    fanMade: "เว็บนี้ทำโดยผู้เล่น ไม่ใช่เว็บทางการของ COBBLEVERSE, Cobblemon หรือ Pokémon",
  },
};

const en: Translations = {
  appTitle: "Bimuverse Tools",
  navSpawns: "Spawns",
  navForms: "Forms",
  navLegendary: "Legendary",
  navGroups: { pokemon: "Pokémon", battle: "Battle", items: "Items" },
  navBuilds: "Builds",
  navMoves: "Moves",
  navAbilities: "Abilities",
  navHeld: "Held items",
  navTraining: "Training",
  navDrops: "Drops",
  navBerries: "Berries",
  navBiomes: "Biomes",
  navPlaces: "Places",
  navMoney: "Money",
  navItems: "Item finder",
  navFood: "Food",
  navShiny: "Shiny",
  navBreeding: "Breeding",
  navEvolution: "Evolution",
  navUpgrade: "Upgrade",
  navHunt: "Hunt plan",
  navCatching: "Catching",
  navRide: "Ride",
  navFossils: "Fossils",
  navFishing: "Fishing",
  navTrainers: "Trainers",
  navStart: "First day",
  navJourney: "Journey",
  navRaid: "Raids",
  navTypeChart: "Types",
  navHelp: "Help",
  navPlans: "My page",
  navCounters: "Counters",

  spawnTitle: "Pokémon Spawn Lookup",
  spawnSubtitle:
    "Search spawn locations, rarity, biomes, and special conditions in Cobbleverse",
  searchPlaceholder: "Pokémon only",
  filterRarity: "Rarity",
  filterGen: "Gen",
  filterType: "Type",
  filterCategory: "Category",
  rarityLabel: (rarity) => rarity,
  genOption: (gen) => `Gen ${gen}`,
  allBiomes: "All Locations / Biomes",
  categoryNames: {
    starter: "Starter",
    "pseudo-legendary": "Pseudo-Legendary",
    fossil: "Fossil",
    legendary: "Legendary",
    mythical: "Mythical",
    "ultra-beast": "Ultra Beast",
    paradox: "Paradox",
    baby: "Baby",
  },
  resetFilters: "Reset",
  activeFilters: "Active Filters",
  filtersButton: "Filters",
  backToTop: "Back to top",
  backToPage: (page) => `Back to ${page}`,
  cameFor: "What you came for",
  resultsCount: (shown, total) => `Showing ${shown} of ${total} Pokémon`,
  noResults: "No Pokémon match your filters",
  noResultsHint: "Try adjusting your search or clearing some filters",
  labelBiome: "Biomes",
  moreBiomes: (count) => `${count} more`,
  fewerBiomes: "Show less",
  noNaturalSpawn: "No natural spawn / Special",
  labelCondition: "Spawn conditions",
  labelForm: "Special Forms",
  spawnConditions: {
    moreTitle: "Good to know",
    plain: { day: "Day", night: "Night", dawn: "Dawn", dusk: "Dusk", morning: "Morning", clear: "Clear weather", rain: "Rain", storm: "Thunderstorm", under: "Underwater", floor: "Seafloor", dig: "Dig Suspicious Sand / Gravel", revive: "Resurrection Machine", uncommon: "Uncommon" },
    chanceTitle: "What the spawn % means",
    chanceNotes: [
      "% on the cards: The chance per spawn at the best spot and time, without food",
      "Comparing with the PokéNav: Tick Apply Bucket Chance first. The PokéNav counts the spot you stand on, so it is often lower than the card",
    ],
    upTo: (chance) => (chance.startsWith('<') ? chance : `up to ${chance}`),
    usually: (chance) => `elsewhere ${chance}`,
    named: { in: "Found in", at: "Found at", also: "Also found at", more: "More common in or near", morenight: "More common at night near", near: "Must be near", need: "Needs", fish: "Also by fishing in", fishonly: "By fishing in", fishno: "Also by fishing, except in", fishrare: "Also by fishing (Ultra-Rare) in", nature: "Nature" },
    fishAny: "Also by fishing",
    height: "Height",
    range: (min, max) => (min === null ? `Y ${max} or lower` : max === null ? `Y ${min} or higher` : `Y ${min} to ${max}`),
    moreWhen: "More common:",
    moon: "Moon:",
    or: " or ",
    phases: { full: "Full Moon", new: "New Moon", waninggibbous: "Waning Gibbous", lastquarter: "Last Quarter", waningcrescent: "Waning Crescent", waxingcrescent: "Waxing Crescent", firstquarter: "First Quarter", waxinggibbous: "Waxing Gibbous" },
    form: (name) => `${name} form`,
    becomes: (name) => `Evolves into the ${name} form`,
    wild: "Also found in the wild",
    notes: {
      firestone: "Or use a Fire Stone on Vulpix",
      skylight: "Where the sky light is above 8",
      cobweb: "On clear nights",
      letters: "Every letter can appear",
      alolarattata: "Underground at Y 0 or lower, day or night. Above ground only at night in Dark Forest and Pale Garden",
      bronzor: "Ruins: Y 48 or higher. Stony Peaks: Y 0 or higher",
      yanmega: "In Lush Caves: Y -41 to 9",
      origin: "Has an Origin Forme",
      vivillon: "More than 20 patterns",
      flabebe: "6 colours, each near flowers of its own colour",
      sixcolors: "Blue, red, white, yellow, pink, orange",
      furfrou: "9 trims, one for each of 9 dyes",
      zygarde: "Cores and cells are in Dripstone Caves and Lush Caves",
      rockday: "Evolve Rockruff during the day",
      rocknight: "Evolve Rockruff at night",
      rockdusk: "Evolve a Dusk form Rockruff at sunset (time 11,000–13,000)",
      meltan: "On Beach it is Ultra-Rare",
      tartapple: "Use a Tart Apple on Applin",
      sweetapple: "Use a Sweet Apple on Applin",
      sinistea: "Phony and Antique forms",
      runerigus: "In Dark Forest: at night, Y 60 or higher",
      palafin: "Switch Palafin out without fainting, then send it back in",
      kingambit: "Bisharp must defeat 3 Bisharp in a row without fainting",
      gholdengo: "Gimmighoul evolves with 999 Gimmighoul Coins in your inventory",
      stakes: "Collect 8 stakes of the same type first to use the shrine",
      poltchageist: "Counterfeit and Artisan forms",
      sinistcha: "Unremarkable and Masterpiece forms",
      porygon: "Use an Upgrade on a Data Monitor that stands alone (20% chance of Porygon2 instead)",
      porygonz: "Use a Dubious Disc on a Data Monitor that stands alone. 50% chance, and the disc is lost if it fails",
    },
    names: { same: "the same biomes", Berries: "Cobblemon Berries" },
  },
  bstLabel: "BST",
  statLabels: {
    bst: "BST",
    hp: "HP",
    atk: "Atk",
    def: "Def",
    spa: "Sp.Atk",
    spd: "Sp.Def",
    spe: "Spe",
  },
  trainerRoleLabels: {
    Balanced: "Balanced",
    "Bulky Attacker": "Bulky Attacker",
    Defensive: "Defensive",
    "Fast Physical": "Fast Physical",
    "Fast Special": "Fast Special",
    "Physical Sweeper": "Physical Sweeper",
    "Special Sweeper": "Special Sweeper",
    Speedster: "Speedster",
    "Tank / Wall": "Tank / Wall",
  },
  typeNames: {
    normal: "Normal",
    fire: "Fire",
    water: "Water",
    electric: "Electric",
    grass: "Grass",
    ice: "Ice",
    fighting: "Fighting",
    poison: "Poison",
    ground: "Ground",
    flying: "Flying",
    psychic: "Psychic",
    bug: "Bug",
    rock: "Rock",
    ghost: "Ghost",
    dragon: "Dragon",
    dark: "Dark",
    steel: "Steel",
    fairy: "Fairy",
  },
  statRoles: {
    fastPhysical: "Fast Physical",
    fastSpecial: "Fast Special",
    physical: "Physical",
    special: "Special",
    fast: "Fast",
    tank: "Tank",
    bulky: "Bulky",
    balanced: "Balanced",
  },
  loadMore: "Load more",

  trainerTitle: "Trainer Scouting",
  trainerSubtitle:
    "Scout Gym Leaders, Elite Four, and Champion teams with type weakness counters",
  modeLabel: "Difficulty Mode",
  modeDefault: "Default Cobbleverse",
  modeToughGyms: "Tough Gyms",
  modeHellMode: "Hell Mode",
  modeToughTriples: "Tough Triples",
  modeHellModeTriples: "Hell Mode Triples",
  roleGym: "Gym Leader",
  roleEliteFour: "Elite Four",
  roleChampion: "Champion",
  previousTrainer: "Previous trainer",
  nextTrainer: "Next trainer",
  weakOf: (weak, total) => `${weak} of ${total} weak`,
  upToLevel: (level) => `up to Lv.\u00a0${level}`,
  teamOf: (name) => `${name}'s team`,
  showTeamDetails: "Show stats and evolutions",
  noHeldItem: "No item",
  selectTrainer: "Select Trainer",
  teamWeaknessTitle: "Types to bring",
  teamWeaknessHint: "Pick a type to find Pokémon of it",
  teamReadyTitle: "Is your team ready?",
  teamReadyCount: (good, total) => `Favoured against ${good} of ${total}`,
  teamReadyHint: (level, forms) => `With your sets at Lv. ${level}${forms ? ", against the special forms this trainer uses" : ""}. Press one to see how to beat it`,
  teamReadyNobody: "No one in your team does well here",
  teamReadyFind: "Find one that does",
  cardMore: "Moves, item, ability",
  weakToLabel: "Weak to",
  clickTypeHint: "Click to find in Spawn Lookup",
  itemLabel: "Held Item",
  abilityLabel: "Ability",
  movesLabel: "Moves",
  natureLabel: "Nature",
  baseStatsLabel: "Base Stats",
  battleFormLabel: "Battle form",
  normalForm: "Normal",
  noBattleForm: "No special form in this battle",
  noStatData: "No stat data",
  actualHpLabel: "Actual HP",
  dynamaxNote: "Only HP increases; other stats stay the same",
  teraNote: "Stats stay the same, but moves of this type hit harder and the weaknesses change",
  zMoveNote: "Base stats stay the same; one Z-Move per battle for the whole team",
  zPowerLabel: "Power",
  zNoBonus: "No extra effect",
  zEffects: {
    clearnegativeboost: "Resets the user's lowered stats",
    crit2: "Raises critical-hit chance",
  },
  accuracyLabel: "Accuracy",

  formsTitle: "Special Forms",
  formsSubtitle: "See which Pokémon have a Mega, Gigantamax or signature Z-Move, and how much stronger they get",
  formsFilterLabel: "Special form",
  formsFilters: { mega: "Mega / Primal", gmax: "Gigantamax", zmove: "Signature Z-Move" },
  formsViewSpawn: "View spawns",
  formsViewDetail: "View special forms",
  formsNoneShort: "No special form of its own",
  formsGeneralTitle: "What almost every Pokémon can use",
  formsGeneralItems: [
    "Dynamax: HP ×1.5 to ×2 depending on Dynamax Level; other stats stay the same. Needs a nearby Power Spot",
    "Tera: moves of the Tera type hit harder and the weaknesses change; stats stay the same",
    "Type Z-Move: hold a Z-Crystal matching the type of a known move",
  ],
  requiresLabel: "Requires",
  formNoTrigger: "No way to get it found in the modpack",
  requiresMove: (move) => `${move} (move)`,
  onlyFormsLabel: "Only",
  comparedWith: (form) => `compared with ${form}`,
  gmaxMoveLabel: "G-Max Move",
  gmaxHpNote: "Actual battle HP ×1.5 to ×2 depending on Dynamax Level; other stats stay the same",
  zFixedDamage: "Cuts the target's remaining HP by 75%",
  clearSearch: "Clear search",

  detailOpen: "Stats & moves",
  detailTabStats: "Stats",
  detailTabMoves: "Moves",
  detailsLoading: "Loading data",
  detailsFailed: "Could not load the data",
  retry: "Try again",
  statView: { label: "Show stats at", base: "Base", note: "Solid bar: lowest. Faded bar: highest. It depends on IVs, EVs and nature" },
  statLevels: { great: "Very high", good: "High", fair: "Average", low: "Low" },
  matchupWeak: "Weak to",
  matchupResist: "Resists",
  matchupNone: "None",
  detailNext: "See more",
  matchupTitle: "Weaknesses and resistances",
  hiddenAbility: "Hidden",
  moreInfoTitle: "More information",
  evYieldLabel: "EV yield",
  catchRateLabel: "Catch rate (max 255)",
  sizeLabel: "Size",
  eggGroupLabel: "Egg groups",
  genderLabel: "Gender",
  genderless: "Genderless",
  movesSourceLabel: "How moves are learned",
  moveSources: {
    all: "All",
    level: "Level",
    tm: "TM",
    tutor: "Tutor",
    egg: "Egg",
    legacy: "Legacy",
    special: "Star",
    form_change: "Form change",
  },
  moveSearchPlaceholder: "Search moves...",
  moveCategoryLabel: "Move category",
  moveCategories: { physical: "Physical", special: "Special", status: "Status" },
  moveSortLabel: "Sort by",
  moveSorts: { default: "Default order", power: "Strongest first", name: "Name A–Z" },
  movesCount: (count) => `${count} moves`,
  movesNone: "No moves match the filters",
  movePower: "Pow",
  moveAccuracy: "Acc",
  moveLevel: (level) => `Lv.${level}`,
  movePriority: (priority) => `Priority ${priority > 0 ? "+" : ""}${priority}: ${priority > 0 ? "goes first" : "goes last"}`,
  movePriorityLabel: "Priority",
  moveOrders: { first: "Goes first", normal: "Normal", last: "Goes last" },
  movePriorityHint: (priority) => (priority > 0 ? "Goes before normal moves, even if your Pokémon is slower" : "Goes after normal moves, even if your Pokémon is faster"),
  stabHint: "Matches its own type: ×1.5 damage",
  viewPaste: "Open PokePaste",
  noTeamData: "No team data available for this trainer",
  teamMembers: (count) => `${count} Pokémon`,

  quickPokemonNoMatch: "No matching Pokémon",
  typeChart: {
    matrix: {
      open: "Full chart",
      title: "Full type chart",
      hint: "On the left the type of the move, on top the type of the Pokémon that is hit",
      press: "Press a type or a square to look at it on its own",
      attacking: "Move",
      defending: "Target",
      attacker: (type) => `How hard ${type} moves hit each type`,
      defender: (type) => `How hard each move hits ${type} types`,
      pair: (attacker, defender) => `${attacker} move on ${defender}`,
      legend: { strong: "Hits hard", weak: "Hits weakly", zero: "No effect", normal: "Normal" },
    },
    examples: { defense: "Try one of these", defenseHint: "Each one takes ×4 damage from some type", offense: "Types that hit many others hard", offenseHint: "Select one to see what it hits hard and what resists it" },
    title: "Type Chart",
    subtitle: "See what a type is weak to, and what a move hits hard",
    pokemon: "Search by Pokémon",
    clear: "Clear",
    none: "None",
    find: "Find Pokémon",
    typeOf: (type) => `${type} type`,
    zero: "No effect",
    zeroHint: "Takes no damage",
    neutral: (count) => `Normal damage: ${count} types`,
    defense: { view: "Weaknesses", viewHint: "Pick 1–2 types or search a Pokémon", pick: "Pick 1–2 types", strong: "Weak to", strongHint: "These types hit it hard", weak: "Resists", weakHint: "These types do less damage" },
    offense: { view: "Best targets", viewHint: "Pick the type of the move", pick: "Pick the type of the move", strong: "Strong against", strongHint: "It hits these types hard", weak: "Weak against", weakHint: "These types resist it" },
  },

  viewEvolution: "Evolution Chain",
  noEvolution: "Does not evolve",
  noEvolutionShort: "No Evolution",
  closeModal: "Close",
  clickToFindPokemon: "Click to search this Pokémon",
  evolutionLineLabel: "Line",

  drops: {
    title: "Drops & pasture",
    subtitle: "Pick an item to see which Pokémon to defeat or keep for it",
    views: { items: "Find an item", jobs: "Pasture jobs" },
    search: "Search drops or Pokémon",
    groupLabel: "Category",
    groups: { evolution: "For evolution", berry: "Berries", cobblemon: "Other Pokémon items", minecraft: "Minecraft items" },
    wayLabel: "How to get it",
    ways: { pasture: "In a pasture", defeat: "On defeat", job: "Pasture job" },
    count: (shown, total) => `Showing ${shown} of ${total} items`,
    noItems: "No items found",
    noItemsHint: "Things harvested from plants or crystals are under \"Pasture jobs\"",
    best: "Most from",
    moreSources: (n) => `+${n} more Pokémon`,
    item: "Item",
    perHour: "per hour",
    pieces: (n) => `×${n}`,
    perRound: (chance) => `${chance} per round`,
    perRoundShort: "per round",
    onDefeat: (chance, n) => `${chance} on defeat · ×${n}`,
    notInPasture: "Never",
    noPastureNote: "This modpack stops this item from dropping in pastures, so it only comes from defeating Pokémon",
    none: "This Pokémon drops nothing",
    fromJobs: "From pasture jobs",
    fromPokemon: (n) => `From drops (${n})`,
    places: {
      nether: "In the Nether biomes it spawns in",
      end: "In the End biomes it spawns in",
      paleGarden: "In the Pale Garden",
    },
    otherForm: (form) => `${form.replace(/-/g, " ")} form`,
    jobsOf: "Jobs it can do in a pasture",
    noJobs: "This Pokémon has no pasture job",
    jobKinds: { make: "Find and make items", harvest: "Harvest", help: "Help out" },
    needsType: "Type",
    needsMove: (count) => (count > 1 ? "Knows one of" : "Knows"),
    needsAbility: "Ability",
    needsSpecies: "Only",
    every: (s) => `Every ${s < 120 ? `${s} seconds` : `${s / 60} minutes`}`,
    noWait: "No waiting between rounds",
    inWater: "Must be in water",
    lootList: (n) => `What it brings (${n})`,
    notes: (p) => [
      `How often: about ${p.perHour} drops an hour for each Pokémon`,
      `Friendship: more friendship, more drops, up to ×${1 + p.friendshipBonus}. Numbers here are for 0`,
      `Space: ${p.slots} Pokémon per block. Fainted ones drop nothing`,
      `Drops stop: when nobody is near, or ${p.maxItemsNearby} item stacks lie around`,
      `Collecting: put a chest within ${p.workRadius} blocks (${p.workHeight} up or down). Psychic types gather what is on the ground`,
      "Jobs with a move: it must be one of the four moves in use",
    ],
  },
  items: {
    title: "Item finder",
    subtitle: "Type an item and see the easiest way to get it first",
    open: "See every way to get it",
    search: "Items & TMs only",
    groupLabel: "Item category",
    groups: { battle: "Held in battle", evolution: "Evolution", ball: "Balls", care: "Medicine & candy", berry: "Berries", legendary: "For legendaries", forms: "Special forms", tm: "TMs", food: "Food", other: "Other", minecraft: "Minecraft" },
    count: (shown, total) => `Showing ${shown} of ${total} items`,
    noResults: "No items found",
    noResultsHint: "Try another name or category. Of Minecraft, only items that matter for the modpack are listed",
    ways: { craft: "Craft", shop: "Buy", grow: "Pick and plant", mine: "Mine or break", inside: "Lies in a structure", notes: "How to find it", chest: "Chests", dig: "Archaeology", trainer: "Trainer rewards", drop: "Dropped by Pokémon", raid: "Raid Den", alpha: "Alpha Pokémon", expedition: "Expeditions (add-on)", fishing: "Fishing", gacha: "Gacha" },
    best: "Recommended",
    others: "Other ways",
    moreWays: (n) => (n === 1 ? "1 more way" : `${n} more ways`),
    none: "No way to get it was found in the modpack",
    stations: { pot: "Cook in a Campfire Pot", mixer: "Make in a Mixer", furnace: "Smelt in a furnace", smithing: "Make at a Smithing Table", brewing: "Brew in a Brewing Stand", forge: "Make by Stark Forging" },
    stationTable: "Make at a crafting table",
    craftAnywhere: "Make in your inventory, no table needed",
    craftFree: "Put them in any slots",
    makes: (n) => `Makes ${n}`,
    price: (n) => `${n.toLocaleString("en-US")} CobbleDollars`,
    chance: { chest: (c) => `${c} per chest`, dig: (c) => `${c} per block`, trainer: (c) => `${c} per win`, drop: (c) => `${c} on defeat` },
    unknownChance: "Chance unknown",
    once: "First win only",
    fromLevel: (level) => `Depends on level; this is at Lv. ${level}`,
    always: "Always there",
    topOnly: "The 3 best chances",
    wild: { mirage: "Pick it from wild plants in the Mirage Isles, a biome that comes with Hoenn", any: "Pick it from wild plants, in any biome", some: "Pick it from wild plants, in the biomes this berry prefers", tree: "Pick it from wild Apricorn trees" },
    cross: (a, b) => `Plant ${a} next to ${b} for a chance at it`,
    plantMore: "Once you have one, you can plant more",
    breakBlock: (blocks) => `Break ${blocks}`,
    gachaNote: "Gacha is an add-on and does not come with COBBLEVERSE",
    expeditionNote: "From Cobblemon Expeditions, an add-on that is not part of COBBLEVERSE",
    allDrops: (n) => `All Pokémon that drop it (${n})`,
    usesTitle: "What it is for",
    evolution: "See what it evolves",
    breeding: "Used for breeding",
    legendary: "Used to get these legendaries",
    parts: (n) => `Part of ${n} recipe${n === 1 ? "" : "s"}`,
    more: (n) => `and ${n} more`,
    tmOf: (move) => `Teaches ${move}`,
    rules: [
      "Chest chance: for one chest, the best kind at that place",
      "Recommended order: craft or buy → certain → highest chance",
      "Items in structures: can be taken once, then look for another place",
      "Prices: for one item",
    ],
  },
  berries: {
    title: "Berries",
    subtitle: "Pick a berry to see where to find it, what to cross, and how to grow it well",
    open: "How to cross and grow it",
    search: "Berries only",
    useLabel: "What is it for?",
    uses: { heal: "Heal HP", status: "Cure status", pp: "Restore PP", resist: "Halve type damage", battle: "Boost in battle", ev: "Lower EVs", cook: "Cooking" },
    count: (n) => (n === 1 ? "1 berry" : `${n} berries`),
    noResults: "No berries found",
    noResultsHint: "Try another word or reset the filters",
    pickWild: "Pick it from wild plants",
    anyBiome: "Any biome",
    buy: (price) => `Buy for ${price}`,
    getTitle: "How to get it",
    getWays: { wild: "Grows wild", shop: "In shops", cross: "Only by crossing" },
    crossTitle: (n) => (n === 1 ? "Cross 2 berries" : `Cross in ${n} steps`),
    sideBySide: "Plant these two side by side",
    fromWild: "Wild",
    fromShop: "Shop",
    fromStep: (n) => `Step ${n}`,
    newBerry: "Chance to get",
    noMulch: "No mulch",
    withSurprise: "Surprise Mulch on both",
    about: (time) => `about ${time}`,
    duration: (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`),
    otherPairs: (n) => `Other pairs that work (${n})`,
    alsoCross: (n) => `Or cross it yourself (${n === 1 ? "1 pair" : `${n} pairs`})`,
    growTitle: "Grow it well",
    first: "First harvest",
    again: "Then every",
    amount: "Berries each time",
    bestBiomes: (amount) => `${amount} berries when planted here`,
    mirage: "Only the Mirage Isles, a biome that comes with Hoenn",
    sameBiomes: "The same biomes where it grows wild",
    mulchTitle: "Pick a mulch by goal",
    goals: { fast: "Grow faster", more: "More berries", cross: "Easier crossing" },
    growth: (first, again) => `First after ${first}, then every ${again}. Lasts 5 harvests`,
    rich: (most) => `1–2 more, up to ${most}. Lasts 5 harvests`,
    surprise: "4 times the chance. Lasts 3 harvests",
    elsewhere: "Outside the biomes above, these mulches work just as well:",
    usesTitle: "What it is used for",
    baitTitle: "In a Poké Snack or Poké Bait",
    bait: { type: (type) => `More ${type}-type Pokémon`, egg: (group) => `More Pokémon of the ${group} egg group`, ev: (stat) => `More Pokémon that give ${stat} EVs` },
    crossesInto: (n) => `Crosses into other berries (${n})`,
    rules: [
      "Planting: Use a berry on farmland. The plant stays after you pick it and keeps giving berries",
      "Crossing: Put two plants next to each other, not diagonally. Keep other berries away so you get the one you want",
      "Crossing chance: 12.5% per plant each harvest, 50% with Surprise Mulch",
      "Mulch: One kind at a time, added before the plant flowers",
      "Time: Plants grow while a player is near. Far away they almost stop",
      "Bone Meal: Moves the plant on by one stage, but not every time",
      "Automatic picking: Grass-type Pokémon in a Pasture Block pick berries (Cobbleworkers, an add-on)",
    ],
  },
  hints: {
    elsewhere: (text, page) => `No “${text}” on the ${page} page, but the site has it here:`,
    also: "This name is also in",
    close: (text) => `No “${text}”. Did you mean one of these?`,
    nowhere: (text) => `Nothing on the site matches “${text}”. Check the spelling, or type less of it.`,
    hidden: (text, count) => `${count} ${count === 1 ? "result matches" : "results match"} “${text}”, but your filters hide ${count === 1 ? "it" : "them"}`,
    clearFilters: "Clear filters and show results",
    inPage: (page) => `See it in ${page}`,
    openPage: "Open this page",
    searchThis: "Search this name",
    notHere: (text) => `No “${text}” on this page`,
    howToFind: "How to find things",
  },
  counters: {
    open: "How to beat it",
    openTeam: "How to beat each one",
    title: "Counters",
    subtitle: "Pick the Pokémon you can't beat and see who to send and which move to use",
    pick: "Who do you want to beat?",
    clear: "Pick another",
    acesTitle: "Star Pokémon of each Gym Leader and Champion",
    acesHint: "Uses the moves, item and level that trainer really has",
    examples: "Often hard to beat",
    useTypes: "Hit it with",
    avoidTypes: "These do little",
    itsAttacks: "It attacks with",
    noWeakness: "No weakness. Use your strongest move",
    everythingElse: "Every other type",
    nothing: "None",
    watchAbility: "Watch out for its ability",
    teamTitle: "Who to send from your team",
    noTeam: "No team yet. Build one to see who does best",
    noneWins: "No one in your team is favoured. See the picks below",
    bestTitle: "Best picks",
    limits: { Uncommon: "Easy to find", "Ultra-Rare": "All but legendaries", special: "With legendaries" },
    beatsIn: (hits) => (hits === 1 ? "Beats it in one hit" : `Beats it in ${hits} hits`),
    cannotBeat: "Takes very long to beat it",
    lasts: (hits) => (hits === 1 ? "Faints in one hit" : `Faints after ${hits} hits`),
    lastsLong: "Lasts very long",
    against: (foe) => `Against ${foe}`,
    ofTrainer: (trainer, pokemon) => `${trainer}'s ${pokemon}`,
    fightTitle: "How the fight goes",
    ifSet: (role) => `If it is a ${role}`,
    setTitle: "Set to use",
    noSets: "No sets known for this Pokémon at this level",
    noneFound: "No one is favoured. Try a wider group",
    notes: [
      "How it is worked out: one-on-one at the same level, with yours trained as in the set and perfect IVs. Weather, stat boosts and healing are not counted",
      "Wild Pokémon: uses the sets it commonly runs. The one you meet may have other moves",
    ],
  },
  tera: {
    title: "What Tera changes",
    lead: "Stats stay the same, but some moves hit harder and the weaknesses change",
    power: "Move power",
    moves: (types) => `${types} moves`,
    hasType: (type) => (type ? `${type} moves, if it is already ${type}` : "Moves of the Tera type, if it already has that type"),
    lacksType: (type) => (type ? `${type} moves, if it is not ${type}` : "Moves of the Tera type, if that type is new to it"),
    ownMoves: "Moves of its usual types",
    otherMoves: "Moves of other types",
    same: "as before",
    stellarOnce: "Once per type in each battle. Terapagos gets it every time",
    weakTitle: "Weaknesses",
    weakTo: (type) => `It becomes pure ${type}, so it is weak to`,
    weakSame: "Same as before",
    weakOnly: "It has only its Tera type, so its weaknesses change with it",
    pickTitle: "Which type to pick:",
    pick: "one of its usual types to hit hardest, or another type to get rid of a weakness",
    notesTitle: "Rules for using Tera",
    notes: [
      "How often: one Pokémon per team in each battle, and it stays that type until the end",
      "With other forms: Mega, Z-Moves and Dynamax work in the same battle, but on different Pokémon",
      "Who cannot: a Pokémon holding a Z-Crystal or its own Mega Stone, one that is Dynamaxed, and Primal forms",
      "Weak moves: most moves of the Tera type with less than 60 power count as 60",
      "Usual types: their moves keep ×1.5, even with another Tera type",
      "Ogerpon and Terapagos: these two also gain stats",
    ],
  },
  faq: {
    title: "Help",
    subtitle: "Can't find something, or not sure how to read it? Look here",
    searchPlaceholder: "Search questions",
    open: "See common questions",
    all: "All",
    groups: { find: "Finding things", read: "Reading the info", site: "Using the site" },
    none: "No question matches",
    clear: "Show all questions",
    items: {
      missing: [
        "I'm in the right biome. Why won't it spawn?",
        "The biome is only one part. Open its card on the Spawns page and check these one by one",
        "Time and weather: some only come at night or in the rain",
        "Height: some only come underground, or at the height on the card",
        "What is nearby: some need a certain block or place close by",
        "Chance: a low % means a long wait. Food can raise it",
      ],
      where: ["I want a certain Pokémon. Where do I start?", "Press Search all at the top, type its name and pick “Where it spawns”. The card shows the biomes, time and conditions"],
      names: [
        "I don't know the name. How do I find it?",
        "Small spelling mistakes are fine. If you don't know the name at all, browse instead",
        "Pokémon: filter by type, rarity or Gen on the Spawns page",
        "Something you saw nearby: pick your biome on the Biomes page",
        "Items: browse the groups in the Item finder",
      ],
      many: ["How do I catch several Pokémon in one trip?", "Add up to 12 to the Hunt plan. It shows the fewest biomes you need to visit to find them all"],
      item: ["Where do I get an item?", "The Item finder shows every way to get it, such as crafting, buying or drops. To see what is inside a structure, use the Places page"],
      next: ["What should I do next in the game?", "Just started? Follow the First day page step by step. Already playing? The Journey page shows the next gym and how to get there"],
      percent: ["What does the spawn % on a card mean?", "Each time a Pokémon spawns near you, this is the chance that it is that one, at the best spot and time. 5% is about 1 in 20. Food is not counted"],
      pokenav: ["Why is the % different from the PokéNav?", "Tick Apply Bucket Chance in the PokéNav before you compare. The PokéNav counts the spot you stand on, so it is often lower than the card"],
      tera: [
        "What does Tera do?",
        "Stats stay the same, but moves of the Tera type hit harder and the weaknesses change",
        "A type it already has: those moves go from ×1.5 to ×2",
        "A new type: those moves go from ×1 to ×1.5, and its usual types keep ×1.5",
        "Weaknesses: only the Tera type counts. With Stellar they stay the same",
        "Limits: one Pokémon per team in each battle, and it cannot hold a Z-Crystal or its own Mega Stone",
      ],
      forms: ["Where are Alolan, Galarian and Hisuian forms?", "In the “Special Forms” box on the Pokémon's card on the Spawns page. Mega and Gigantamax are on the Forms page"],
      legend: ["Why do many legendaries have no spawn %?", "They don't spawn at random. You go to a certain place or use an item to summon them. The Legendary page shows each step"],
      groups: ["What does “All Forest biomes” mean?", "Any biome in that group works. Press the name on the card to see which ones they are"],
      saved: ["Can I lose my team and progress?", "They are kept in this browser. You won't see them on another device or after clearing browser data. To keep several teams, press “Save this plan” on the Builds page. To take everything to another device, press “Back up or move” on My page"],
      share: ["How do I send my team or plan to a friend?", "On the Builds page press “Copy team link”. On the Hunt plan page press “Copy plan link”. What your friend has saved is kept"],
      server: ["Why is my server different from this site?", "The site follows the original COBBLEVERSE. A server that changes settings or adds mods can differ"],
      wrong: ["I found a mistake or have an idea. Where do I send it?", "Press the button below and say which page it is on and what it should be. You need a GitHub account"],
    },
  },
  search: {
    button: "Search all",
    title: "Search the whole site",
    placeholder: "Pokémon, move, ability, item",
    recent: "Recently opened",
    clearRecent: "Clear list",
    goalsTitle: "What do you want to do?",
    goals: {
      start: "I just started",
      spawns: "Find a Pokémon",
      catching: "Catch it",
      fishing: "Go fishing",
      items: "Find an item",
      money: "Earn money",
      builds: "Build a team",
      training: "Get stronger",
      journey: "See where to go next",
      shiny: "Hunt a shiny",
    },
    kinds: { pokemon: "Pokémon", move: "Moves", ability: "Abilities", item: "Items", biome: "Biomes", biomeGroup: "Biome groups", place: "Places", trainer: "Trainers", fishing: "Fishing", faq: "Questions", page: "Pages" },
    moveNote: "Who learns it",
    biomeNote: "What spawns there",
    placeNote: "What is inside and how to get there",
    abilityNote: "Who has it",
    fishWater: "See what bites there",
    fishBait: "Baits that help with this",
    actions: {
      counters: "How to beat it",
      raid: "Raid Dens",
      legendary: "How to find it",
      spawns: "Where it spawns",
      catching: "Best balls",
      fishing: "Fish for it",
      ride: "Ride it",
      fossils: "Revive it",
      builds: "Build a set",
      evolution: "Evolution",
      drops: "Drops",
      shiny: "Get it shiny",
    },
    more: (count) => `Show ${count} more`,
    found: (count) => `${count} found`,
    close: (text) => `Nothing is called "${text}". Closest names:`,
    none: (text) => `Nothing found for "${text}". Try browsing these pages`,
  },
  biomesPage: {
    monsTab: "Pokémon",
    specialTab: "Conditions",
    onlyWhen: "Only with this condition",
    notListed: "No normal spawn found in this biome",
    tryAt: "Try",
    title: "Biomes",
    subtitle: "Pick the biome you are in and see which Pokémon spawn around you",
    searchPlaceholder: "Search biomes only",
    count: (count) => `${count} ${count === 1 ? "biome" : "biomes"}`,
    open: (biome) => `See what spawns in ${biome}`,
    except: "Except",
    hoenn: "With Hoenn",
    sameSpawns: "These biomes have the same Pokémon",
    timeTitle: "Time",
    spotTitle: "Where are you?",
    spots: { land: "On land", water: "In water", cave: "In a cave", fishing: "Fishing" },
    stars: "Known for",
    starsHint: "Easier to find here than in most biomes",
    common: "Often seen",
    rare: "Rare",
    more: (count) => `Show ${count} more`,
    fewer: "Show less",
    empty: "Nothing spawns at this spot at this time. Try another time or spot.",
    specialHint: "Such as rain, flowers nearby, or a structure",
    needs: { lure: "Fishing with a Lure rod", other: "A certain height, depth or light" },
    morePlaces: (count) => `${count} more`,
    notes: [
      "Chance: For one spawn at that kind of spot, in clear weather and without food",
      "In water: The surface, underwater and the floor each have their own chances",
      "Alphas: They come in almost every biome, so they are not listed",
      "Biomes with Hoenn: They appear once Hoenn is open, and only in areas nobody has visited yet",
    ],
  },
  placesPage: {
    shopTab: "Shop",
    monsTab: "Pokémon",
    notInKind: "Not in this kind. Try another one",
    notInKindShort: "Not here",
    notListed: "There is no data on this item here",
    title: "Places",
    subtitle: "Pick an area or what you want, and see where to go, what is inside and how to get there",
    searchPlaceholder: "Search places only",
    areaTitle: "Area",
    areas: { plains: "Plains", forest: "Forest", desert: "Desert", snow: "Snow", mountain: "Mountain", ocean: "Ocean", cave: "Underground", nether: "Nether", end: "End" },
    wantTitle: "What do you want?",
    wants: { evolution: "Evolution items", ball: "Balls", battle: "Battle items", care: "Medicine, candy, food", berry: "Berries", forms: "Special forms", legendary: "For legendaries", tm: "TMs", minecraft: "Minecraft items" },
    count: (count) => `${count} ${count === 1 ? "place" : "places"}`,
    sorted: "best chance first",
    none: "No place matches. Try clearing the filters.",
    types: { world: "Found in many spots", special: "Special place", gym: "Gym", league: "League" },
    everywhere: "Almost any Overworld biome",
    moreBiomes: (count) => `+${count} ${count === 1 ? "biome" : "biomes"}`,
    fewer: "Show less",
    lying: "Placed there",
    mine: (blocks) => `Mine ${blocks}`,
    kindTitle: "Pick a kind",
    howTitle: "How to get there",
    biome: "Biomes",
    under: "Underground, below",
    apart: (blocks) => `about ${blocks} blocks apart`,
    mapTitle: "What leads there",
    how: { cartographer: "Buy a map from a Cartographer villager", trader: "Buy a map from a Wandering Trader", eye: "Throw an Eye of Ender and follow it" },
    mapsIn: "Chests with a map to it are in",
    sameKind: "Places of the same kind",
    noMap: "No map or item leads there. Explore these biomes.",
    legend: (name) => `How to find ${name}`,
    journey: (region) => `See the ${region} journey`,
    lootTitle: "What is inside",
    dig: "Dug up with a brush",
    tms: (count, chance) => `${count} random TMs, ${chance} to get at least one`,
    moreItems: (count) => `${count} more items`,
    only: "Only here",
    moreMons: (count) => `Show ${count} more`,
    notes: [
      "Chance: For one chest or one spot to dig, the best of the place. Buildings differ, so an item at 100% may be in only some of them",
      "Placed there: Part of the building, such as in a filled chest or on a shelf. Towns do not all have the same buildings",
      "Regions not open yet: Places of Johto, Hoenn and Sinnoh appear once that region is open, and only in areas nobody has visited yet",
      "Terralith biomes: They come with Hoenn, such as the Mirage Isles and Sakura Grove",
    ],
  },
  ridePage: {
    title: "Ride Pokémon",
    subtitle: "Choose to fly, run or swim, then find a mount that is fast and easy to get",
    waysTitle: "How do you want to ride? Pick one or more",
    ways: { air: "Fly", land: "Land", water: "Water" },
    styles: { bird: "Bird", hover: "Hover", jet: "Jet", rocket: "Rocket", boat: "Boat", dolphin: "Dolphin", submarine: "Submarine" },
    stats: { speed: "Speed", accel: "Acceleration", skill: "Skill", jump: "Jump" },
    easy: "Easy to find",
    group: "Several seats",
    starters: "Good ones to start with",
    startersHint: "The fastest of those that are not hard to find. Select one for details",
    searchPlaceholder: "Search Pokémon to ride",
    count: (count) => `${count} Pokémon to ride`,
    none: "No Pokémon matches. Try choosing less",
    fastest: "Fastest first",
    seats: "Seats",
    seatCount: (count) => (count === 1 ? "Seats 1 player" : `Seats ${count} players`),
    forms: "Forms",
    normal: "Normal",
    upTo: (most) => `up to ${most}`,
    cannot: "This form cannot be ridden",
    juiceTitle: "Raise its speed and more",
    juiceHint: "Give your Pokémon an Aprijuice. Pick what to raise to see the recipe",
    cook: "Cook in a Campfire Pot",
    flavours: { sweet: "sweet", spicy: "spicy", dry: "dry", bitter: "bitter" },
    season: (count, flavour) => `Add ${count} of the same ${flavour} berry in the seasoning slots`,
    buy: (price) => `${price.toLocaleString("en-US")} each in a shop`,
    wild: "Found in the wild",
    cups: (count) => `${count} ${count === 1 ? "cup" : "cups"} to max`,
    full: "This is as high as it can go",
    toSpawns: "Where it spawns",
    toCatching: "Chance to catch it",
    notes: [
      "Riding: No saddle and no level needed. It has to be your own Pokémon, and not in a battle",
      "Several seats: The owner gets on first, then friends can join",
      "Stamina: It never runs out in this modpack, though a server may set it differently",
      "In the air: You cannot get off while flying. Land first",
      "Highest value: It differs for each Pokémon. An Aprijuice never takes a stat below where it started",
    ],
  },
  upgrade: {
    editTeam: "Edit team in Builds",
    startTeam: "Build a team",
    editSet: "Edit this set",
    addAndEdit: "Add to team and edit set",
    pickTitle: "Your Pokémon",
    pickHint: "Pick it to see what it should have, or choose for yourself below",
    setTitle: "What this set needs. Pick what is different",
    title: "Upgrade a Pokémon",
    subtitle: "Improve one you already have: what to use, how many, and where to get it",
    goalsTitle: "What do you want to change?",
    goals: {
      nature: ["Nature", "Raise one stat, lower another"],
      iv: ["IVs", "Up to 31 or down to 0"],
      ability: ["Ability", "Swap it, or get the hidden one"],
      tera: ["Tera type", "Pick the type it turns into"],
      dynamax: ["Dynamax Level", "More HP while Dynamaxed"],
      gmax: ["Gigantamax", "Unlock the special form"],
    },
    clear: "Start over",
    raise: "Which stat should go up?",
    lower: "Which stat can go down?",
    neutral: "No change",
    ivStat: "Which stat?",
    allStats: "All six",
    ivValue: "Set it to",
    ivMax: "31 (highest)",
    ivZero: "0 (lowest)",
    abilityTitle: "Which ability do you want?",
    abilities: { other: "The other normal one", hidden: "The hidden one", back: "From hidden back to normal" },
    teraTitle: "Which type should it be?",
    gmaxTitle: "Which Pokémon is it for?",
    gmaxMost: "Any other",
    gmaxList: "See who has a Gigantamax form",
    pickMore: "Choose above to see what you need",
    useThis: "Use",
    resultTitle: "What you get",
    whereTitle: "Where to get it",
    battleTitle: "Needed in battle",
    natureResult: (nature, up, down) => `Stats of a${/^[AEIOU]/.test(nature) ? "n" : ""} ${nature} nature: ${up} +10%, ${down} −10%`,
    natureNone: "Stats of a Serious nature: nothing goes up or down",
    ivResult: (stat, value) => (stat ? `The ${stat} IV counts as ${value}` : `All six IVs count as ${value}`),
    abilityResults: {
      other: "Swaps to its other normal ability",
      hidden: "Changes to its hidden ability",
      back: "Changes from the hidden ability to a normal one",
    },
    teraResult: (type) => `Its Tera type becomes ${type}`,
    dynamaxResult: `One level for each. It takes ${DYNAMAX_LEVELS} from level 0 to the top`,
    gmaxResult: "It takes its Gigantamax form when it Dynamaxes",
    tips: {
      nature: ["Works at any level, and you can change it again"],
      iv: ["Works at any level, but not during a battle", "Not passed on to eggs. For breeding, use a Pokémon born with high IVs"],
      ability: ["Ability Capsule: only for Pokémon with two normal abilities", "Ability Patch: only for Pokémon with a hidden ability"],
      tera: ["All the shards must be of the same type", "Ogerpon and Terapagos cannot change theirs"],
      dynamax: [`Dynamax works within ${POWER_SPOT_RANGE} blocks of a Power Spot`, "Zacian, Zamazenta and Eternatus cannot Dynamax"],
      gmax: ["Do not feed it twice: a second bowl turns it off again", `It works within ${POWER_SPOT_RANGE} blocks of a Power Spot`],
    },
    moreTitle: "Other ways to get stronger",
    toEv: "EV training: how many to beat, or which items to use",
    toLevel: "Leveling: how many candies it takes",
  },
  fossilsPage: {
    title: "Fossils",
    subtitle: "See what your fossils revive into, where to dig for more, and how to run the machine",
    viewPokemon: "What to revive",
    viewMachine: "Use the machine",
    pickTitle: "Which fossils do you have? Pick one or more",
    clear: "Clear",
    found: (count) => `${count} Pokémon ${count === 1 ? "uses" : "use"} what you picked`,
    ready: "Ready",
    kinds: {
      single: ["One fossil", "A single fossil is enough"],
      pair: ["Two fossils together", "Galar fossils give a different Pokémon for each pair"],
      special: ["Only in COBBLEVERSE", "These need rare items instead of ordinary fossils"],
    },
    ivs: (count) => `At least ${count} perfect IVs`,
    versions: "Version",
    normal: "Normal",
    shinySure: "Always shiny",
    need: (count) => (count === 1 ? "You need" : count === 2 ? "You need both" : `You need all ${count}`),
    allWays: "All ways to get it",
    digAt: "Where to dig",
    sure: "Always 1",
    perhaps: "May have it",
    maybeAt: "Small chance in:",
    lastWarning: (fossil) => `Put every item in before you fill the machine. ${fossil} revives something else on its own, and a full machine starts at once`,
    toMachine: "How to use the machine",
    toSpawns: "See it in Spawns",
    toLegendary: "See it in Legendary",
    minutes: (count) => `${count} min`,
    minutesNote: "per revival",
    oneIn: (count) => `1 in ${count}`,
    steps: {
      build: ["Build it", "Put the Data Monitor on the Fossil Analyzer and the Restoration Tank next to them. Pick a block to see its recipe"],
      fossil: ["Put in the fossil", "Hold it and right-click the machine. To take it out again, right-click with an empty hand"],
      fill: ["Fill it up", "Hold one of these and right-click the machine. One kind is enough, or mix them"],
      take: ["Wait, then take your Pokémon", "When it is done, hold a Poké Ball and right-click the machine. The Pokémon comes in that ball"],
    },
    ownerNote: (minutes) => [`Take it within ${minutes} minutes`, "Until then only the player who put in the fossil can. After that, anyone can"],
    breakNotes: [
      ["Breaking it while it works", "You get the fossils back, but lose what you filled it with"],
      ["Breaking it when it is done", "The Pokémon comes out into the world, not into your party"],
    ],
    notes: [
      "How to dig: Use a Brush on Suspicious Sand or Suspicious Gravel. If you break the block, you lose what is inside",
      "Other things that fill it: Almost any food, plant, meat or fish. Small things such as seeds take many more",
      "Hoppers: They can put in fossils and filling for you, but the third item for Genesect has to go in by hand",
    ],
  },
  welcome: {
    label: "Help me find a page",
    reopen: "Not sure where to start? Get help finding a page",
    step: (n, total) => `Question ${n} of ${total}`,
    back: "Back",
    skip: "Skip",
    questions: { first: "How long have you played COBBLEVERSE?", new: "Have you picked a starter yet?", playing: "What do you want to do today?", beaten: "Who did you beat last?" },
    beatenHint: "Everyone before them counts as beaten too",
    beatenNone: "No one yet",
    levels: {
      new: ["I'm new", "Just started, or not in the game yet"],
      playing: ["I already play", "I know the basics and want to look things up"],
    },
    answers: {
      choose: ["Not yet", "Show me which ones do well in gyms"],
      chosen: ["Yes, I have one", "Tell me what to do next"],
      journey: ["Beat the next gym", "The way there and the rewards"],
      builds: ["Build a team", "Moves, held items and teammates"],
      spawns: ["Find a Pokémon", "Where and when it appears"],
      items: ["Find an item", "Where to get or buy it"],
    },
  },
  stars: {
    star: "Star it",
    remove: "Remove star",
    added: "Kept on My page",
    removed: "Star removed",
    removedName: (name) => `Star removed from ${name}`,
    full: (most) => `You can star ${most}. Remove an old one first`,
    pokemon: "Starred Pokémon",
    items: "Starred items",
    noPokemon: "No starred Pokémon yet",
    noItems: "No starred items yet",
    how: "Press the star on a card or in its details",
    findPokemon: "Find a Pokémon",
    findItems: "Find an item",
  },
  backup: {
    open: "Back up or move",
    title: "Back up or move to another device",
    hint: "Copy everything as a link and open it on your other device",
    copyTab: "Copy from this device",
    pasteTab: "Paste on this device",
    team: "In your current team",
    beaten: "Trainers beaten",
    copy: "Copy the link",
    copied: "Copied",
    copyHint: "Send the link to yourself and open it on the other device. You are asked before anything is added",
    copyFailed: "Could not copy. Hold the link below and choose Copy",
    text: "Backup link",
    once: "The devices are not linked. After more changes, copy the link again. Anyone with the link can see your data",
    nothing: "Nothing to copy on this device yet",
    placeholder: "Paste the link from your other device here",
    found: "This link holds",
    bad: {
      none: "This is not a backup link from this site",
      cut: "Part of the link is missing or changed. Copy all of it again and paste it here",
    },
    restore: "Bring it to this device",
    join: "Add to what is here",
    joinHint: "Everything on this device stays. Gym progress comes from the device with more wins",
    replace: "Replace everything here",
    replaceHint: "This device will have only what is in the link",
    long: (size) => `The link has ${size.toLocaleString("en-US")} characters, too many for one Discord message. Use email or a note`,
    incoming: "Bring in from your other device",
    incomingHint: "Opened inside a chat app? Open the link in the browser you use for this site, as each keeps its own data",
    done: "Everything is in",
    doneLeft: (n) => `Brought in, but there was no room for ${n} more`,
  },
  mine: {
    settings: "Settings",
    recent: "Recently opened",
    modeHint: "Pick the one your server uses. Journey, Counters and your battle plans go by it",
    language: "Language",
    data: "My data",
    dataHint: "Kept only in this browser. Clearing browser data removes it",
    clear: "Clear this device",
    clearTitle: "Clear everything on this device?",
    clearHint: "Battle plans, stars, your team, gym progress, hunt plan, basket and recently opened pages will be removed. You can undo it until you leave this page",
    clearNow: "Clear everything",
    cleared: "Everything was cleared",
    nothing: "Nothing to clear yet",
  },
  plans: {
    team: "Your current team",
    teamCount: (n, most) => `${n} of ${most} Pokémon`,
    noTeam: "No team yet",
    noTeamHint: "Pick your Pokémon and see the best sets",
    keptLabel: "What you kept",
    battlesHint: "Open a plan to see who should fight whom",
    title: "My page",
    subtitle: "What you have under way, your teams for each fight, and what you starred. Kept in this browser",
    ongoing: "Under way",
    battles: "Battle plans",
    build: "Build a team",
    keep: "Save this plan",
    keepHint: "Keep this team together with its opponent and open it any time",
    keepTeamHint: "Keep this team, then build another without losing it",
    kept: (name) => `Saved in “${name}”`,
    changed: (name) => `Changed from “${name}”, not saved yet`,
    keepChanges: "Save changes",
    keepNew: "Save as a new plan",
    see: "See saved plans",
    full: (most) => `You can keep ${most} plans. Delete one you no longer use to save more`,
    against: (trainer) => `Team for ${trainer}`,
    anyone: "Team for anyone",
    noTrainer: "No opponent picked",
    level: (level) => `Worked out at Lv. ${level}`,
    states: { next: "Up next", beaten: "Beaten" },
    open: "Open plan",
    name: "Plan name",
    rename: "Rename",
    keepName: "Save name",
    remove: "Delete plan",
    removed: (name) => `Deleted “${name}”`,
    unsaved: "Your current team is not saved",
    empty: "No saved plans yet",
    emptyHint: "Build a team, pick an opponent and press “Save this plan”",
    replaceTitle: "Your current team is not saved",
    replaceHint: (name) => `Opening “${name}” replaces this team`,
    keepFirst: "Save this team, then open",
    replace: "Open without saving",
    cancel: "Cancel",
    noJourney: "Not started yet",
    noJourneyHint: "Tick the gyms you have beaten to see who is next",
    journeyDone: "All beaten",
    noHunt: "Nothing to hunt yet",
    noHuntHint: (most) => `Pick up to ${most} Pokémon and see where to go`,
    huntLeft: (n) => `${n} left to catch`,
    huntDone: "All caught",
    huntCount: (got, all) => `${got} of ${all} caught`,
    noBasket: "Basket is empty",
    noBasketHint: "Add what you want to buy and see what it costs",
    basketKinds: (n) => `${n} ${n === 1 ? "item" : "items"} to buy`,
    basketPieces: (n) => `${n.toLocaleString("en-US")} in total`,
  },
  resume: {
    title: "Pick up where you left off",
    nextGym: (name) => `Next gym: ${name}`,
    nextTrainer: (name, role) => `Next up: ${name} (${role})`,
    nextStep: (title) => `Next step: ${title}`,
    cap: (level) => `Level cap ${level}`,
    way: "How to get there",
    team: "Build a team",
    beaten: "I won",
    allSteps: "See all steps",
    stepDone: "Done",
    undo: "Undo",
    hide: "Hide until there is new progress",
  },
  start: {
    title: "Your first day",
    subtitle: "From joining the game to being ready for the first gym",
    kitTitle: "What you get for free",
    kitHint: "You get it as soon as you pick a starter",
    kit: {
      iron_backpack: ["Iron Backpack", "Wear it for more storage"],
      pokedex_red: ["Pokédex", "Scan Pokémon for their info"],
      poke_ball: ["Poké Ball", "For catching Pokémon"],
      oran_berry: ["Oran Berry", "Restores a little HP"],
      trainer_card: ["Trainer Card", "Shows your level cap and makes trainers appear"],
      written_book: ["Guidebook", "COBBLEVERSE's own guide"],
      map: ["First gym map", "Leads you to Brock"],
    },
    pickTitle: "Pick a starter",
    pickHint: "The bar shows how easily it gets through the first 4 gyms. Open a card to see what to watch out for.",
    easiest: "Easiest",
    ease: { easy: "Easy", medium: "Medium", hard: "Needs help" },
    gymsLabel: "Foes beaten in each gym",
    beats: (gym, n, team) => `${gym}: beats ${n} of ${team}`,
    region: (name) => `${name} group`,
    line: "Evolves into",
    atLevel: (level) => `Lv. ${level}`,
    byFriendship: "Friendship",
    noLine: "It can evolve in several ways, mostly with stones. The Evolution page shows how.",
    gymsTitle: "In the first 4 gyms",
    gymsHint: "Using only this Pokémon, without healing",
    by: (name, cap) => `${name} Lv. ${cap}`,
    move: "Best move",
    stop: "Loses to",
    helpers: "Easy catches that help",
    watch: (gyms) => `Bring help for ${gyms}`,
    watchNone: "Does well in all 4 gyms",
    more: "See more",
    openSpawn: "Stats and moves",
    openBuilds: "Builds",
    openEvolution: "Evolution",
    stepsTitle: "What to do next",
    stepsDone: (done, total) => `${done} of ${total} done`,
    reset: "Start over",
    saved: "Saved on this device",
    steps: {
      pick: ["Pick a starter", "Press C to open the choice. The free items come by themselves", "See starters"],
      carry: ["Keep the Trainer Card with you", "Without it in your inventory, no trainers appear around you", "See trainers"],
      balls: ["Make more Poké Balls", "4 Red Apricorns + 1 Copper Ingot make 4", "See Poké Ball"],
      catch: ["Catch 2–3 teammates", "Choose ones that help where your starter loses", "Easy catches"],
      village: ["Find a village", "The Healing Machine in its Poké Center heals your team", "See villages"],
      train: ["Train to level 20", "Brock's strongest is Lv. 20, and your own cap is Lv. 25", "How to level"],
    },
    earlyTitle: "Good early catches",
    earlyHint: "Common, low level and useful in the first 4 gyms",
    levels: (low, high) => `Lv. ${low}–${high}`,
    times: { day: "Day", night: "Night" },
    helps: "Helps against",
    moreBiomes: (n) => `and ${n} more`,
    journeyTitle: "Ready? Go and beat Brock",
    journeyText: "The Journey page has the way, the rewards and every gym after him",
    notes: [
      "Starter ratings: An estimate at each gym's level cap, with level-up moves, no held item, and against the Default mode teams",
      "Level cap: It starts at 25 and rises with each gym leader you beat. Pokémon above it can't fight trainers",
      "Monsters and hunger: Both are off by default in COBBLEVERSE, so exploring at night is safe",
      "Healing Machine: Making one takes a Max Revive, so use the ones in villages at first",
      "Buying things: Put a Display Case next to a jobless villager to get a merchant who takes CobbleDollars",
      "Exp for the team: Pokémon that did not fight get half the Exp. Losing gives none",
    ],
  },
  held: {
    title: "Held items",
    subtitle: "Pick what the item should help with, then see where to get it and who suits it",
    open: "What it does and who suits it",
    searchPlaceholder: "Search held items only",
    goalsTitle: "What should the item help with?",
    goals: { power: "Hit harder", speed: "Be faster or go first", bulk: "Take more hits", heal: "Restore HP", guard: "Block bad effects", disrupt: "Bother the foe", field: "Weather and terrain", raise: "Levels and EVs" },
    berries: "Berries can be held too: see the Berries page",
    count: (count) => `${count} ${count === 1 ? "entry" : "entries"}`,
    order: "most used first",
    none: "No held items found",
    kinds: (count) => `${count} kinds`,
    only: (names) => `Only for ${names}`,
    pick: "Pick the one you need",
    pickFirst: (count) => `Open to pick one of ${count} and see how to get it`,
    users: (count) => `Recommended for ${count} Pokémon`,
    lost: "Lost after use",
    kept: "Once per battle",
    keptNote: "Works once per battle, but you still have it afterwards",
    lostNote: { always: "Once it works in a battle, it is gone for good", notPlayers: "Once it works against wild Pokémon or trainers, it is gone for good. Against players you keep it", notWild: "Once it works against trainers or players, it is gone for good. Against wild Pokémon you keep it" },
    noneNote: "Holding it does nothing, so there is no need to look for it",
    whoTitle: (count) => `Suits ${count} Pokémon`,
    whoHint: "Click a Pokémon to see its full set",
    waysTitle: "How to get it",
    openFinder: "Open in the Item finder",
    notes: ["How many: A Pokémon can hold one item at a time", "Choice items: They lock the first move used. Switch out to pick another", "Eject Button: No way to get it is known in the modpack, so it is not listed", "Mega Stones and Z-Crystals: See the Forms page"],
  },
  abilitiesPage: {
    title: "Ability Finder",
    subtitle: "Pick an ability, then see which Pokémon have it and how to get it",
    searchPlaceholder: "Search abilities only",
    goalsTitle: "What should the ability do?",
    goals: { field: "Set weather or terrain", immune: "Block a type", power: "Stronger moves", raise: "Raise own stats", lower: "Lower foe's stats", speed: "More Speed", first: "Move first", bulk: "Take less damage", heal: "Restore HP", cure: "Resist status", inflict: "Inflict status", trap: "Trap the foe" },
    count: (count) => `${count} ${count === 1 ? "ability" : "abilities"}`,
    none: "No abilities match. Try clearing the filters",
    slots: { normal: "Normal", hidden: "Hidden", special: "Special form" },
    owners: (count) => `${count} Pokémon`,
    slotLabel: "Kind of ability",
    worldBadge: "Works outside battle",
    worldTitle: "Outside battle",
    world: {
      levitate: "Falls slowly: gravity is only half as strong",
      lightningrod: "Draws lightning to itself, and gets Strength II for 1 minute when struck",
      voltabsorb: "Heals at once when struck by lightning",
      motordrive: "Gets Speed II for 1 minute when struck by lightning",
    },
    whoTitle: (count) => `${count} Pokémon ${count === 1 ? "has" : "have"} it`,
    whoHint: "Select one to see how to get it",
    usedFirst: "top picks are shown first",
    recommended: "Top pick",
    ways: { always: "It already has it", share: "Catch one that has it", capsule: "Use an Ability Capsule", meal: "Eat a meal, then search", patch: "Use an Ability Patch", raid: "Catch it in a Raid Den", breed: "Breed for it", fish: "Fish with an Enigma Berry", form: "Change form" },
    how: {
      always: (name) => `Every ${name} has this ability, except those with their hidden one`,
      share: (name, other) => `Each ${name} gets this one or ${other} at random`,
      capsule: "Use it on one you own to switch to its other normal ability. It does not work while the Pokémon has its hidden ability",
      meal: (name, sauces, each, blocks) => `Cook a CobbleCuisine meal with ${sauces} Sour Bean Sauces in the seasoning slots (${each}% each) and eat it. Then look for a ${name} that newly spawns within ${blocks} blocks`,
      evolve: (name) => `Evolve it into ${name} afterwards: it keeps its hidden ability`,
      patch: "Works on one you already own. Using another one switches it back to a normal ability",
      raid: "This boss can come with its hidden ability, with the same chance at every star level",
      breed: (without) => `60% of the eggs if the mother (or the partner of a Ditto) has its hidden ability, ${without}% if not`,
      fish: "Put an Enigma Berry on the rod. What you reel in may have its hidden ability",
      formItem: (item) => `It has this ability after changing form with ${item}`,
      formMove: (move) => `It has this ability after changing form, for which it has to know ${move}`,
      form: "It has this ability after changing form",
    },
    links: { capsule: "How to get Ability Capsules", meal: "How to make Sour Bean Sauce", patch: "How to get Ability Patches", raid: "See this boss", breed: "Plan the breeding", fish: "How to get Enigma Berries", form: "See its special form" },
    notes: [
      "Wild Pokémon: They never have their hidden ability on their own. A meal or bait has to help",
      "Evolution: A Pokémon keeps its hidden ability when it evolves, though the new form may have a different one in that place",
      "Honey tree: Use a Honey Bottle on a Saccharine Log. Pokémon that come to it have a 5% chance of their hidden ability",
      "Capsule or Patch: The Ability Capsule switches between normal abilities, the Ability Patch between normal and hidden",
    ],
  },
  movesPage: {
    pokemonLabel: "Find a Pokémon",
    pokemonPlaceholder: "Name of a Pokémon",
    title: "Move Finder",
    subtitle: "Pick a move, then see which Pokémon can learn it and the easiest way to teach it",
    searchPlaceholder: "Search moves only",
    goalsTitle: "What should the move do?",
    goals: { first: "Strike first", heal: "Restore HP", up: "Raise own stats", down: "Lower foe's stats", sleep: "Put to sleep", par: "Paralyze", brn: "Burn", psn: "Poison", protect: "Protect", hazard: "Set hazards", swap: "Switch out", field: "Weather or terrain" },
    moveType: "Type of the move",
    clear: "Clear filters",
    noMoves: "No moves match. Try clearing the filters",
    learners: (count) => `${count.toLocaleString("en-US")} Pokémon can learn it`,
    neverMisses: "Always hits",
    sortLabel: "Sort by",
    sorts: { "": "Suggested", power: "Power", accuracy: "Accuracy", learners: "Most learners" },
    howTitle: "How to teach it",
    easiest: "Easiest",
    otherWays: (count) => `Other ways (${count})`,
    worksFor: (count) => `Works for ${count.toLocaleString("en-US")} Pokémon`,
    ways: { tm: "Use a TM", level: "Level up", breed: "Breed for it", breeder: "Buy from a Pokémon Breeder", tutor: "Buy from a Move Tutor", legacy: "Legacy move", form: "Change form", star: "No known way" },
    how: {
      tm: "Hold the TM and right-click your Pokémon. It is used up. Pokémon that learn the move by level can use it right away, before they reach the level",
      level: (name, level) => (level <= 1 ? `${name} knows it from the start` : `Train ${name} to level ${level}`),
      levelAll: "Train it to the right level. The list below shows the level for each Pokémon",
      breed: "It is an egg move: a Pokémon that knows it has to pass it on. The Breeding page finds a pair",
      breeder: (emeralds, gems, gem) => `Villagers with the Pokémon Breeder job sell it for ${emeralds} Emeralds + ${gems} ${gem}${gems > 1 ? "s" : ""}. Which moves they offer is random`,
      tutor: (emeralds, gems, gem) => `Villagers with the Move Tutor job sell it for ${emeralds} Emeralds + ${gems} ${gem}${gems > 1 ? "s" : ""}. Which moves they offer is random`,
      legacy: "Smelt the TM of this move in a furnace. Hold the Legacy item you get and right-click your Pokémon",
      form: "It gets the move when it changes form",
      star: "It needs a teaching item that cannot be obtained in the modpack",
    },
    getTm: "How to get the TM",
    getBlock: "How to make the job block",
    planBreeding: "Plan the breeding",
    whoTitle: (count) => `${count.toLocaleString("en-US")} Pokémon can learn it`,
    whoHint: "Select one to see how to teach it",
    sortedBy: (stat) => `Highest ${stat} first`,
    wayLabel: "Way of learning",
    pokemonCount: (count) => `${count.toLocaleString("en-US")} Pokémon`,
    noPokemon: "No Pokémon match",
    atLevel: (level) => (level <= 1 ? "From the start" : `Level ${level}`),
    open: "Who learns it and how to teach it",
    notes: [
      "TMs reach far: They work on Pokémon that learn the move by level or by TM, and are used up after one use",
      "Villagers that teach: Place the job block near a villager without a job. The expensive moves come once the villager has levelled up",
      "Legacy: Smelt a TM in a furnace to get it. It only works on Pokémon that can learn the move as a Legacy move",
      "Order of the list: Sorted by the stat the move uses: Attack for physical moves, Sp. Atk for special ones",
    ],
  },
  fishing: {
    title: "Fishing",
    subtitle: "See what bites in each kind of water, and which rod and bait find it soonest",
    views: { place: "I am here", pokemon: "I want this one", bait: "Choose bait" },
    viewHints: { place: "See what you can catch", pokemon: "Where, with which rod and bait", bait: "See what each one does" },
    whereAreYou: "Where are you fishing?",
    waters: { river: "River", ocean: "Ocean", coast: "Beach", swamp: "Swamp", jungle: "Jungle", forest: "Forest", plains: "Plains", dry: "Dry land", cold: "Cold and mountains", mushroom: "Mushroom Fields", cave: "Underground", structure: "Structures" },
    which: "Which one",
    mostBiomes: "Most biomes",
    manyBiomes: (n) => `Many places (${n} biomes)`,
    anyCave: "Underground water, almost any biome",
    alsoIn: (names) => `Same in ${names}`,
    sameIn: (n) => `Show the ${n} biomes with the same chance`,
    time: "Time of day",
    found: (n, wait) => `${n} kinds bite · one bite every ~${wait}`,
    empty: (share) => `The other ${share} of the time you reel in nothing`,
    cardHint: "%: chance that a bite is this one. Below it: average wait. Press one for the bait that helps",
    showAll: (n) => `Show all ${n}`,
    showLess: "Show less",
    myRod: "My rod",
    enchants: { lure: "Lure", luck: "Luck of the Sea" },
    enchantHints: { lure: "faster bites", luck: "more rare Pokémon" },
    none: "None",
    fastest: "Fastest",
    never: "Never",
    seconds: (n) => `~${Math.round(n)} s`,
    duration: (s) => (s < 95 ? `${Math.round(s)} s` : s < 5700 ? `${Math.round(s / 60)} min` : `${Number((s / 3600).toFixed(s < 36000 ? 1 : 0)).toLocaleString("en-US")} h`),
    pick: "Pokémon to fish for",
    clear: "Clear",
    allFish: (n) => `All ${n} Pokémon you can fish up`,
    notFished: (name) => `${name} cannot be fished up`,
    seeSpawns: "See other places it spawns",
    needsLure: (name, level) => `${name} only bites on a rod with Lure ${level}`,
    useLure: (level) => `Use Lure ${level}`,
    fishAt: "Go fishing in",
    chance: "Chance",
    waiting: "Average wait",
    otherPlaces: "Choose a place",
    baitTitle: "Which bait to use",
    picks: { easy: "Easiest", best: "Highest chance", rare: "With a rare item" },
    direct: "Goes straight on the rod, no cooking",
    cook: (item) => `Add as seasoning when cooking ${item} in a Campfire Pot, then put it on the rod`,
    wish: "What do you want?",
    wishes: { rarity: "Rare ones", bite: "Shorter wait", shiny: "Shiny", type: "Type", egg: "Egg group", ev: "EVs", iv: "IVs", nature: "Nature", other: "Other" },
    howToUse: "A rod holds one kind at a time. To combine effects, add up to 3 as seasoning to a Poké Bait.",
    chanceOf: (share) => `${share} chance`,
    effects: {
      rarity: (from, to) => `Rare groups ${from} → ${to}`,
      bite: (percent) => (percent >= 100 ? "Bites almost at once" : `Wait ${percent}% shorter`),
      shiny: (times) => `Shiny chance ×${times}`,
      type: (type, times) => `${type} type ×${times}`,
      egg: (group, times) => `${group} egg group ×${times}`,
      ev: (stat) => `Only Pokémon that give ${stat} EVs`,
      iv: (stat, n) => `${stat} IV +${n}`,
      nature: (stat) => `Nature that raises ${stat}`,
      gender: { male: "Male", female: "Female" },
      level: (n) => `Level +${n}`,
      size: { up: (percent) => `${percent}% bigger`, down: (percent) => `${percent}% smaller` },
      mark: (times) => `Mark chance ×${times}`,
      friendship: (n) => `Friendship +${n}`,
      ability: "Hidden Ability",
      alpha: "Alpha Pokémon",
      drops: "One more roll for drops",
    },
    startTitle: "How to start",
    getRod: "How to get a rod",
    steps: (price) => [
      ["Get a rod", `Buy a Poké Rod for ${price} CobbleDollars. Minecraft’s own rod does not catch Pokémon.`],
      ["Enchant it", "Lure brings faster bites. Luck of the Sea brings more rare Pokémon."],
      ["Add bait", "In your inventory, pick up the bait and right-click the rod with it."],
      ["Reel in on time", "When the bobber dips, reel in within 1–2 seconds. Rare ones give you less time."],
    ],
    notes: (items) => [
      "%: the chance that one Pokémon that bites is that one",
      `Items: ${items}% of bites are items instead of Pokémon`,
      "Time: only the wait for a bite, without battles or casting again",
      "Bait: one is used per Pokémon. Items and missed bites cost none",
      "Rods: every colour fishes the same, but only a Love Rod gets the heart-patterned Wooper and only a Master Rod the Nero Whiscash",
      "Catching: a Lure Ball works 4 times better on fished Pokémon",
    ],
  },
  training: {
    title: "EV & Level Training",
    subtitle: "Pick a stat to raise, then see how many Pokémon to beat, where to go, and what to buy instead",
    views: { ev: "Train EVs", level: "Gain levels" },
    viewHints: { ev: "Raise the stats you want", level: "How many candies, and what they cost" },
    stats: { hp: "HP", atk: "Attack", def: "Defense", spa: "Sp. Atk", spd: "Sp. Def", spe: "Speed" },
    statLabel: "Which stat do you want to raise?",
    planTitle: (name) => (name ? `EVs of the ${name} set` : "EVs of your set"),
    clearPlan: "Clear set",
    amountLabel: "EVs to gain",
    full: (n) => `Max ${n}`,
    fightTitle: (n, stat) => `How many to beat for +${n} ${stat}`,
    heldItem: "Held item",
    withItem: "Power item",
    withoutItem: "No item",
    gives: (n, stat) => `Gives ${n} ${stat}`,
    givesOther: "Any other",
    toBeat: "Pokémon",
    never: "Never gives it",
    holdItem: (name) => `Let it hold a ${name}: +8 for every Pokémon beaten`,
    powerParts: "Craft it from 2 Diamonds, 2 Mint Leaves and 4 Concrete. It never wears out",
    otherWarning: (total) => `Others also give EVs you do not want, and all stats together stop at ${total}. Pokémon that give this stat are better`,
    spotsTitle: (stat) => `Where to train ${stat}`,
    spotsHint: "Most EVs per Pokémon first. Open a card to see all that appear",
    drinkTitle: (name) => `Drink a ${name} first`,
    drinkText: (stat) => `Only Pokémon that give ${stat} will appear near you`,
    giveIt: "give it",
    moreBiomes: (n) => `+${n} more ${n === 1 ? "biome" : "biomes"}`,
    showAll: (n) => `Show all ${n} places`,
    showLess: "Show fewer",
    appears: (chance) => `${chance} of what appears`,
    alsoIn: "Same in:",
    giversTitle: (stat, share) => `Pokémon that give ${stat} (${share})`,
    othersTitle: (n) => `Others found here (${n})`,
    itemsTitle: "Use items instead",
    cheapest: "Cheapest",
    each: (n, price) => `+${n} each · ${price}`,
    undoTitle: "Raised the wrong stat?",
    lowers: (stat, n) => `Lowers ${stat} by ${n} each`,
    resets: "Sets all EVs to 0",
    pick: "Pokémon (optional)",
    usualGrowth: "No Pokémon picked, so this uses the most common EXP curve",
    from: "Level now",
    to: "Level you want",
    badLevels: "The level you want must be higher than the level now",
    expTitle: (from, to) => `Level ${from} to ${to} takes`,
    withCandies: "With candies",
    orBeat: (n) => `Or beat about ${n} wild Pokémon of the same level`,
    tipsTitle: "Get more out of it",
    eggTip: (times) => `${times} times the EXP from battles for the holder`,
    shareTip: "The holder gets half the EXP without fighting",
    xlTip: "Not sold in shops. Craft it from 3 of size L",
    rules: {
      ev: [
        "Limits: 252 in one stat, 510 in all together",
        "What counts: At level 100, every 4 EVs add 1 point to the stat",
        "Who gets EVs: Pokémon that faced the one beaten, and any holding an Exp. Share, which gets them in full",
        "Catching: A catch during a battle gives EVs. A ball thrown outside of battle does not",
        "At the level cap: Levels stop, but EVs still go up",
        "Chances: For open ground in clear weather. Rain, structures and special blocks change what appears",
      ],
      level: [
        "Level cap: At the cap of the next gym, EXP stops, from candies and Rare Candy too. See the cap on the Journey page",
        "Candies: Sizes XS to L cost the same for each point of EXP",
        "Rare Candy: One level. Not sold in shops, so best kept for high levels",
        "More EXP: Traded Pokémon get 1.5 times, and very friendly ones 1.2 times",
      ],
    },
  },
  money: {
    title: "Earn CobbleDollars",
    subtitle: "Where money comes from, how much you get, and what suits the point you are at",
    goalLabel: "How much do you need?",
    goalPlaceholder: "Amount or item to buy",
    goalNotFound: "No shop sells that item",
    stages: { early: "Early game", middle: "Mid game", late: "Late game", added: "Add-ons (not part of COBBLEVERSE)" },
    units: { win: "per win", item: "each", hour: "per hour for one", trip: "per trip" },
    needed: {
      win: (n, atBest) => `${atBest ? "At least" : "About"} ${n.toLocaleString("en-US")} ${n === 1 ? "win" : "wins"}`,
      item: (n) => `${n.toLocaleString("en-US")} to sell`,
      hour: (n) => `About ${n.toLocaleString("en-US")} ${n === 1 ? "hour" : "hours"} with one`,
      trip: (n) => `At least ${n.toLocaleString("en-US")} ${n === 1 ? "trip" : "trips"}`,
    },
    howTo: "How to do it",
    perWin: "Average per win",
    perTrip: "Per trip",
    openPage: (page) => `Open ${page}`,
    duration: (min) => (min < 60 ? `${min} min` : `${Number((min / 60).toFixed(1))} h`),
    calcTitle: "Calculator",
    views: { calc: "Calculator", ways: "Ways to earn" },
    viewHints: { calc: "What battles and sales pay, and what shopping costs", ways: "What to do at each point of the game" },
    calcs: { battle: "Battle", sell: "Sell items", buy: "Buy items", pasture: "Gimmighoul" },
    opponent: "Opponent",
    wild: "Wild Pokémon",
    count: "How many",
    level: "Level",
    min: "Lowest",
    average: "Average",
    max: "Highest",
    battleNote: "Counts the level of every Pokémon on the losing team, even those that never came out",
    item: "Item to sell",
    itemSearch: "Type a name or pick a kind",
    itemNotFound: "Cobble Merchants do not buy that. Pick a kind above to see what they buy",
    kinds: "Kinds of items they buy",
    sellGroups: { popular: "Worth selling", vitamins: "PP & vitamins", healing: "Medicine", valuables: "Valuables", food: "Modded food", vanilla: "Minecraft food" },
    moreItems: (count) => `${count} more`,
    amount: "How many",
    total: "You get",
    packed: (items, total) => `Make them into this first to get more: ${items} = ${total}`,
    sellNote: "Sneak and right-click a Cobble Merchant to sell. They only buy the items in these kinds",
    mons: (slots) => `Gimmighoul (up to ${slots})`,
    friendly: (times) => `Friendship at 255 (×${times})`,
    perHour: "Average per hour",
    pastureNote: "Counts loose Relic Coins. Packed into Relic Coin Sacks they sell for about 11% more",
    rules: (multiplier) => [
      `Winning a battle: (all levels of the losing team added up)² ÷ 10 × ${multiplier}, then × 1.5–3 at random`,
      "Several trainers at once: only one of them pays",
      "Other players: pay nothing",
      "Raid Dens: a fixed amount for each star level",
      "Buying to resell: nothing makes a profit",
    ],
    earn: "How to earn it",
    sells: (price) => `Cobble Merchants buy it for ${price} each`,
  },
  basket: {
    title: "Basket",
    search: "Search items to buy",
    kinds: "Kinds of items for sale",
    popular: "Often bought",
    pick: "Press to add to the basket",
    add: (name) => `Add ${name} to the basket`,
    see: (kinds) => `See basket · ${kinds} ${kinds === 1 ? "item" : "items"}`,
    empty: "Press what you want to buy and see the total here",
    clear: "Empty basket",
    total: "Total CobbleDollars",
    each: (price) => `${price} each`,
    dearer: (shops) => `Costs more at: ${shops}`,
    less: (name) => `One less ${name}`,
    more: (name) => `One more ${name}`,
    moreTen: (name) => `Ten more ${name}`,
    howMany: (name) => `How many ${name}`,
    remove: (name) => `Remove ${name}`,
    put: "Add to basket",
    open: (count) => `See basket (${count.toLocaleString("en-US")} of these)`,
  },
  legendary: {
    title: "How to get legendaries",
    subtitle: "Open a card for the steps, from finding the place to calling it out",
    open: "How to get",
    search: "Search legendaries only",
    wayLabel: "How to get it",
    ways: { summon: "Summoned at an altar", wild: "Spawns in the wild", place: "Spawns at one place", other: "Revived, hatched or evolved" },
    regionLabel: "Region needed",
    regions: { kanto: "Kanto (from the start)", johto: "Johto", hoenn: "Hoenn", sinnoh: "Sinnoh" },
    anyRegion: "From the start",
    needRegion: (region) => `Unlock ${region} first`,
    count: (shown, total) => `Showing ${shown} of ${total}`,
    noResults: "No Pokémon match these filters",
    noResultsHint: "Try another name or reset the filters",
    levels: (min, max) => (min === max ? `Lv. ${min}` : `Lv. ${min}-${max}`),
    shiny: (percent) => `${percent}% shiny`,
    raid: "In Raid Dens",
    shinyTitle: "Want a shiny?",
    shinyText: (item, insteadOf) => `Use ${item} instead of ${insteadOf}: it is always shiny`,
    raidNote: "Another way: it can be the boss of a Raid Den",
    places: { nightmare: "Newmoon Island (Nightmare Dimension)", temple: "Temple of Sinnoh", machine: "Resurrection Machine", breed: "Pasture Block", evolve: "Evolution" },
    dims: { overworld: "Overworld", nether: "Nether", end: "The End", distortion: "Distortion World" },
    unlock: "Unlock",
    unlockText: { johto: "Beat champion Blue (Kanto)", hoenn: "Beat champion Lance (Johto)", sinnoh: "Beat champion Rocco (Hoenn)" },
    reopen: "first, then close and reopen the world or server once. New places appear in areas nobody has visited yet",
    terralithNote: "These biomes come with Hoenn",
    find: "Find the place",
    findEither: "Either place will do",
    seePlace: "See it on the Places page",
    anyBiome: "Any biome",
    apart: (blocks) => `about ${blocks} blocks apart`,
    useTable: (finder, table) => `Put ${finder} and an empty Map in a ${table} to get a map to the place`,
    noFinder: "There is no radar for this place: explore this biome",
    seeker: (item) => `If nothing is found, move on and try again, or add a ${item} to search farther`,
    prepare: "Get the items",
    call: { summon: "Call it out", wild: "Look for it", place: "Wait for it", other: "Do this" },
    where: "Where",
    whereForm: (form) => `${form} form`,
    everywhere: "Every Overworld biome",
    moreBiomes: (n) => `and ${n} more that come with Hoenn`,
    time: { day: "Day", night: "Night" },
    weather: { rain: "In rain", thunder: "In a thunderstorm", dry: "When it is not raining" },
    sky: "Open sky",
    noSky: "Out of sight of the sky",
    below: (y) => `Below Y ${y}`,
    near: (block) => `Near ${block}`,
    on: (block) => `On ${block}`,
    water: "In water",
    boost: { rain: (n) => `${n}× as likely in rain`, thunder: (n) => `${n}× as likely in thunderstorms` },
    recipe: "Crafted from",
    makes: (n) => `One craft makes ${n}`,
    once: "Certain on the first win only",
    later: (percent) => `${percent}% chance after that`,
    gacha: "Also in the gacha machine of the Doctors add-on",
    placeOf: (name, biomes) => `${name} is in ${biomes}`,
    notes: "Good to know",
  },
  hunt: {
    copyLink: "Copy plan link",
    open: "Where to catch this team",
    inPlan: "In plan",
    fullShort: "Plan full",
    openPlan: (n) => `Open hunt plan (${n})`,
    addAndOpen: "Add to hunt plan",
    title: "Hunt plan",
    subtitle: "Pick several Pokémon and see where to go to find them all in the fewest trips",
    pick: (n, most) => `Add a Pokémon you want (${n}/${most})`,
    useTeam: "Use my team",
    clear: "Clear plan",
    cleared: "Plan cleared",
    full: (most) => `A plan holds ${most}. Remove the ones you caught to add more.`,
    sharedList: "This plan came from a link. Your own plan is still saved.",
    backToMine: "Back to my plan",
    keepShared: "Replace my plan with it",
    empty: "Which ones do you want?",
    addMore: "Add more?",
    emptyHint: "Pick as many as you like, or search above",
    caught: "Caught",
    remove: "Remove from the plan",
    done: "You caught them all!",
    summary: (stops, pokemon) => `${stops} ${stops === 1 ? "place" : "places"} to find ${pokemon === 1 ? "it" : `all ${pokemon}`}`,
    catches: (n) => `${n} Pokémon here`,
    orAt: (names, more) => `Or go to ${names}${more > 0 ? ` and ${more} more` : ""}`,
    noneNear: "Can't find this biome?",
    instead: "These work too, with a similar chance",
    skip: "Leave this biome out",
    openBiome: "See this biome",
    skipped: "Biomes left out",
    onlyThere: (names) => `Only in biomes you left out: ${names}`,
    putBack: (biome) => `Put ${biome} back in the plan`,
    thenEvolve: (name) => `Then evolve it into ${name}`,
    howToEvolve: "How to evolve it",
    perSpawn: "per spawn",
    food: "Best value food",
    moreFood: "Other food",
    balls: "Which ball to use",
    elsewhere: "Do not spawn naturally",
    fossil: "How to revive it",
    otherWay: "How to get it",
    notes: [
      "How places are chosen: the fewest biomes, where each Pokémon has at least half the chance of its best place",
      "Earlier stages: when an earlier stage is clearly easier to find, the plan has you catch that one",
      "Distance: the plan does not know how far a biome is in your world. Leave out one that is too far and it finds another",
    ],
  },
  food: {
    title: "Food for finding Pokémon",
    subtitle: "Pick the Pokémon you want and see which food raises its spawn chance for the least effort",
    open: "Food to find it",
    pick: "Pokémon to find",
    clear: "Clear",
    empty: "Pick the Pokémon you want to find",
    emptyHint: "Search above, or try one of these",
    form: "Form",
    findBy: "How",
    wild: "Walking in a biome",
    fishing: "Fishing",
    whereTitle: "1. Where to look",
    foodTitle: "2. Which food to use",
    needsMore: "Extra conditions",
    allPlaces: (n) => `Show all ${n} places`,
    fewerPlaces: "Show fewer",
    ordinarySpots: "Ordinary places",
    specialSpots: "With special conditions",
    without: "Without food",
    oneIn: (n) => `About 1 in ${n} spawns`,
    times: (n) => `×${n}`,
    dayTimes: { day: "Day", night: "Night", dusk: "Dusk", dawn: "Dawn" },
    anyTime: "Any time",
    positions: { grounded: "On land", surface: "Water surface", submerged: "Underwater", seafloor: "Water floor", fishing: "Fishing" },
    positionsInLava: "In lava",
    openSky: "Open sky",
    shade: "Under trees",
    underground: "Underground",
    deep: "Below Y 0",
    height: (y) => `Around Y ${y}`,
    weather: { rain: "While raining", thunder: "During a thunderstorm" },
    inStructure: (name) => `In: ${name}`,
    nearBlock: (name) => `Near: ${name}`,
    onBlock: (name) => `On: ${name}`,
    moons: ["Full moon", "Waning gibbous", "Last quarter", "Waning crescent", "New moon", "Waxing crescent", "First quarter", "Waxing gibbous"],
    slimeChunk: "In a slime chunk",
    lure: (level) => `Rod with Lure ${level}`,
    bestValue: "Best value",
    bestChance: "Highest chance",
    withRare: "With a rare item",
    runnerUp: "Next best",
    rare: "Uses a rare item",
    ways: { meal: "Eat it", snack: "Place it", bait: "Put on the rod" },
    snackTotal: (n, chance) => `One snack attracts ${n}; at least one is it: ${chance}`,
    plain: (chance) => `${chance} without seasoning`,
    ingredients: (n) => `${n} ${n === 1 ? "ingredient" : "ingredients"}`,
    inPot: "Made in a Campfire Pot",
    inMixer: "Made in the Mixer",
    seasoningSlots: "Seasoning slots",
    makes: (n) => `One batch makes ${n}`,
    others: "Other food that helps",
    showAll: (n) => `Show all ${n}`,
    noSpawn: (name) => `${name} does not spawn naturally`,
    noSpawnHint: "Food cannot help here. See below how to get it.",
    noSpawnOther: "Food cannot help here. See how to get it on the Spawns page.",
    nothingHelps: "No food needed here",
    nothingHelpsHint: "The chance is already close to its limit. Food would add less than 3%.",
    notes: (r, mealCap) => [
      "%: the chance that one spawn is the Pokémon you picked",
      ...(mealCap ? [`Meals: do not change rarity, so they reach at most ${mealCap} here`, `Range and time: ${r.distance} blocks, ${r.minutes} minutes, up to ${r.maxMeals} meals at once`] : []),
      `For rare Pokémon: put golden carrots or golden apples in a ${mealCap ? "Poké Snack" : "Poké Bait"}`,
      "Best value: most % gained per ingredient, without enchanted golden apples",
      "Where you stand: with both land and water around, the chance is lower",
    ],
  },
  builds: {
    open: "Build a set",
    openForTrainer: "Build against this team",
    title: "Builds",
    subtitle: "Build a team of 6 with suggested moves, items and EVs, using only moves you can learn and items you can get in Cobbleverse",
    pickHint: "Pick your first Pokémon to see suggested sets and start a team",
    pickForTeam: "Add a Pokémon to the team",
    pickForSlot: (slot) => `Pokémon in slot ${slot}`,
    team: "My team",
    overview: "Team overview",
    addToTeam: "Add to team",
    emptySlot: "Add",
    removeFromTeam: "Remove from team",
    clearTeam: "Clear team",
    teamCleared: "Team cleared",
    undo: "Undo",
    transformNote: (label, needs, delta) => `Based on the ${label} form: transform in battle with ${needs}, base stats ${delta}`,
    powersTitle: "Signature powers",
    powersHint: "Not counted in the matchups",
    gmaxTurns: "HP ×1.5 to ×2 for 3 turns, near a Power Spot",
    zReady: (move) => `${move} is already in this set`,
    zNeeds: (move) => `Needs ${move} in place of one of this set's moves`,
    copyLink: "Copy team link",
    copied: "Copied",
    sharedTeam: "This team came from a link. Your own team is still saved.",
    backToMine: "Back to my team",
    keepShared: "Replace my team with it",
    teamFull: (name) => `The team is full. Who should ${name} replace?`,
    swapHint: "Press the one to take out of the team",
    swapBest: "Best swap",
    takeOut: "Take out",
    swapWins: (wins, total) => `team favoured against ${wins} of ${total} foes`,
    swapWeak: (types) => (types ? `team weak to ${types} ${types === 1 ? "type" : "types"}` : "no shared weakness"),
    swapAny: (result) => `Whoever leaves: ${result}`,
    lookFirst: "See its set first",
    notInTeam: (name) => `${name} is not in the team yet, because the team is full`,
    chooseSwap: "Choose who to take out",
    cancel: "Don't add",
    teamTypesTitle: "Team weak spots",
    teamTypesNeedTwo: "Add at least 2 Pokémon to see shared weaknesses",
    weaknessesTitle: "Shared weaknesses",
    weaknessesHint: "2 or more are weak to it, and fewer resist it",
    weakCount: (weak, resist) => `${weak} weak · ${resist} resist`,
    noWeaknesses: "No shared weaknesses",
    uncoveredTitle: "Types nobody hits super effectively",
    uncoveredHint: "Based on the moves in everyone's chosen set",
    allCovered: "The team hits every type super effectively",
    teamMatchups: (name) => `Who to send against ${name}`,
    unhandled: (names) => `Nobody on the team can handle: ${names}`,
    send: "Send",
    othersToo: (names) => `Also favoured: ${names}`,
    suggestTitle: "Who to add",
    suggestHint: "Finds Pokémon that cover this team's gaps, out of all you can have at this level",
    suggestHintFoe: (name) => `Finds Pokémon that help against ${name}, out of all you can have at this level`,
    suggestStart: "Find Pokémon to add",
    suggestLoading: "Comparing every Pokémon",
    suggestNone: "Nothing fits. Try a wider rarity.",
    suggestSpare: "The team is already favoured against every foe. These make good backups.",
    rarityLimits: {
      Common: "Common only",
      Uncommon: "Up to Uncommon",
      Rare: "Up to Rare",
      "Ultra-Rare": "All except legendaries",
      special: "All, with legendaries",
    },
    foundAs: (name, rarity) => `Find it as ${name} (${rarity})`,
    fillsGap: "Fills a gap in your team",
    beatsWith: (foe, move) => `Favoured against ${foe}${move ? `, use ${move}` : ""}`,
    moreGaps: (count) => `And ${count} more`,
    reasonWins: (wins, total) => `Favoured against ${wins} of ${total} foes`,
    resistsTitle: "Resists what your team is weak to",
    coversTitle: "Hits types your team cannot hit hard",
    reasonStats: "High stats, and adds few weaknesses to the team",
    level: "Level",
    form: "Form",
    opponent: "Who will you battle? (optional)",
    noOpponent: "Not chosen yet, showing general sets",
    pickOpponent: "Pick an opponent",
    changeOpponent: "Change",
    clearOpponent: "No opponent",
    levelMovesOnly: "Level-up moves only (no TMs or egg moves yet)",
    none: "No moves to suggest yet",
    noneHint: "Try a higher level, or turn off level-up moves only",
    setLabel: "Set",
    roles: { Standard: "Standard", "Tera Blast user": "Tera Blast User" },
    customRole: "Based on stats",
    winsShort: (wins, total) => `favoured ${wins}/${total}`,
    adapted: "Some moves of the full set cannot be learned yet, so the best available ones fill in",
    borrowed: (name) => `Adapted from the sets of ${name}, its final evolution`,
    tailored: (added, removed) => `Changed for this team: ${added} instead of ${removed}`,
    moves: "Moves",
    items: "Items",
    mainItem: "Best",
    otherItems: "Alternatives",
    itemSources: { craft: "Craftable", shop: "Sold in shops", loot: "Loot", gacha: "Gacha" },
    megaNote: "Mega Evolves it during battle",
    zNote: "Allows one Z-Move per battle",
    ability: "Ability",
    nature: "Nature",
    natureNeutral: "no stat change",
    fixTitle: "Yours does not match this set?",
    fixNote: "Pick what is different to see how to change it",
    fixIv: "All 31",
    evs: "Nature & EVs",
    plans: {
      fastAttack: "Hit first and hard",
      bulkyAttack: "Take hits, then strike hard",
      physicalWall: "Wall physical moves",
      specialWall: "Wall special moves",
    },
    statsAt: (level) => `Actual stats at Lv.${level} (perfect IVs) and EVs to train`,
    tera: "Tera type",
    kinds: {
      setup: "Raises stats before attacking",
      heal: "Restores HP to last longer",
      hazard: "Hurts Pokémon that switch in",
      screen: "Cuts damage for the team",
      field: "Changes the field in your favour",
      status: "Inflicts a status condition",
      pivot: "Switches out safely",
      protect: "Blocks moves and buys time",
      support: "Disrupts the foe or helps the team",
    },
    stabMove: "Main attack, matches its type",
    covers: (types) => `Strong against ${types}`,
    neutralMove: "Extra attack",
    matchups: (name) => `Against ${name}'s team`,
    matchupsHint: "Change a foe's form and the result updates",
    verdicts: { good: "Favoured", even: "Even", avoid: "Avoid" },
    faster: "You are faster",
    slower: "Foe is faster",
    use: "Use",
    nothingWorks: "No move does damage",
    foeBest: "Foe's strongest move",
    firstTurns: (turns) => `Foe's Max Moves, first ${turns} turns`,
    once: "Foe's Z-Move (once)",
    afterwards: "Afterwards",
    allSpecial: "All in special forms",
    allNormal: "All in normal form",
    foeNothing: "The foe cannot damage you",
    ofHp: (min, max) => `${min}–${max}% of HP`,
    limits:
      "One-on-one only: weather, stat boosts, healing and switching are not counted",
  },

  feedbackLabel: "Report Issue / Feedback",
  feedbackShort: "Feedback",
  aboutLabel: "Data sources",
  notesTitle: "Good to know",

  shiny: {
    title: "Shiny Hunting",
    subtitle: "Choose the Pokémon you want and see which way gives the best shiny chance",
    open: "Shiny hunting",
    pick: "Pokémon to get as a shiny",
    clear: "Clear",
    examples: "Choose the Pokémon you want",
    examplesHint: "Search above, or try one of these",
    normal: (rate) => `Normal shiny chance: 1 in ${rate}`,
    againTitle: "Summoning again for a shiny",
    againHint: "Legendaries called at an altar roll for shiny on every summon. Choose one to see how",
    again: {
      same: { label: "Same altar works again", text: "The altar stays, and its item can be had again and again" },
      item: { label: "Same altar, limited item", text: "The altar stays, but another item is hard to get" },
      new: { label: "Needs a new structure", text: "The altar is gone after one summon" },
    },
    methods: {
      sure: { name: "Shiny for certain", per: "" },
      altar: { name: "Summon at the altar", per: "per summon" },
      meal: { name: "Eat the shiny meal", per: "per Pokémon that spawns near you" },
      snack: { name: "Place a Poké Snack", per: "per Pokémon it attracts" },
      bait: { name: "Fish with Poké Bait", per: "per Pokémon you reel in" },
      fossil: { name: "Revive a fossil", per: "per revival" },
      porygon: { name: "Use a disc on the Monitor", per: "per Pokémon that comes out" },
      breed: { name: "Hatch eggs", per: "per egg" },
    },
    best: "Best chance",
    ways: "Choose a way",
    waysHint: "Best chance first. Press one to see how to do it",
    oneIn: (n) => `1 in ${n}`,
    certain: "100%",
    times: (n) => `×${n} the normal chance`,
    triesTitle: "About how many tries",
    tries: (n) => `${n} tries`,
    triesFor: (share) => `for a ${share} chance`,
    shownAbove: "The number shown above",
    evolve: (name) => `Get a shiny ${name}, then evolve it`,
    how: "How to do it",
    compare: "Chances compared",
    steps: {
      gift: "One of the ways to get it always gives a shiny: see \"Good to know\" in its steps",
      meal: (item, nugget, slots) => `Cook ${item} in a Campfire Pot with ${slots} ${nugget} in the seasoning slots, then eat it`,
      mealTime: (minutes, distance) => `Lasts ${minutes} minutes and counts for natural spawns within ${distance} blocks, not for Poké Snacks or fishing`,
      mealMix: "It can be eaten together with a meal that makes this Pokémon spawn more: see the button below",
      snack: (item, slots) => `Cook ${item} in a Campfire Pot with ${slots} seasonings from the table, then place it where this Pokémon spawns`,
      snackSpawns: (n) => `One snack attracts ${n} Pokémon. Each rolls for shiny on its own, but not all will be the one you want`,
      bait: (item, slots) => `Cook ${item} in a Campfire Pot with ${slots} seasonings from the table, then fish with it where this Pokémon spawns`,
      starf: "Starf Berries can mutate from a Pomeg Berry planted next to a Grepa or Hondew Berry",
      altar: "Every summon rolls for shiny again",
      fossil: (items) => `Put ${items} in a Resurrection Machine`,
      machine: "Fill it with organic material and wait until it is done",
      porygon: (upgrade) => `Use an ${upgrade} on the Monitor for a Porygon, or a Porygon2 (20%)`,
      porygonZ: (disc) => `Use a ${disc} on the Monitor for a 50% chance of a Porygon-Z`,
      breed: "Put it in a Pasture Block with a Ditto or a partner of the same egg group",
      breedForeign: "Use parents from two different players, for example one traded from a friend",
      breedTime: (min, max) => `One egg every ${min}-${max} minutes`,
    },
    rows: {
      plain: "No seasoning",
      foreign: "Parents from two players",
      sameTrainer: "Parents from one player",
      oneShiny: "One shiny parent",
      twoShiny: "Two shiny parents",
    },
    findFood: "Where it spawns and food that helps",
    none: (name) => `Nothing raises the shiny chance of ${name}`,
    noneHint: (rate) => `It has the normal chance of 1 in ${rate}`,
    notes: (rate) => [
      `Normal chance: 1 in ${rate}, already part of every number`,
      "Best chance: compares single tries. Some ways are less likely but faster to repeat",
      "No luck yet: it can happen, since every try is a new roll",
      "Evolving: a shiny stays shiny",
    ],
  },
  breeding: {
    clearGoals: "Clear choices",
    setsTitle: "Use a recommended set",
    ownGoals: "Or choose yourself",
    owners: "The parents come from",
    oneOwner: "One player",
    twoOwners: "Two players (chance ×2)",
    eggs: (n) => `${n} ${n === "1" ? "egg" : "eggs"}`,
    everyEggShort: "Every egg has it",
    waiting: (time) => `About ${time} of waiting with one Pasture Block`,
    needsIvs: (n) => `31 in ${n} ${n === 1 ? "stat" : "stats"}`,
    holds: (item) => `Holds ${item}`,
    findPair: "Find the pair",
    pairAny: (names) => `Use any of ${names} with a Ditto. Gender does not matter`,
    pairOne: (name) => `Use ${name} with a Ditto. Gender does not matter`,
    title: "Breeding",
    subtitle: "Choose the Pokémon and what you want on it, then see which pair to use, what they hold and how many eggs it takes",
    open: "Plan the breeding",
    openSet: "Breed for this set",
    pick: "Pokémon you want",
    clear: "Clear",
    examples: "Choose a Pokémon to start",
    examplesHint: "Type a name above, or try one of these",
    hatchesAs: (name) => `Hatches as ${name}, then evolves`,
    chance: "Chance per egg",
    average: "Eggs needed on average",
    most: "For a 90% chance",
    time: (hours) => (hours < 1.5 ? `${Math.round(hours * 60)} minutes` : `${Math.round(hours).toLocaleString("en")} hours`),
    parts: { ivs: "IVs", hidden: "Hidden ability", shiny: "Shiny", species: "This Pokémon" },
    everyEgg: "Every egg is this Pokémon",
    everyEggGoal: "Every egg has what you chose",
    everyEggHint: "Choose goals if you want more",
    tooMany: "Going for all of this at once takes a lot of eggs. Get the IVs and ability first, then use those Pokémon as parents for the shiny",
    none: (name) => `${name} cannot be bred`,
    noneHint: "It never comes out of an egg, so it has to be found another way",
    noneDitto: "Ditto never comes out of an egg, but it is a partner for everything that can breed",
    goals: "What do you want?",
    iv: "31 IVs",
    ivNote: "Perfect inborn stats",
    nature: "Nature",
    natureNote: "Raises one stat and lowers another",
    noHidden: "Not available for this Pokémon",
    shinyNote: "Special color",
    movesNote: (max) => `Up to ${max} moves`,
    noMoves: "This Pokémon has no egg moves",
    planTitle: "How to do it",
    pairTitle: "The pair",
    dittoOnly: "Only a Ditto works here",
    dittoHint: (raid) => `Ditto works with everything that can breed${raid ? `. One from a ${raid[0]}★ raid has at least ${raid[1]} perfect IVs, which makes it a good parent` : ""}`,
    dittoSpawn: "Where Ditto spawns",
    dittoRaid: (stars) => `Ditto in ${stars}★ raids`,
    prepareTitle: "Prepare the parents",
    needIvs: "The number of eggs is for two parents that have all the 31s. Until they do, keep replacing them with better children",
    needHidden: (ability, chance, normal) => `The mother must have its hidden ability (${ability} on this Pokémon): ${chance} of the eggs get it, against ${normal} without. Next to a Ditto, it is the other parent that counts`,
    needShiny: "Eggs are already shiny more often than wild Pokémon. The chance doubles if the parents come from two players, for example one traded from a friend",
    needForeign: "Use one parent that came from another player, for example in a trade",
    shinyPage: "Other ways on the Shiny page",
    held: {
      ivs: "Either parent can hold it. The egg gets 5 IVs from the parents instead of 3",
      power: (stat) => `Give it to the parent with 31 ${stat}. The egg always gets that one`,
      nature: (nature) => `Give it to the ${nature} parent. Every egg gets that nature`,
      lightBall: "Either parent can hold it. The Pichu hatches with Volt Tackle",
      mirror: "Held by the Pokémon that learns the move. It is not used up",
    },
    eggTitle: "Wait for eggs",
    eggStart: "Put both in this block and turn on breeding with the button in its window",
    eggTime: (min, max, eggs) => `One egg every ${min}-${max} minutes. The block holds ${eggs}: right-click it to take them`,
    eggOther: (name) => `Half of the eggs are ${name}`,
    hatchTitle: (minutes) => `Hatch them: ${minutes} minutes`,
    hatchTime: "Keep the eggs in your inventory. Several hatch at the same time",
    hatchFast: "Half the time with Flame Body, Magma Armor or Steam Engine in your party",
    hatchEvolve: (baby, name) => `Evolve ${baby} into ${name}`,
    moveTitle: "Add the egg moves with a Mirror Herb",
    moveHow: (name, seconds) => `Let the hatched ${name} hold a Mirror Herb and put it in the same Pasture Block as a Pokémon that knows the move. After about ${seconds} seconds the move is among those it can switch to. The other Pokémon can be of any kind`,
    moveFrom: (move) => `Get ${move} from`,
    moveFromNone: "Nothing learns it by itself: you need a Pokémon that already has it",
    moveBuy: (emeralds, gems, gem) => `Or buy it from a Pokémon Breeder villager: ${emeralds} Emeralds + ${gems} ${gem}${gems > 1 ? "s" : ""}`,
    moveOr: "A father that knows the move also passes it on. Those come first in the list of partners below",
    whereToGet: "Where to get it",
    buy: (price, shop) => `Buy for ${price.toLocaleString("en-US")} CobbleDollars: ${shop}`,
    craft: "Craft it from",
    cook: "Cook it in a campfire pot from",
    craftMakes: (n) => `Craft ${n} from`,
    dropsFrom: (names) => `Dropped by ${names}`,
    alsoIn: (places) => `Found in ${places}`,
    places: {
      mine: "ores",
      chest: "some loot chests",
      trainer: "trainer rewards",
      dig: "archaeology sites",
      fishing: "fishing",
      expedition: "Expedition Board rewards (add-on)",
      raid: "Raid Den rewards",
      gacha: "gacha machines (add-on)",
    },
    partnersTitle: "Other partners",
    partnersHint: (groups) => `Use a female of this line with a male of the same egg group (${groups}). Easiest to find first. Choose one to see where it spawns.`,
    partnersSame: (name) => `A male and a female from the line of ${name} work too.`,
    seeSpawn: "Where it spawns",
    rules: [
      "Pair: a male and a female of one egg group, or anything with a Ditto (not two Ditto)",
      "Egg: the first stage of the mother's line. With a Ditto, the other parent counts",
      "IVs: 3 from the parents, or 5 with a Destiny Knot. The rest are random",
      "Nature: random, or from the parent holding an Everstone",
      "Ability: the mother's 80% of the time, or 60% if hidden",
      "Egg moves: from both parents. If there are more than 4, a random 4 stay",
      "Ball: the mother's, or either one's if both are the same Pokémon. Master and Cherish Balls become Poké Balls",
      "Several pairs in a block: each egg is from a random pair, so keep it to one",
      "Number of eggs: an average",
    ],
  },
  catching: {
    title: "Catching",
    subtitle: "Pick a Pokémon to see which ball to use, your chance, and how many to bring",
    open: "How to catch",
    pick: "Pokémon to catch",
    clear: "Start over",
    examples: "Choose a Pokémon to catch",
    examplesHint: "Type a name above, or try one of these",
    situation: "Situation",
    rate: (rate) => `Catch rate ${rate} of 255`,
    hpLabel: "HP left",
    hp: { full: "Full", half: "Half", low: "1/5", one: "1 HP" },
    statusLabel: "Status",
    status: { none: "None", weak: "Paralysis, burn, poison", sleep: "Asleep" },
    whereLabel: "When you throw",
    inBattle: "In battle",
    outBattle: "Outside battle",
    more: "Level and other conditions",
    level: "Its level",
    ownLevel: "Your highest level",
    conditions: {
      late: "Turn 10 or later",
      dim: "Dim (light 1–7)",
      dark: "Pitch dark (light 0)",
      water: "It is underwater",
      wilds: "Forest or plains",
      moon: "Full moon at night",
      fished: "Reeled in with a rod",
      caught: "Caught this kind before",
      mate: "Mine is the other gender",
      twin: "Other gender, same species",
    },
    meal: "Eat the catching meal first",
    moreHint: "Such as dark places, water or caught before",
    tipsHint: "Press one to see which balls it makes best",
    tipsHintOnce: "Compared with a ball you can keep throwing. Press one to see the new best balls",
    reset: "Back to normal",
    recommended: "Recommended balls",
    best: "Best chance",
    cheapest: "Costs least",
    bring: (count) => `Bring ${count.toLocaleString("en-US")}`,
    bringNote: "% per throw · bringing this many gives a 90% chance",
    onlyFirst: "First throw only",
    cost: (total) => `${total} CobbleDollars in all`,
    each: (price) => `${price} each`,
    noShop: "Not sold",
    needs: {
      out: "×1.5 outside battle",
      fast: "×4 on Pokémon with a base Speed of 100 or more",
      heavy: "×1.5 from 100 kg, ×2.5 from 200 kg, ×4 from 300 kg",
      net: "×3 on Water and Bug types",
      nest: "Better the further below level 30, up to ×4 at level 1",
      level: "×2 if your Pokémon in battle has a higher level, ×3 if over twice as high, ×4 if over four times",
      love: "×2.5 if your Pokémon in battle has the other gender, ×8 if it is the same species too",
      moon: "×4 on a full moon night, ×2.5 and ×1.5 on the nights around it",
      dusk: "×3 in light level 1–7, ×3.5 in light level 0",
      water: "×3.5 on Pokémon that are underwater",
      wilds: "×2.5 in forests and plains",
      fished: "×4 on Pokémon reeled in with a rod",
      caught: "×3.5 on a species you have caught before",
      timer: "Rises every turn, up to ×4 on turn 10",
      quick: "×5 on the first turn, and only for the first one thrown",
      sleep: "×4 on sleeping Pokémon",
      beast: "×5 on Ultra Beasts, ×0.1 on all others",
      always: "Never fails",
    },
    outleveled: "Your team is 50 or more levels below this Pokémon, which cuts the catch rate to a tenth. Use a stronger team, or throw outside battle",
    tipsTitle: "How to raise the chance",
    tips: {
      battle: "Start a battle before you throw",
      one: "Bring it down to 1 HP, for example with False Swipe",
      sleep: "Put it to sleep",
      late: "Hold out until turn 10",
      dim: "Fight in a dim place",
    },
    tipMeal: (name) => `Eat a ${name} first`,
    with: (ball) => `With a ${ball}`,
    allBalls: "All balls and what they need",
    flat: (times) => `Always ×${times}`,
    sameAs: (names) => `Same chance as a Poké Ball: ${names}`,
    sameStrong: (names) => `Same chance as a Great Ball or Ultra Ball, and no cheaper: ${names}`,
    rules: [
      "Ball multiplier: applies to the catch rate, not directly to the %",
      "Outside battle: the catch rate is halved",
      "Frozen: same bonus as asleep, but not for the Dream Ball",
      "Below Lv. 9: easier to catch",
      "Golden Candied Razz Berry: each Gold Nugget adds 0.5, up to ×3",
      "Critical captures: not included. They can happen after 30 species caught",
      "Raid Dens: catching works differently there and is not covered",
    ],
  },
  evolution: {
    title: "Evolution",
    subtitle: "See how a Pokémon evolves and where to get the items, or start from an item you have",
    open: "How to evolve",
    pick: "Pokémon",
    views: { pokemon: "Find a Pokémon", items: "I have an item" },
    viewHints: { pokemon: "See how it evolves", items: "See who can use it" },
    allItems: "All items",
    itemSearch: "Item or Pokémon name",
    groups: { stone: ["Evolution stones", "Use it on the Pokémon"], use: ["Other items to use", "Use it on the Pokémon"], hold: ["Items to hold", "Let the Pokémon hold it before it evolves"] },
    noItems: "No items match",
    seeHow: (name) => `See how ${name} evolves`,
    usedBy: (n) => `Used in ${n} ${n === 1 ? "evolution" : "evolutions"}`,
    lineOf: (name) => `Evolution line of ${name}`,
    or: " or ",
    orElse: "or",
    orTrade: "Or trade it with another player",
    level: (n) => `Lv. ${n} or higher`,
    useItem: (item) => `Use ${item}`,
    tradeWith: (name) => `Trade for ${name}`,
    hold: (item) => `Holding ${item}`,
    learned: (how) => (typeof how === "number" ? `learned at Lv. ${how}` : { tm: "from a TM", tutor: "from a tutor", egg: "egg move", other: "learned in a special way" }[how]),
    moreBiomes: (n) => ` and ${n} more`,
    allBiomes: (n) => `See all ${n} biomes`,
    wildTitle: "If caught in certain biomes",
    wildHint: (from, to, biomes) => `Some of the ${from} line caught in ${biomes} look normal, but become ${to} like this instead`,
    needs: {
      friendship: (n) => `Friendship ${n} or higher`,
      crits: (n) => `Land ${n} critical hits in one battle`,
      recoil: (n) => `Lose ${n} HP in total to recoil`,
      damage: (n) => `Lose ${n} HP in total without fainting`,
      walk: (n) => `Walk ${n} blocks together`,
      coins: (n) => `Give it ${n} Relic Coins`,
      netherite: (n) => `Coated with ${n} or more Netherite Scrap`,
      biomes: (names) => `In ${names}`,
      notBiomes: (names) => `Not in ${names}`,
      moveType: (type) => `Knows a ${type} move`,
      party: (name) => `${name} in the party`,
      partyType: (type) => `A ${type} Pokémon in the party`,
      nature: (names) => `Nature: ${names}`,
      nickname: (names) => `Nicknamed ${names}`,
      rain: "While it rains",
      overworld: "In the Overworld",
      village: "In a village",
      allVivillon: "After the advancement for collecting every Vivillon",
      fullMoon: "Full moon",
      random: "Random, set from the start",
      shed: "A Poké Ball and a free place in the party",
      sweet: "Holding any Sweet",
      time: { day: "By day", night: "At night", dusk: "At dusk" },
      gender: { male: "Male", female: "Female" },
      move: (move, learned) => `Knows ${move} (${learned})`,
      use: (move, times, learned) => `Use ${move} ${times} times (${learned})`,
      defeat: (count, name) => `Defeat ${count} ${name}`,
    },
    tips: {
      friendship: "Friendship grows faster while it holds a Soothe Bell",
      random: "Which one it becomes is already decided and cannot be changed",
      shed: "Shedinja comes as an extra when Nincada evolves into Ninjask",
      coins: "A Relic Coin Pouch counts as 9 coins and a Relic Coin Sack as 81",
      stats: "Compares its actual stats, not the base stats",
      sweet: "The Sweet decides the decoration, the time of day the cream. See “I have an item” for the recipe of each",
    },
    looks: {
      vivillon_wings: (n) => `${n} wing patterns`,
      tree: (n) => `${n} kinds of tree on its back`,
      netherite_coating: (n) => `${n} stages of netherite coating (optional)`,
      decoration: (n) => `${n} decorations`,
      cream: (n) => `${n} creams`,
      punk_form: (n) => `${n} forms, by nature`,
    },
    stage: (n) => `Stage ${n}`,
    stageFull: "Full",
    rules: [
      "How: keep it in your party, then confirm in its menu once everything is met",
      "Time and biome: count right away, with no level up needed",
      "Link Cable: replaces a trade and is used up. A required held item is still needed",
      "Everstone: a Pokémon holding it does not evolve",
      "Biomes: packs that add biomes may offer more places",
    ],
  },
  raid: {
    title: "Raid Dens",
    subtitle: "How to fight the crystal you found, what it gives, and where the Pokémon you want appears",
    open: "View raid",
    stars: "Stars of the crystal",
    crystal: "Type of the crystal",
    startHint: "Choose the stars and type of the crystal you found to see how to fight it and what it gives, or search below for the Pokémon you want",
    forYou: "For you",
    forYouText: (cap, stars) => `You can use up to Lv. ${cap}: try ${stars} ${stars === 1 ? "star" : "stars"}`,
    forYouNote: "Based on levels only. Bosses with many stars have a lot of HP, so bring friends",
    teamHint: (level) => `Hardest hitting first, with your sets at Lv. ${level}. The boss’s own moves are not counted`,
    teamNone: "No one in your team has an attack that hits this type hard. Look for Pokémon with attacks of the types above",
    teamHintBoss: (level) => `Those who hit hard and take its moves well come first, with your sets at Lv. ${level} and the boss moves known for certain`,
    teamPick: "Choose the type of the crystal above to see who to send from your team",
    danger: (move, multiplier) => `Watch out for ${move} ×${multiplier}`,
    takesWell: "Takes its moves well",
    takesNormally: "Takes normal damage",
    noProgress: "Not sure how many stars to try? Tell us which gyms you have beaten",
    setProgress: "Choose beaten gyms",
    fight: "How to fight",
    chooseType: "Choose the type of the crystal above to see which attacks to use",
    sevenHint: "Most 7★ bosses are Mega, Gigantamax or legendary and keep their own types. Open a boss below to see its weaknesses",
    teraHint: "Go by the type of the crystal, not the Pokémon’s usual types: about 9 in 10 bosses are Tera",
    oneOnly: "Each player uses 1 Pokémon. Select it in your party before the fight",
    holdBall: "After winning, hold a Poké Ball and choose Catch. It never fails and uses 1 ball",
    useTypes: "Use attacks of these types",
    avoidTypes: "Attacks that do little damage",
    noStrongTypes: "No type hits it extra hard",
    abilityStops: (ability, types) => `It has ${ability}, so these types do nothing: ${types}`,
    abilityOnly: (ability) => `It has ${ability}: only attacks of the types above work`,
    gives: (stars) => `${stars}★ raid`,
    level: "Boss level",
    maxPlayers: "Most players",
    playerCount: (n) => String(n),
    minDamage: "Least damage",
    found: (percent) => `${percent}% of crystals after a reset`,
    crystalOf: (type) => `${type} crystal`,
    changeType: "Change type",
    seeBosses: (count) => `See the ${count} possible bosses`,
    catchLine: (level, ivs) => `Pokémon Lv. ${level}${ivs === 6 ? " with all IVs perfect" : ivs ? ` with ${ivs} perfect ${ivs === 1 ? "IV" : "IVs"}` : ""}`,
    lootChance: (percent) => `${percent}% chance`,
    allLoot: "Everything the pouch can hold",
    lootHint: "% is the chance to get it at least once per pouch",
    teraShards: "Tera Shards of the crystal’s type",
    maxMushrooms: "Max Mushrooms",
    fromTera: "Every Tera raid",
    fromDynamax: "Dynamax raids",
    lootGroups: {
      apricorns: "Apricorns",
      balls: "Poké Balls of many kinds",
      tumblestones: "Tumblestones",
      medicine: "Medicine",
      battleItems: "Battle items (X Attack and so on)",
      mintLeaves: "Mint leaves",
      mintSeeds: "Mint seeds",
      feathers: "Feathers (EVs)",
      vitamins: "Vitamins (EVs)",
      berries: "Berries",
      materials: "Minecraft materials",
      candiesUp: "Candies that raise IVs",
      candiesDown: "Candies that lower IVs",
      gem: "Gem of the crystal’s type",
    },
    bosses: "Possible bosses",
    bossesHint: "For the stars and type chosen above",
    search: "Search raid bosses only",
    count: (shown, total) => `${shown} of ${total} Pokémon`,
    noResults: "No boss matches your choice",
    noResultsHint: "Some Pokémon, such as Mewtwo, are not in Raid Dens. See the legendary page, or reset the filters",
    kinds: { mega: "Mega", gmax: "Gigantamax" },
    cardChance: (percent) => `${percent}% of these bosses`,
    versions: "Version of the boss",
    otherWay: "Other ways to get it",
    meet: "Chance to find it",
    chance: (stars, percent) => `${percent}% of ${stars}★ crystals`,
    oneIn: (n) => `Counting all star levels, about 1 in ${n} crystal resets`,
    pickCrystal: "What type is the crystal you found?",
    chooseTera: (percent) => `This boss is Tera ${percent}% of the time. Choose the type to see its real weaknesses; below is without Tera`,
    buildIt: "Build a set for it",
    huntIt: "Add to hunt plan",
    moves: "The boss’s moves",
    extraMoves: (n) => `And ${n} more that the game picks from the attacks it can learn`,
    safeTypes: "Types that take its moves well",
    safeTypesKnown: "Types that take its moves well (from the moves known for certain)",
    reward: "What you get",
    rewardLine: (name, level, ivs) => `${name} Lv. ${level}${ivs === 6 ? " with all IVs perfect" : ivs ? ` with at least ${ivs} perfect ${ivs === 1 ? "IV" : "IVs"}` : ""}`,
    getsNormal: "You get its normal form, not the one in the raid",
    getsGmax: "You get its normal form, able to Gigantamax",
    getsTera: "From a Tera boss, yours has the same Tera type",
    ownLoot: "Only from this boss",
    source: "This boss’s ability is not certain, so it is not counted",
    rules: (d) => [
      `Reset: boss and stars change every ${d.resetHours} hours of play`,
      "Finding 6★ and 7★: new crystals almost never have them. Note the place and return after a reset",
      `Wins: ${d.clears} in total per reset, once per player. You can retry after a loss`,
      `More players: +${d.extraHp}% boss HP each. Too little damage means no reward`,
      `Hidden ability: ${d.hidden}% chance`,
      "Shiny: if the boss is shiny, everyone rewarded gets a shiny",
      "Level cap: gym leaders refuse to battle while a Pokémon above it is in your party",
      `Raid Shard: each win adds ${d.tiers[0].energy} (1★) to ${d.tiers[6].energy} (7★) energy. At ${d.energy}, make your own crystal`,
      "Not usable in raids: Perish Song, Destiny Bond, Super Fang, Wonder Guard and some others",
      "Stellar Tera: very rare, and keeps the weaknesses of its usual types",
    ],
  },
  journey: {
    title: "Your Journey",
    subtitle: "See who to battle next, how high your levels can go and where to find them",
    region: "Region",
    regions: { kanto: "Kanto", johto: "Johto", hoenn: "Hoenn", sinnoh: "Sinnoh" },
    addon: "This mode comes from the Doctors AIO Series add-on, not from COBBLEVERSE. Switch modes at the signs in a gym, then talk to the Trainer Association to change your series to match. Changing midway starts your wins over",
    list: "Battle order",
    progress: (done, total) => `${done}/${total} beaten`,
    clear: "Clear all regions",
    restore: "Bring it back",
    saved: "Tick the circle when you win. It is remembered on this device",
    states: { next: "Up next", done: "Beaten", later: "Not yet" },
    stop: (n) => `No. ${n}`,
    roles: { gym: "Gym Leader", "elite-four": "Elite Four", champion: "Champion" },
    cap: "Level cap",
    teamLevel: (level) => `Their team, up to Lv. ${level}`,
    beat: "Beaten, show the next",
    beatUpTo: "Beaten up to here",
    beatName: (name) => `${name} is beaten`,
    undo: "Not beaten yet",
    team: "See the team",
    findGym: "Find the gym",
    findLeague: "Find the league",
    gymOf: (name) => `${name}'s Gym`,
    sameLeague: "In the same league as the one before",
    inDimension: (dim) => `Make the map in ${dim}`,
    mapGuide: "Map Guides in some villages sell gym maps too.",
    before: "Get your team ready",
    capRule: (cap) => `They will not battle you with a Pokémon above Lv. ${cap} in your party`,
    orderRule: "Everyone before them in this region has to be beaten first",
    rewards: "Rewards for winning",
    badgeBox: (name) => `${name} (a box for your badges)`,
    rewardsMode: "Rewards of the Default mode. This mode may differ a little",
    oneOf: (items) => `One of: ${items.join(", ")}`,
    tm: (moves) => (moves.length > 1 ? `TM, one of: ${moves.join(", ")}` : `TM ${moves[0]}`),
    anyTm: "A random TM",
    legendaries: (region) => `Legendaries of ${region}`,
    finished: (region) => `${region} is complete`,
    finishedNext: (region) => `${region} comes next. Follow the steps below to open it`,
    finishedAll: "You have beaten every region in the modpack so far",
    goTo: (region) => `Go to ${region}`,
    unlock: (region) => `How to open ${region}`,
    unlockSteps: (champion, from, to, cap) => [
      `Beat champion ${champion} (${from})`,
      "Close and reopen the world or server once. New gyms appear in areas nobody has visited yet",
      `Talk to the Trainer Association in the ${from} League and trade your Trainer Card for the ${to} one`,
      `Your level cap drops to Lv. ${cap}, so have a low-level team ready. Other players are not affected`,
    ],
    notes: (above) => [
      `Level cap: the highest level in the next team +${above}, up to 100`,
      "Petra (Hoenn): the cap is 26, even though the book in the game says 25",
    ],
  },
  about: {
    title: "Where the data comes from",
    subtitle: "From COBBLEVERSE and the add-ons installed on top of it",
    basedOn: (modpack, minecraft) => `Based on COBBLEVERSE ${modpack} · Minecraft ${minecraft}`,
    addedTitle: "Added on top of the modpack",
    addedText: "Not part of COBBLEVERSE. You only have these if they are installed too",
    usedIn: "Used in",
    notUsed: "Not included on this site",
    file: "File",
    packTitle: "Part of COBBLEVERSE",
    packText: "Included when you install the modpack",
    picturesTitle: "Item pictures",
    picturesText: "They belong to the makers of each mod and are used unchanged. Other items, Minecraft’s own included, have a symbol instead",
    otherTitle: "From outside the game",
    otherText: "Websites used for the rest",
    feedbackTitle: "Something wrong or missing?",
    feedbackText: "Tell us the Pokémon or page, and the modpack version you play, so it can be fixed faster",
    fanMade: "Made by a player. Not an official site of COBBLEVERSE, Cobblemon or Pokémon",
  },
};

export const translations: Record<Language, Translations> = { th, en };
