import type { ItemForm } from '../utils/formWays';
export type Language = 'th' | 'en';

/** Menus of the header. */
export type NavGroup = 'explore' | 'catch' | 'raise' | 'battle' | 'items';

/** One place where an Alpha leads a herd. `biomes`: "*" nearly everywhere in the Overworld, "*forest" a group, "*forest-grove,dark_forest" a group without some, or one biome; empty when `in` says enough. */
export interface AlphaSpot {
  biomes: string[];
  position?: 'surface' | 'submerged' | 'seafloor';
  lava?: 1;
  cave?: 1;
  /** Highest Y. */
  below?: number;
  time?: 'day' | 'night' | 'dusk' | 'dawn';
  rain?: 0 | 1;
  thunder?: 1;
  moon?: number[];
  slime?: 1;
  /** Structures and blocks nearby, one of which is enough; indexes in `refs`. */
  in?: number[];
  near?: number[];
}
export interface AlphaRow {
  dex: number;
  label?: string;
  sprite?: string;
  types: PokemonType[];
  held?: string[];
  /** Other Pokémon of the herd. */
  mates: number[];
  areas: PlaceArea[];
  spots: AlphaSpot[];
}
export type AlphaReward = [item: string, chance: number, min: number, max: number];
/** public/data/alphas.json */
export interface AlphasData {
  /** Percent of the spawns that are a herd with an Alpha. */
  share: number;
  /** Other ways: 1 in so many; the bait with its chance. */
  ways: { fossil: number; monitor: number; honey: number; bait: [item: string, chance: number] };
  rows: AlphaRow[];
  refs: Pick<SpawnPool['refs'][number], 'id' | 'kind' | 'name' | 'th'>[];
  items: Record<string, { name: string; th?: string }>;
  /** For each level tier, the tables that each give one thing. */
  tiers: AlphaReward[][][];
  gems: Record<PokemonType, [low: AlphaReward[], high: AlphaReward[]]>;
  groups: { id: string; name: string; th: string }[];
  biomes: Record<string, { name: string; th?: string; hoenn?: 1 }>;
}

export type PageTab = 'spawns' | 'dex' | 'hunt' | 'forms' | 'powers' | 'basics' | 'legendary' | 'builds' | 'plans' | 'counters' | 'drops' | 'food' | 'items' | 'biomes' | 'places' | 'berries' | 'money' | 'cards' | 'tools' | 'shiny' | 'breeding' | 'evolution' | 'upgrade' | 'catching' | 'fishing' | 'ride' | 'fossils' | 'alphas' | 'moves' | 'abilities' | 'held' | 'start' | 'journey' | 'raid' | 'trainers' | 'training' | 'type-chart' | 'help' | 'about';

export type FaqGroup = 'find' | 'read' | 'site';
export type FaqId = 'new' | 'missing' | 'where' | 'names' | 'many' | 'item' | 'powers' | 'bag' | 'weak' | 'next' | 'percent' | 'keys' | 'pokenav' | 'tera' | 'forms' | 'legend' | 'alpha' | 'groups' | 'saved' | 'install' | 'share' | 'server' | 'wrong';

export type PokemonType =
  | 'normal'
  | 'fire'
  | 'water'
  | 'electric'
  | 'grass'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export type PokemonCategory =
  | 'starter'
  | 'pseudo-legendary'
  | 'fossil'
  | 'legendary'
  | 'mythical'
  | 'ultra-beast'
  | 'paradox'
  | 'baby';

export type TrainerMode =
  | 'default'
  | 'tough-gyms'
  | 'hell-mode'
  | 'tough-triples'
  | 'hell-mode-triples';

export type Region = 'kanto' | 'johto' | 'hoenn' | 'sinnoh';

export type TrainerRole = 'gym' | 'elite-four' | 'champion';

export interface BaseStats {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export interface SpawnEntry {
  id: string;
  dexId: number | null;
  gen: number;
  name: string;
  /** Only for searching: pages show the name above. */
  th: string;
  types: PokemonType[];
  baseStats?: BaseStats | null;
  rarity: string;
  biomes: string[];
  spawnRaw: string;
  condition: string;
  conditions: string[];
  forms: string;
  sprite: string;
  artwork: string;
}

export type BattleFormKind = 'mega' | 'dynamax' | 'gmax' | 'tera' | 'zmove';

/** A move the held Z-Crystal can turn into a Z-Move. */
export interface ZMoveOption {
  /** Index into the Pokémon's moves. */
  slot: number;
  name: string;
  type: PokemonType;
  /** Damaging moves only. */
  power?: number;
  zPower?: number;
  /** Hits per use of the original move: fixed, or [min, max]. */
  hits?: number | number[];
  /** Status moves only: extra effect gained on top of the original move. */
  boost?: Record<string, number>;
  effect?: string;
}

/** A battle transformation available to a trainer Pokémon. Omitted fields stay as in the normal form. */
/** What an attack becomes while Dynamaxed. */
export interface MaxMoveOption {
  /** Index into the Pokémon's moves. */
  slot: number;
  name: string;
  type: PokemonType;
  power: number;
  ignoreAbility?: boolean;
}

export interface BattleForm {
  kind: BattleFormKind;
  label: string;
  types?: PokemonType[];
  baseStats?: BaseStats;
  ability?: string;
  role?: string;
  sprite?: string;
  /** Actual in-battle HP (level, IVs and EVs included), Dynamax / Gigantamax only. */
  hp?: { normal: number; boosted: number; multiplier: number };
  /** Dynamax / Gigantamax only. */
  maxMoves?: MaxMoveOption[];
  /** Moves usable as a Z-Move, 'zmove' only. */
  zMoves?: ZMoveOption[];
}

/** A form only certain species have. Omitted fields stay as in the normal form. */
export interface SpecialForm {
  kind: 'mega' | 'primal' | 'gmax';
  label: string;
  types?: PokemonType[];
  baseStats?: BaseStats;
  ability?: string;
  role?: string;
  sprite?: string;
  /** What triggers it: a held item or a known move. Gigantamax has neither, nor do forms the modpack defines without a way to get them. */
  item?: string;
  move?: string;
  /** Set when it transforms from a form other than the normal one, e.g. Zygarde Complete. */
  base?: { label: string; baseStats: BaseStats };
  gmaxMove?: { name: string; type: PokemonType };
}

/** A form made of two Pokémon with an item. Its types and stats are with the other forms of the Pokémon. */
export interface Fusion {
  label: string;
  /** Base stat total. */
  total: number;
  item: { id: string; name: string };
  partner: { dexId: number; name: string };
}

export interface SignatureZMove {
  item: string;
  from: string;
  name: string;
  type: PokemonType;
  power?: number;
  zPower?: number;
  boost?: Record<string, number>;
  onlyForms?: string[];
}

export type MoveCategory = 'physical' | 'special' | 'status';
export type MoveSource = 'level' | 'tm' | 'tutor' | 'egg' | 'legacy' | 'special' | 'form_change';

/** Move ids by how they are learned; level-up moves are [level, id]. */
export type Learnset = { level: [number, string][] } & Partial<Record<Exclude<MoveSource, 'level'>, string[]>>;

export interface PokemonDetailForm {
  /** Missing on the normal form. */
  label?: string;
  types: PokemonType[];
  baseStats: BaseStats | null;
  abilities: string[];
  hidden: string[];
  sprite?: string;
  /** Index into PokemonDetails.learnsets. */
  learnset: number;
}

/** One form in public/data/candidates.json. Moves are indexes into CandidatesData.moves. */
export interface CandidateEntry {
  dex: number;
  form: Omit<PokemonDetailForm, 'learnset'>;
  learnset: { level: [number, number][] } & Partial<Record<Exclude<MoveSource, 'level'>, number[]>>;
  /** Lowest level it can be evolved at. */
  minLevel: number;
  /** Rarity of the easiest member of its line up to it, which is `source`. */
  rarity: string;
  source: number;
  /** First member of its line. */
  root: number;
}
export interface CandidatesData {
  moves: string[];
  list: CandidateEntry[];
}

/** public/data/pokemon/<dex>.json */
export interface PokemonDetails {
  ev: Partial<BaseStats>;
  catchRate: number;
  height: number;
  weight: number;
  eggGroups: string[];
  /** Share of males, or -1 when genderless. */
  maleRatio: number;
  forms: PokemonDetailForm[];
  learnsets: Learnset[];
}

export interface MoveInfo {
  name: string;
  desc: string;
  type: PokemonType;
  category: MoveCategory;
  pp: number;
  power?: number;
  /** Missing when the move cannot miss. */
  accuracy?: number;
  priority?: number;
}

/** public/data/battle-data.json */
export interface BattleData {
  moves: Record<string, MoveInfo>;
  abilities: Record<string, { name: string; desc: string }>;
}

/** Why a status move is in a set. */
export type StatusMoveKind = 'setup' | 'heal' | 'hazard' | 'screen' | 'field' | 'status' | 'pivot' | 'protect' | 'support';

/** What sets a move apart from an ordinary attack. */
export interface MoveTraits {
  kind?: StatusMoveKind;
  /** Hits per use: fixed, or [min, max]. */
  hits?: number | [number, number];
  crit?: boolean;
  /** Fixed damage, or 'level' for damage equal to the user's level. */
  fixed?: number | 'level';
  /** Power depends on the situation. */
  variable?: boolean;
  ohko?: boolean;
  recoil?: boolean;
  drain?: boolean;
  faints?: boolean;
  charge?: boolean;
  recharge?: boolean;
  delayed?: boolean;
  pivot?: boolean;
  defStat?: 'def' | 'spd';
  atkStat?: 'def';
  usesFoeAtk?: boolean;
  selfDrop?: boolean;
  secondary?: boolean;
  ignoreAbility?: boolean;
  situational?: boolean;
  flags?: string[];
}

/** A ready-made battle set from the game's own generator; lists are most used first. */
export interface BattleSet {
  role: string;
  moves: string[];
  /** Full movesets as indexes into `moves`. */
  combos: number[][];
  items: string[];
  abilities: string[];
  tera?: PokemonType[];
}

export type ItemSource = 'craft' | 'shop' | 'loot' | 'gacha';

/** public/data/builds.json. Sets are keyed by Showdown id, e.g. "ninetalesalola". */
export interface BuildsData {
  sets: Record<string, BattleSet[]>;
  /** Final evolutions of Pokémon that still evolve. */
  evolvesTo: Record<string, string[]>;
  items: Record<string, { name: string; desc?: string; sources: ItemSource[] }>;
  traits: Record<string, MoveTraits>;
}

/** [item id, chance of getting any, fewest, most, average amount] for one defeat, pasture roll or job round. */
export type DropRow = [string, number, number, number, number];

export interface DropTableEntry {
  /** Form this table is for; neither form nor place on the usual one. */
  form?: string;
  /** Replaces the usual table in the biomes there where the Pokémon spawns. */
  place?: 'nether' | 'end' | 'paleGarden';
  rows: DropRow[];
}

/** A job of the Cobbleworkers mod. Within one kind of need, any entry is enough. */
export interface PastureJob {
  id: string;
  needs: { types?: PokemonType[]; moves?: string[]; abilities?: string[]; species?: string[] };
  /** Seconds between rounds. */
  cooldown?: number;
  inWater?: boolean;
  loot?: DropRow[];
}

/** public/data/drops.json */
export interface DropsData {
  pasture: {
    /** Rolls of the drop table per Pokémon and hour. */
    perHour: number;
    /** Extra rate at full friendship; 1 doubles it. */
    friendshipBonus: number;
    maxItemsNearby: number;
    slots: number;
    workRadius: number;
    workHeight: number;
  };
  items: Record<string, { name: string; th?: string; evolution?: boolean; noPasture?: boolean }>;
  pokemon: Record<string, DropTableEntry[]>;
  jobs: PastureJob[];
}

export type SpawnBucket = 'common' | 'uncommon' | 'rare' | 'ultra-rare' | 'boss';
export type SpawnPosition = 'grounded' | 'surface' | 'submerged' | 'seafloor' | 'fishing';
type Bounds = [min: number | null, max: number | null];

/** Everything a spawn asks of a place. Lists name entries of `refs`; any one of them is enough. */
export interface SpawnCondition {
  /** Index in `biomeSets`. */
  biomes?: number;
  y?: Bounds;
  x?: Bounds;
  sky?: Bounds;
  light?: Bounds;
  see?: boolean;
  rain?: boolean;
  thunder?: boolean;
  time?: string;
  moon?: [number, number][];
  slime?: boolean;
  snack?: boolean;
  near?: number[];
  base?: number[];
  structure?: number[];
  fluid?: string;
  lure?: Bounds;
}

export interface SpawnFormInfo {
  dex: number;
  label?: string;
  types: PokemonType[];
  eggs: string[];
  evs: string[];
}

/** One Pokémon of a herd: form, weight, chance to be in the herd, chance to be the first one placed. */
export type HerdMember = [form: number, weight: number, contain: number, first: number];

export type SpawnDetail = [
  bucket: SpawnBucket,
  weight: number,
  position: SpawnPosition,
  biomeSet: number,
  condition: number,
  exceptions: number[],
  multipliers: [condition: number, multiplier: number][],
  /** A form, or the members of a herd. */
  who: number | HerdMember[],
  /** 1 for herds with an alpha. */
  alpha?: 1,
];

export interface FoodItem {
  name: string;
  th?: string;
  recipe?: [item: string, count: number][];
  /** How many one recipe makes, when more than one. */
  makes?: number;
  mixer?: boolean;
  /** Things to gather for one of these. */
  cost: number;
}

/** What an ingredient added while cooking aims at. */
export interface MealSeasoning {
  type?: string[];
  egg?: string[];
  ev?: string[];
  herd?: ('more' | 'less')[];
}
export interface BaitSeasoning {
  type?: [target: string, value: number][];
  egg?: [target: string, value: number][];
  ev?: [target: string, value: number][];
  rarity?: number;
}

/** Everything that spawns, and where. */
export interface SpawnPool {
  buckets: Record<'world' | 'snack' | 'fishing', Record<string, number>>;
  biomes: { id: string; dim: 'overworld' | 'nether' | 'end'; name: string; th?: string }[];
  biomeSets: number[][];
  refs: { id: string; kind: 'block' | 'structure'; name?: string; th?: string; missing?: boolean; /** Where a structure is found; index in `biomeSets`. */ biomes?: number; also: number[] }[];
  conditions: SpawnCondition[];
  forms: SpawnFormInfo[];
  details: SpawnDetail[];
}

export interface Biome {
  id: string;
  dim: 'overworld' | 'nether' | 'end';
  name: string;
  th?: string;
  area: PlaceArea;
  /** From Terralith, which comes with Hoenn. */
  hoenn?: 1;
  /** The biome with exactly the same spawns; index in `biomes`. */
  same?: number;
  /** Places of the Places page. */
  places?: string[];
}
/** public/data/biomes.json. Leaves out alphas. */
export interface BiomesData extends SpawnPool {
  biomes: Biome[];
  /** "All Forest biomes" and the like; `biomes` are indexes. */
  groups: { id: string; name: string; th: string; biomes: number[] }[];
  places: Record<string, { en: string; th?: string }>;
}

/** public/data/spawn-food.json */
export interface SpawnFoodData extends SpawnPool {
  rules: {
    type: { main: number; seasoning: number; cut: number };
    egg: { main: number; seasoning: number; cut: number };
    evSeasoning: number;
    herd: { main: number; seasoning: number; cut: number };
    maxMeals: number;
    /** Blocks around the player where a meal counts. */
    distance: number;
    minutes: number;
    /** Pokémon one Poké Snack attracts before it is eaten up. */
    snackSpawns: number;
  };
  items: Record<string, FoodItem>;
  meals: { type: Record<string, string>; egg: Record<string, string>; ev: Record<string, string>; herd: Record<'more' | 'less', string> };
  seasonings: [item: string, gives: MealSeasoning][];
  baits: [item: string, gives: BaitSeasoning][];
  snack: string;
  bait: string;
}

/** public/data/shiny.json. Rates are "1 in n". */
export interface ShinyData {
  rate: number;
  /** Multiplies the rate of natural spawns by `base`, plus `each` for every nugget. */
  meal: { item: string; nugget: string; base: number; each: number; slots: number; seconds: number; distance: number };
  /** One more roll of (sum of values + 1) in (rate + 1). */
  snack: { item: string; bait: string; seasonings: [item: string, value: number][]; slots: number; spawns: number };
  /** One more roll on a revived fossil. */
  fossil: number;
  /** The only roll on a Pokémon out of the Monitor. */
  monitor: number;
  /** Up-Grade and Dubious Disc. */
  disc: [string, string];
  /** What the rate of an egg is divided by. */
  egg: { always: number; foreign: number; shiny: number; minutes: [number, number] };
  wild: number[];
  fishing: number[];
  breeds: number[];
  fossils: Record<string, string[]>;
  items: Record<string, Omit<FoodItem, 'cost'>>;
}

export type BreedingItemPlace = 'mine' | 'chest' | 'trainer' | 'dig' | 'fishing' | 'expedition' | 'raid' | 'gacha';
/** An item with where to get it. */
export type GuidedItem = Omit<FoodItem, 'cost'> & { drops?: number[]; found?: BreedingItemPlace[]; /** Cheapest shop. */ shop?: { price: number; en: string; th?: string }; /** Made in a campfire pot. */ pot?: boolean };

/** public/data/breeding.json */
export interface BreedingData {
  /** Between two eggs. */
  minutes: [number, number];
  /** Eggs a Pasture Block holds. */
  eggs: number;
  mirrorSeconds: number;
  /** What the rate of an egg is divided by. */
  shiny: { rate: number; always: number; foreign: number; shiny: number };
  /** Stars and perfect IVs of its raid. */
  ditto: { dex: number; raid?: [stars: number, ivs: number] };
  /** Lines that give each other's egg half the time. */
  pairs: [number, number][];
  noEgg: number[];
  species: Record<string, [eggGroups: string[], eggCycles: number, maleRatio: number]>;
  /** Egg a parent gives, by "dex" or "dex/form"; left out when it is that Pokémon itself. */
  babies: Record<string, [dex: number, form?: string]>;
  items: Record<string, GuidedItem>;
  /** Egg moves the Pokémon Breeder villager sells. */
  breeder: Record<string, VillagerPrice>;
}

export type VillagerPrice = [emeralds: number, gems: number];
export type MoveGoal = 'first' | 'heal' | 'up' | 'down' | 'sleep' | 'par' | 'brn' | 'psn' | 'protect' | 'hazard' | 'swap' | 'field';
export interface MoveEntry {
  /** Thai name, where it differs. */
  th?: string;
  /** Pokémon that can learn it. */
  count: number;
  /** Stat its damage comes from. */
  stat?: keyof BaseStats;
  /** What it is good for, with the chance in percent. */
  goals?: Partial<Record<MoveGoal, number>>;
  /** Has a TM. */
  tm?: 1;
  /** Price at the Pokémon Breeder, and at the Move Tutor. */
  egg?: VillagerPrice;
  tutor?: VillagerPrice;
}
/** public/data/moves.json */
export interface MovesData {
  moves: Record<string, MoveEntry>;
  /** Forms that learn something else than their species, by "dex/form". */
  forms: Record<string, { types: PokemonType[]; baseStats: BaseStats | null; sprite?: string }>;
}
/** public/data/moves/<id>.json. `level` is -1 when it is not learned by level; `ways` are the bits of utils/moves.ts. */
export type MoveLearner = [dex: number, level: number, ways: number, form?: string];

export type AbilityGoal = 'field' | 'immune' | 'power' | 'raise' | 'lower' | 'speed' | 'first' | 'bulk' | 'heal' | 'cure' | 'inflict' | 'trap';
/** `slot`: 0 for a normal ability, 1 for a hidden one, 2 for a form such as Mega. */
export type AbilityOwner = [dex: number, slot: 0 | 1 | 2, form?: string];
/** Alone against one gym: what it is by then, how many of the team it beats, its best move and who stops it. */
export type StartFight = [dex: number, beaten: number, move: string, stop?: string];
export interface Starter {
  dex: number;
  /** What it becomes; level 0 is by friendship. */
  line: [dex: number, level: number, form?: string][];
  gyms: StartFight[];
}
export interface EarlyCatch {
  dex: number;
  level: [low: number, high: number];
  time?: 'day' | 'night';
  gyms: StartFight[];
}
/** public/data/start.json. `forms` has the looks of forms, by "dex/form". */
export interface StartData {
  /** Level cap before each of the first gyms. */
  caps: number[];
  gyms: { name: string; team: number; level: number }[];
  kit: [item: string, count: number][];
  forms: Record<string, { types: PokemonType[]; sprite: string }>;
  groups: { id: string; name: string; starters: Starter[] }[];
  early: EarlyCatch[];
}

export type HeldGoal = 'power' | 'speed' | 'bulk' | 'heal' | 'guard' | 'disrupt' | 'field' | 'raise';
/** One card of the Held items page: an item, or items that do the same for another type or stat. */
export interface HeldCard {
  id: string;
  items: string[];
  goals: HeldGoal[];
  en: string;
  th: string;
  /** Name of a group of items. */
  name?: string;
  nameTh?: string;
  /** What each item of a group is for, English and Thai. */
  notes?: [string, string][];
  /** The only Pokémon it works for. */
  only?: string;
  /** Has no effect at all. */
  none?: true;
  /** Set when it works once per battle: the battles after which it is gone. */
  gone?: ('wild' | 'npc' | 'pvp')[];
  /** Pokémon whose recommended sets hold it, for each item. */
  who: [dex: number, form?: string][][];
}
/** public/data/held.json. `forms` has the pictures of forms, by "dex/form". */
export interface HeldData {
  forms: Record<string, string>;
  cards: HeldCard[];
}

/** public/data/abilities.json. Pokémon with a form are named "dex/form". */
export interface AbilitiesData {
  abilities: Record<string, { /** Thai name, where it differs. */ th?: string; goals?: AbilityGoal[]; /** Those whose recommended sets use it, best first. */ used?: [dex: number, form?: string][]; who: AbilityOwner[] }>;
  forms: Record<string, { types: PokemonType[]; sprite?: string; item?: string; move?: string }>;
  /** Pokémon with more than one normal ability. */
  normals: Record<string, string[]>;
  /** How each Pokémon can come to have its hidden ability: the one to look for in the wild, the percent of eggs without a parent that has it, as a raid boss, by fishing. */
  hidden: Record<string, { wild?: number; breed?: number; raid?: 1; fish?: 1 }>;
  /** In percent. */
  chances: { sauce: number; bait: number; raid: number; log: number };
  slots: number;
  distance: number;
}

export type RideWay = 'air' | 'land' | 'water';
export type RideStat = 'speed' | 'accel' | 'skill' | 'jump';
/** What a stat starts at, and the most it can be raised to. */
export type RideRange = [start: number, most: number];
export interface Riding {
  seats: number;
  ways: Partial<Record<RideWay, [style: string, speed: RideRange, accel: RideRange, skill: RideRange, jump: RideRange]>>;
}
/** A form that differs from its species. It cannot be ridden without `ways`. */
export type RideForm = { label: string; types?: PokemonType[]; sprite?: string } & Partial<Riding>;
/** public/data/ride.json */
export interface RideData {
  /** By dex id. Without `ways`, only a form can be ridden. */
  pokemon: Record<string, Partial<Riding> & { forms?: RideForm[] }>;
  /** The Aprijuice that raises each stat, with `points` for one made with the same berry in every seasoning slot. */
  juices: Record<RideStat, { juice: string; flavour: 'sweet' | 'spicy' | 'dry' | 'bitter'; parts: string[]; berries: { id: string; name: string; th?: string; price?: number; wild?: 1; points: Partial<Record<RideStat, number>> }[] }>;
  items: Record<string, { name: string; th?: string }>;
  seasonings: number;
}

/** Something the Resurrection Machine makes. */
export interface FossilRecipe {
  dexId: number;
  /** One fossil, two put together, or something only this modpack has. */
  kind: 'single' | 'pair' | 'special';
  items: string[];
  /** Perfect IVs it has at least. */
  ivs?: number;
  /** Always shiny. */
  shiny?: 1;
}
export interface FossilSite {
  en: string;
  th: string;
  /** The land it is in, in a few words. */
  place: { en: string; th: string };
  area: PlaceArea;
  /** Ids on the Biomes page, those of the game itself first. */
  biomes: string[];
  /** Each site has one certain fossil. Chances under 1 are for sites with several kinds. */
  sure: [id: string, chance: number][];
  maybe: string[];
}
/** public/data/fossils.json */
export interface FossilsData {
  pokemon: FossilRecipe[];
  fossils: string[];
  sites: Record<string, FossilSite>;
  /** How many of each fill the machine. */
  materials: [id: string, count: number][];
  items: Record<string, { name: string; th?: string; notes?: { en: string; th: string }[] }>;
  machine: { fill: number; minutes: number; ownerMinutes: number; shiny: number; alpha: number };
  biomes: Record<string, { en: string; th?: string }>;
}

/** What an evolution asks for besides items and levels. Numbers after 'biomes' are indexes of `biomeSets`. */
export type EvolutionNeed =
  | ['friendship' | 'crits' | 'recoil' | 'damage' | 'walk' | 'coins' | 'netherite' | 'biomes' | 'notBiomes', number]
  | ['time', 'day' | 'night' | 'dusk']
  | ['move', move: string, learned: MoveLearned]
  | ['use', move: string, times: number, learned: MoveLearned]
  | ['moveType' | 'partyType', PokemonType]
  | ['stats', 'atk' | 'def', '>' | '=', 'atk' | 'def']
  | ['party', dex: number]
  | ['defeat', count: number, dex: number]
  | ['gender', 'male' | 'female']
  | ['nature' | 'nickname', ...string[]]
  | ['rain' | 'overworld' | 'village' | 'allVivillon' | 'fullMoon' | 'random' | 'shed' | 'sweet'];
/** A level, or how else a move is learned. */
export type MoveLearned = number | 'tm' | 'tutor' | 'egg' | 'other';

export interface EvolutionWay {
  by: 'level' | 'item' | 'trade';
  item?: string;
  /** The only partner a trade works with. */
  with?: number;
  level?: number;
  hold?: string;
  needs?: EvolutionNeed[];
  /** Only for some of those caught in these biomes; index of `biomeSets`. */
  wild?: number;
}

export type EvolutionTarget = [dex: number, form?: string];
export type EvolutionLook = 'vivillon_wings' | 'tree' | 'netherite_coating' | 'decoration' | 'cream' | 'punk_form';

export interface EvolutionStep {
  from: EvolutionTarget;
  to: EvolutionTarget;
  ways: EvolutionWay[];
  /** What decides how it looks, on top of the way. */
  looks?: [group: EvolutionLook, look: string, how: Partial<EvolutionWay>][];
}

/** public/data/evolution.json */
export interface EvolutionData {
  steps: EvolutionStep[];
  /** By "dex/form". */
  forms: Record<string, { types: PokemonType[]; sprite?: string }>;
  moves: Record<string, string>;
  linkCable: string;
  biomes: Record<number, { name: string; th?: string }>;
  biomeSets: number[][];
  items: Record<string, GuidedItem>;
}

/** What is chosen on the Evolution page. */
export interface EvolutionSelection {
  view: 'pokemon' | 'items';
  dexId?: number;
  item?: string;
}

export type ItemGroup = 'battle' | 'evolution' | 'ball' | 'care' | 'berry' | 'legendary' | 'forms' | 'tm' | 'food' | 'other' | 'minecraft';
export type ItemPlaceKind = 'shop' | 'inside' | 'chest' | 'dig' | 'trainer' | 'raid' | 'alpha' | 'expedition' | 'fishing';
export type RecipeStation = 'pot' | 'mixer' | 'furnace' | 'smithing' | 'brewing' | 'forge';
export interface ItemRecipe {
  parts: [id: string, count: number][];
  makes?: number;
  /** Crafting table when left out. */
  at?: RecipeStation;
  /** One text per row of the table: the number of the part in each slot, a space where it stays empty. */
  grid?: string[];
  /** The parts go in any slots. */
  free?: 1;
}

export type PlaceArea = 'plains' | 'forest' | 'desert' | 'snow' | 'mountain' | 'ocean' | 'cave' | 'nether' | 'end';
export type PlaceWant = 'evolution' | 'ball' | 'battle' | 'care' | 'berry' | 'forms' | 'legendary' | 'tm' | 'minecraft';

/** One kind of a place, such as the villages of the Nether. */
export interface PlaceKind {
  en: string;
  th?: string;
  areas: PlaceArea[];
  /** Any biome of the Overworld. */
  everywhere?: 1;
  /** Indexes of `biomes`. */
  biomes?: number[];
  cave?: 1;
  /** Region that has to be open first. */
  opens?: Exclude<Region, 'kanto'>;
  /** Average blocks between two of them. */
  apart?: number;
  /** Item that makes a map to it, and the table for that. */
  finder?: string;
  table?: string;
  how?: 'cartographer' | 'trader' | 'eye';
  /** Places with maps to it in their chests. */
  maps?: string[];
  found?: [item: string, chance: number, dig?: 1][];
  /** TMs with a small chance each: how many, and the chance of any TM. */
  tms?: [count: number, chance: number];
  /** Lies there as a part of the building. */
  inside?: string[];
  blocks?: { name: string; th?: string }[];
  shop?: [item: string, price: number][];
  mons?: [dex: number, rarity: SpawnBucket, onlyInStructures?: 1][];
  legends?: number[];
}

export interface Place {
  en: string;
  th?: string;
  type: 'world' | 'gym' | 'special';
  region?: Region;
  league?: 1;
  kinds: PlaceKind[];
}

/** public/data/places.json */
export interface PlacesData {
  places: Record<string, Place>;
  biomes: { /** Its page on the Biomes page; the Distortion World has none. */ id?: string; en: string; th?: string; area: PlaceArea | 'distortion' }[];
  items: Record<string, { name: string; th?: string; /** Left out for things without a page. */ groups?: ItemGroup[] }>;
}

/** An item with every way to get it. Places are indexes of `places`. */
export interface FinderItem {
  name: string;
  th?: string;
  /** Left out for things that are only part of a recipe. */
  groups?: ItemGroup[];
  desc?: string;
  descTh?: string;
  uses?: { evolution?: true; breeding?: true; legendary?: number[] };
  recipes?: ItemRecipe[];
  shops?: [place: number, price: number][];
  /** Structures it always lies in. */
  inside?: number[];
  /** Best chance per place; 0 when the files do not tell. `once` is 1 for a reward of the first win only. */
  found?: [place: number, chance: number, once?: 0 | 1, fromLevel?: number][];
  drops?: [dex: number, chance: number][];
  dropCount?: number;
  /** Blocks that give it when broken. */
  blocks?: string[];
  grow?: { wild?: 'any' | 'some' | 'tree' | 'mirage'; cross?: [string, string][] };
  notes?: LocalText[];
  gacha?: true;
}

/** public/data/items.json */
export interface ItemFinderData {
  /** `id`: its card on the Places page. */
  places: { en: string; th?: string; kind: ItemPlaceKind; id?: string }[];
  items: Record<string, FinderItem>;
}

export interface MoneyItem {
  name: string;
  th?: string;
  /** What a Cobble Merchant pays for one. */
  price: number;
  /** Things sold for less when they are not put together. */
  from?: [id: string, count: number][];
}

export type BerryUse = 'heal' | 'status' | 'pp' | 'resist' | 'battle' | 'ev' | 'cook';

export interface Berry {
  id: string;
  name: string;
  th?: string;
  desc: string;
  descTh?: string;
  use: BerryUse;
  /** PNG in base64. */
  img: string;
  /** Grows by itself in any biome, only in those it prefers, or only on the Mirage Isles. */
  wild?: 'any' | 'some' | 'mirage';
  shop?: { price: number } & LocalText;
  /** The biomes it prefers; index in `biomeSets`. */
  biomes: number;
  yield: [min: number, max: number];
  /** The most one plant can carry. */
  most: number;
  /** Average minutes to the first harvest and between later ones: without and with Growth Mulch. */
  first: [number, number];
  again: [number, number];
  /** Mulches that make up for a biome it does not prefer. */
  mulches: string[];
  /** What it turns into next to another berry. */
  mixes?: [partner: string, result: string][];
  made?: [id: string, name: string][];
  bait?: { type?: PokemonType[]; egg?: string[]; ev?: ('hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe')[] };
}

/** public/data/berries.json */
export interface BerriesData {
  berries: Berry[];
  biomes: Record<string, { name: string; th?: string }>;
  biomeSets: number[][];
  mulches: Record<string, { name: string; th?: string }>;
  /** Chance per plant and harvest that a crossing works. */
  mix: { chance: number; surprise: number };
}

/** public/data/money.json */
export interface MoneyData {
  multiplier: number;
  /** Everything the bank buys. */
  items: Record<string, MoneyItem>;
  /** By stars, from one. */
  raids: [money: number, level: number][];
  raidRules: { clears: number; hours: number };
  /** Coins a Gimmighoul drops in a pasture. */
  pasture: { coin: string; min: number; max: number; average: number; perHour: number; friendshipBonus: number; slots: number };
  dive: { average: number; seconds: number };
  expeditions: [name: string, money: number, minutes: number][];
  /** Multiplies the money of an expedition that went very well. */
  great: number;
}
export type MoneyCalc = 'battle' | 'sell' | 'buy' | 'pasture';
export type MoneyView = 'calc' | 'ways';
/** What is chosen on the Money page. */
export interface MoneySelection {
  goal?: number;
  /** Item the goal is the price of. */
  item?: string;
  /** Without one: the calculator when only that is chosen, or else the ways to earn. */
  view?: MoneyView;
  calc?: MoneyCalc;
  /** Item picked in the calculator. */
  sell?: string;
}

/** public/data/search.json: the names the search box looks through. `has` is read by getPokemonPages. */
export interface SearchData {
  pokemon: [dexId: number, name: string, has: number, th: string][];
  /** `sprite` is the number of its picture, or the path of a larger one, 0 for none; `special` for Mega, Primal, Ultra and Gigantamax. */
  forms: [dexId: number, label: string, sprite: number | string, special?: 1][];
  items: [id: string, name: string, th: string, kind?: 1 | 2][];
  moves: [id: string, name: string, th: string][];
  abilities: [id: string, name: string, th: string][];
  places: [id: string, name: string, th: string][];
  biomes: [id: string, name: string, th: string][];
  biomeGroups: [id: string, name: string, th: string, count: number][];
  trainers: [id: string, name: string, region: Region, role: TrainerRole][];
}

export type SearchEntry =
  /** `form` is set when one form was found, with the name of its Pokémon, the number of its picture and whether the Special forms page is about it. */
  | { kind: 'pokemon'; dexId: number; name: string; has: number; th: string; form?: { label: string; species: string; sprite: number | string; special: boolean } }
  | { kind: 'item'; id: string; name: string; th: string; berry: boolean; held: boolean }
  | { kind: 'trainer'; id: string; name: string; region: Region; role: TrainerRole }
  | { kind: 'move'; id: string; name: string; th: string }
  | { kind: 'ability'; id: string; name: string; th: string }
  | { kind: 'place'; id: string; name: string; th: string }
  | { kind: 'biome'; id: string; name: string; th: string }
  | { kind: 'biomeGroup'; id: string; name: string; th: string; count: number }
  | { kind: 'fishing'; water?: string; bait?: string }
  | { kind: 'faq'; id: FaqId }
  | { kind: 'page'; tab: PageTab };
export type SearchKind = SearchEntry['kind'];

/** public/data/training.json */
export interface TrainingData {
  /** Most EVs in one stat, and in all together. */
  max: number;
  total: number;
  items: Record<string, { name: string; th?: string; price?: number; /** EVs or experience it gives. */ amount?: number; parts?: [item: string, count: number][] }>;
  /** One item for each stat, in the order hp, atk, def, spa, spd, spe. */
  power: string[];
  mochi: string[];
  vitamin: string[];
  feather: string[];
  berry: string[];
  reset: string;
  candies: string[];
  share: string;
  egg: string;
  /** `usual`: base experience of a typical wild Pokémon. */
  exp: { multiplier: number; egg: number; share: number; usual: number };
  groups: string[];
  /** By dex number: growth (index in `groups`), then the EVs it gives. */
  pokemon: Record<number, number[]>;
  /** Drinks that let only Pokémon with that EV appear. */
  meals: Record<keyof BaseStats, { id: string; name: string }>;
}
/** What is chosen on the EV and level page. */
export interface TrainingSelection {
  view?: 'level';
  stat?: keyof BaseStats;
  amount?: number;
  /** EVs of a set from the Builds page. */
  plan?: Partial<BaseStats>;
  /** Without a Power item. */
  noItem?: boolean;
  dexId?: number;
  from?: number;
  to?: number;
}

export type BaitKind = 'rarity' | 'bite' | 'shiny' | 'type' | 'egg' | 'ev' | 'iv' | 'nature' | 'ability' | 'alpha' | 'gender' | 'level' | 'size' | 'mark' | 'drops' | 'friendship';
export interface FishingItem {
  id: string;
  name: string;
  th?: string;
  /** Cheapest shop. */
  price?: number;
}
export interface FishingBait extends FishingItem {
  effects: [kind: BaitKind, chance: number, value: number, target?: string][];
}
/** public/data/fishing.json */
export interface FishingData {
  /** Share of bites that bring a Pokémon; the rest are items. */
  pokemon: number;
  /** Ticks until something comes, and until it has reached the bobber. */
  wait: [number, number];
  approach: [number, number];
  baits: FishingBait[];
  rod: FishingItem;
  bait: FishingItem;
  template: FishingItem;
  /** Species that bite. */
  fished: number[];
}
export type FishingView = 'place' | 'pokemon' | 'bait';
export interface FishingSelection {
  view?: FishingView;
  /** Kind of water. */
  water?: string;
  /** Biome or structure in it. */
  place?: string;
  night?: boolean;
  dexId?: number;
  form?: string;
  spot?: string;
  lure?: number;
  luck?: number;
  /** What a bait should do. */
  bait?: string;
}

export type CatchHp = 'full' | 'half' | 'low' | 'one';
/** `weak`: paralysis, burn or poison. */
export type CatchStatus = 'none' | 'weak' | 'sleep';
/** `mate`: the player's Pokémon has the other gender; `twin`: and is the same species. */
export type CatchCondition = 'meal' | 'late' | 'dim' | 'dark' | 'water' | 'wilds' | 'moon' | 'fished' | 'caught' | 'mate' | 'twin';
/** What the bonus of a ball depends on. */
export type BallNeed = 'out' | 'fast' | 'heavy' | 'net' | 'nest' | 'level' | 'love' | 'moon' | 'dusk' | 'water' | 'wilds' | 'fished' | 'caught' | 'timer' | 'quick' | 'sleep' | 'beast' | 'always';
export interface CatchBall {
  id: string;
  name: string;
  th?: string;
  /** Highest multiplier. */
  x: number;
  needs?: BallNeed;
  /** Cheapest in a shop. */
  price?: number;
}
/** public/data/catching.json */
export interface CatchingData {
  balls: CatchBall[];
  /** By Pokédex number and form, where they differ from the Pokémon. */
  forms: Record<number, Record<string, { rate?: number; weight?: number }>>;
  beasts: number[];
  /** Dish that raises the chance: `x` as cooked, `more` per Gold Nugget. */
  meal: { id: string; name: string; th?: string; x: number; more: number };
}
/** What is chosen on the Catching page. Missing values are the usual ones. */
export interface CatchSelection {
  dexId?: number;
  form?: string;
  hp?: CatchHp;
  status?: CatchStatus;
  out?: boolean;
  level?: number;
  /** Highest level in the player's team. */
  own?: number;
  on?: CatchCondition[];
}

/** What is chosen on the Breeding page. */
export interface BreedingSelection {
  dexId?: number;
  form?: string;
  /** Stats wanted at 31. */
  ivs?: (keyof BaseStats)[];
  /** Lowercase id. */
  nature?: string;
  hidden?: boolean;
  moves?: string[];
  shiny?: boolean;
  /** Parents from two players. */
  foreign?: boolean;
}

export interface SpecialFormEntry {
  name: string;
  forms: SpecialForm[];
  zMoves: SignatureZMove[];
  fusions?: Fusion[];
  /** Only on the Forms page. */
  itemForms?: ItemForm[];
}

export interface TrainerPokemon {
  species: string;
  item: string;
  ability: string;
  level: number;
  nature: string;
  teraType: string;
  shiny: boolean;
  gigantamax: boolean;
  /** HP, Atk, Def, Sp. Atk, Sp. Def, Speed. */
  evs: number[];
  ivs: number[];
  moves: string[];
  types: PokemonType[];
  baseStats: BaseStats | null;
  role: string;
  sprite: string;
  forms?: BattleForm[];
}

export interface TrainerEntry {
  id: string;
  mode: TrainerMode;
  region: Region;
  name: string;
  order: number;
  role: TrainerRole;
  pasteUrl: string;
  /** Items each side may use in the battle, the player too. */
  itemUses: number;
  /** How many of theirs they can use. They carry nothing else. */
  fullRestores: number;
  team: TrainerPokemon[];
}

/** The modes loaded so far. */
export type TrainersDataset = Partial<Record<TrainerMode, TrainerEntry[]>>;

export interface WeaknessEntry {
  type: PokemonType;
  multiplier: 2 | 4;
}

export interface TeamWeaknessSummaryItem {
  type: PokemonType;
  weakCount: number;
  quadCount: number;
  totalWeight: number;
}

export interface DefensiveMatchupTiers {
  quadWeak: PokemonType[];
  weak: PokemonType[];
  neutral: PokemonType[];
  resist: PokemonType[];
  quadResist: PokemonType[];
  immune: PokemonType[];
}

export interface OffensiveMatchupTiers {
  superEffective: PokemonType[];
  neutral: PokemonType[];
  notVeryEffective: PokemonType[];
  noEffect: PokemonType[];
}

export interface EvolutionNode {
  slug: string;
  name: string;
  dexId: number | null;
  sprite: string;
  evolvesTo: EvolutionNode[];
}

export interface EvolutionDataset {
  chains: Record<string, EvolutionNode>;
  speciesToChain: Record<string, number>;
}

/** How a legendary is obtained: summoned at an altar, wild, at one structure, or made (revived, hatched, evolved). */
export type LegendaryWay = 'summon' | 'wild' | 'place' | 'other';
export type LegendaryRegion = 'kanto' | 'johto' | 'hoenn' | 'sinnoh';
export interface LocalText {
  en: string;
  th: string;
}

export interface LegendaryStructure {
  name: string;
  dim: 'overworld' | 'nether' | 'end' | 'distortion';
  /** Empty when it can be in any Overworld biome. */
  biomes: LocalText[];
  /** Average distance between two of them, in blocks. */
  apart: number;
  /** Item that leads to it and the table it is used in; without them it has to be found by exploring. */
  finder?: string;
  table?: string;
}

export interface LegendaryItem {
  en: string;
  th?: string;
  recipe?: [item: string, count: number][];
  makes?: number;
  /** `at`: structures named in the text. `once`: certain on the first win only; `later`: % after that. */
  from?: (LocalText & { at?: string[]; once?: boolean; later?: number })[];
  /** Also in a capsule of the gacha add-on. */
  gacha?: boolean;
}

export interface LegendarySpawn {
  dim: 'overworld' | 'nether' | 'end';
  biomes?: LocalText[];
  /** Every Overworld biome. */
  everywhere?: boolean;
  /** Terralith biomes that count too, added with Hoenn. */
  more?: number;
  /** Only in Terralith biomes. */
  terralith?: boolean;
  level: [number, number];
  time?: 'day' | 'night';
  weather?: 'rain' | 'thunder' | 'dry';
  sky?: boolean;
  below?: number;
  near?: string;
  on?: string;
  water?: boolean;
  boost?: ['rain' | 'thunder', number];
  form?: string;
}

export type SummonAgain = 'same' | 'item' | 'new';

export interface LegendaryEntry {
  dexId: number;
  way: LegendaryWay;
  /** Region that has to be open first. */
  region: LegendaryRegion;
  places?: string[];
  need?: [item: string, count: number][];
  /** Items for the steps in between. */
  extra?: string[];
  steps?: LocalText[];
  level?: [number, number];
  /** Shiny chance, %. */
  shiny?: number;
  /** Another try at a shiny. same: at the same altar; item: there too, but its item is limited; new: at another structure. */
  again?: LocalText & { kind: SummonAgain };
  /** A certain shiny is one of the ways, told in the notes. */
  sure?: boolean;
  /** Item that makes it shiny for certain, and the one it takes the place of. */
  shinyItem?: [item: string, insteadOf: string];
  raid?: boolean;
  wild?: LegendarySpawn[];
  notes?: LocalText[];
}

/** public/data/legendary.json */
export interface LegendaryData {
  list: LegendaryEntry[];
  structures: Record<string, LegendaryStructure>;
  items: Record<string, LegendaryItem>;
  /** Item that widens the search of the map tables. */
  seeker: string;
}

export interface JourneyStop {
  name: string;
  role: TrainerRole;
  /** Key of `structures`. */
  place: string;
  /** Names of what the first win gives. */
  items: string[];
  oneOf?: string[];
  /** Moves of which one comes as a TM. */
  tms: string[];
  /** Any of a long list of TMs. */
  anyTm?: boolean;
}

export interface JourneyRegion {
  id: Region;
  /** In the order they have to be beaten. */
  stops: JourneyStop[];
  /** Level cap while this trainer is next. */
  caps: Record<TrainerMode, number[]>;
  /** Highest level in the trainer's team. */
  levels: Record<TrainerMode, number[]>;
}

/** public/data/journey.json */
export interface JourneyData extends Pick<LegendaryData, 'structures' | 'items' | 'seeker'> {
  regions: JourneyRegion[];
  /** Levels the cap is above the next team. */
  above: number;
}

export type RaidKind = 'normal' | 'mega' | 'gmax' | 'dynamax' | 'tera';

/** One item or group of similar items: [item id or group, % to get at least one, min, max]. */
export type RaidLoot = [string, number, number, number];

export interface RaidTier {
  /** Level of the boss and of the Pokémon you get. */
  level: number;
  ivs: number;
  players: number;
  /** The boss's HP multiplier. */
  hp: number;
  money: number;
  energy: number;
  /** % of the boss's HP a player must take off to be rewarded. */
  damage: number;
  /** % of dens with these stars after a reset, and when a den is new. */
  share: number;
  first: number;
  kinds: [RaidKind, number][];
  rolls: [number, number];
  loot: RaidLoot[];
  tera?: [number, number];
  mushrooms?: [number, number];
}

export interface RaidBoss {
  dexId: number;
  /** 1–7 stars */
  tier: number;
  kind: RaidKind;
  /** Type of the crystal when the boss is not Tera. */
  type: PokemonType | 'stellar';
  types: PokemonType[];
  sprite?: string;
  form?: string;
  /** Form in the details file, for the set builder. */
  build?: string;
  /** The form is only the boss's; the Pokémon you get has its normal one. */
  battleOnly?: true;
  moves: string[];
  /** Moves the game picks when the raid starts. */
  extra?: number;
  /** % of the time it is a Tera or Dynamax boss instead. */
  tera?: number;
  dynamax?: number;
  /** Tera types it cannot have. */
  teraNot?: PokemonType[];
  /** Its own extra items: [item id, %, amount]. */
  loot?: [string, number, number?][];
  /** % among bosses with the same stars. */
  chance: number;
}

/** public/data/raid.json */
export interface RaidData {
  resetHours: number;
  clears: number;
  /** Energy to turn a Raid Shard into a den. */
  energy: number;
  hidden: number;
  /** % more boss HP for each extra player. */
  extraHp: number;
  tiers: RaidTier[];
  items: Record<string, { en: string; th?: string }>;
  bosses: RaidBoss[];
}

/** What is chosen on the Raid Den page. */
export interface RaidSelection {
  tier?: number;
  type?: PokemonType;
  /** Boss whose details are open. */
  dexId?: number;
}
