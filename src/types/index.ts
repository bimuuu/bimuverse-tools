export type Language = 'th' | 'en';

export type PageTab = 'spawns' | 'forms' | 'builds' | 'drops' | 'trainers' | 'type-chart';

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

export type ItemSource = 'craft' | 'loot' | 'gacha';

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

export interface SpecialFormEntry {
  name: string;
  forms: SpecialForm[];
  zMoves: SignatureZMove[];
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
  team: TrainerPokemon[];
}

export type TrainersDataset = Record<TrainerMode, TrainerEntry[]>;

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
  conditions: string[];
  evolvesTo: EvolutionNode[];
}

export interface EvolutionDataset {
  chains: Record<string, EvolutionNode>;
  speciesToChain: Record<string, number>;
}
