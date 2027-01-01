import type {
  BaseStats,
  BattleData,
  BattleSet,
  BuildsData,
  Learnset,
  MoveInfo,
  MoveSource,
  PokemonDetailForm,
  PokemonDetails,
  PokemonType,
  SpecialForm,
  SpecialFormEntry,
  MoveTraits,
  StatusMoveKind,
} from '../types';
import { applyForm, type Foe } from './battleForms';
import { getActualStats, getAttackType, getDamage, NATURES, POWERED_MOVE, typeBoostItem, type Damage, type Fighter } from './damage';
import { hitsPartner } from './spreadMoves';
import { ALL_TYPES, getMatchupMultiplier } from './typeEffectiveness';

export interface MoveOrigin {
  source: MoveSource;
  /** Level-up moves only. */
  level?: number;
}

export interface PlannedMove {
  id: string;
  origin: MoveOrigin;
  type: PokemonType;
  stab: boolean;
  /** Status moves only. */
  kind?: StatusMoveKind;
  /** Types this move hits super effectively that no earlier attack in the set does. */
  covers: PokemonType[];
}

export type StatPlan = 'fastAttack' | 'bulkyAttack' | 'physicalWall' | 'specialWall';

export interface Build {
  /** The game's set this is based on, if any. */
  set: BattleSet | null;
  /** Role name from the game's sets, or null when worked out from the stats. */
  role: string | null;
  /** The set belongs to this evolution. */
  borrowedFrom?: string;
  /** Not the full set: some of its moves cannot be learned yet. */
  adapted: boolean;
  moves: PlannedMove[];
  ability: { id: string; hidden: boolean } | null;
  /** Best first; the rest are easier to get or situational. */
  items: string[];
  /** Tera type the game's set uses. */
  tera?: PokemonType;
  nature: string;
  evs: Partial<BaseStats>;
  plan: StatPlan;
  stats: BaseStats;
}

export interface BuildInput {
  id: string;
  form: PokemonDetailForm;
  details: Pick<PokemonDetails, 'learnsets'>;
  special: SpecialFormEntry | null;
  /** Mega or Primal form it fights in; `form` then has that form's types, stats and ability. */
  transform?: SpecialForm;
  level: number;
  /** Skip TMs, tutors and egg moves. */
  levelMovesOnly: boolean;
  /** For a whole fight against one foe: its first hit pops an Air Balloon. */
  balloonPops?: boolean;
  battle: BattleData;
  builds: BuildsData;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Showdown id, e.g. ("Nidoran♀") -> "nidoranf", ("Vulpix", "Alola") -> "vulpixalola". */
export const toSetId = (name: string, label = '') =>
  norm(`${name}${label}`.replace(/♀/g, 'f').replace(/♂/g, 'm').replace(/é/g, 'e'));

// Best way to learn a move first. "special" and "form_change" moves are not normally obtainable.
const OTHER_SOURCES: Exclude<MoveSource, 'level'>[] = ['tm', 'tutor', 'egg', 'legacy'];

export function getLearnableMoves(learnset: Learnset, level: number, levelMovesOnly = false): Map<string, MoveOrigin> {
  const result = new Map<string, MoveOrigin>();
  for (const [at, id] of learnset.level) {
    if (at <= level && !result.has(id)) result.set(id, { source: 'level', level: at });
  }
  if (!levelMovesOnly) {
    for (const source of OTHER_SOURCES) {
      for (const id of learnset[source] ?? []) if (!result.has(id)) result.set(id, { source });
    }
  }
  return result;
}

const SUPPORT_ORDER: StatusMoveKind[] = ['setup', 'heal', 'status', 'hazard', 'screen', 'pivot'];
const MAX_BUILDS = 4;
/** Attacks that cost half of the user's HP. */
const COSTLY = new Set(['steelbeam', 'mindblown', 'chloroblast']);

/** How good an attack is on its own: expected damage with everything that makes it awkward priced in. */
function attackScore(id: string, info: MoveInfo, input: BuildInput, ability: string): number {
  const traits = input.builds.traits[id] ?? {};
  if (info.category === 'status' || traits.ohko || traits.faints || traits.situational || traits.delayed) return 0;
  const { baseStats, types } = input.form;
  if (!baseStats) return 0;
  const stat = traits.atkStat ? baseStats[traits.atkStat] : info.category === 'physical' ? baseStats.atk : baseStats.spa;
  const power = traits.fixed ? 40 : (info.power ?? 0) * (Array.isArray(traits.hits) ? 3 : traits.hits ?? 1);
  let score = power * ((info.accuracy ?? 100) / 100) * stat;
  if (types.includes(getAttackType(info, ability)) && !traits.fixed) score *= 1.5;
  if (traits.recharge || traits.charge) score *= 0.45;
  if (COSTLY.has(id)) score *= 0.4;
  if (traits.selfDrop) score *= 0.85;
  if (traits.recoil) score *= 0.9;
  if (traits.drain) score *= 1.1;
  if ((info.priority ?? 0) < 0) score *= 0.7;
  return score;
}

/** Fills a set to four moves: strong attacks of new types first, one support move if there is none. */
function fillMoves(chosen: string[], learnable: Map<string, MoveOrigin>, input: BuildInput, ability: string): string[] {
  const { battle, builds } = input;
  const moves = [...chosen];
  const isAttack = (id: string) => battle.moves[id].category !== 'status';
  const attacks = [...learnable.keys()]
    .map((id) => ({ id, type: getAttackType(battle.moves[id], ability), score: attackScore(id, battle.moves[id], input, ability) }))
    .filter((a) => a.score > 0);
  const addAttack = () => {
    const used = new Set(moves.filter(isAttack).map((id) => getAttackType(battle.moves[id], ability)));
    const best = attacks
      .filter((a) => !moves.includes(a.id) && !used.has(a.type))
      .sort((a, b) => b.score - a.score)[0];
    if (best) moves.push(best.id);
    return Boolean(best);
  };
  if (!moves.some(isAttack)) {
    if (moves.length === 4) moves.pop();
    addAttack();
  }
  while (moves.length < 3 && addAttack());
  if (moves.length < 4 && moves.every(isAttack)) {
    const support = [...learnable.keys()]
      .filter((id) => SUPPORT_ORDER.includes(builds.traits[id]?.kind as StatusMoveKind))
      .sort((a, b) => SUPPORT_ORDER.indexOf(builds.traits[a].kind!) - SUPPORT_ORDER.indexOf(builds.traits[b].kind!));
    const useful = support.find((id) => builds.traits[id].kind !== 'setup' || boostsAttack(id, moves, battle));
    if (useful) moves.push(useful);
  }
  while (moves.length < 4 && addAttack());
  // Still short: anything it knows, e.g. Magikarp or Ditto.
  const rest = [...learnable.keys()]
    .filter((id) => !moves.includes(id) && !builds.traits[id]?.faints)
    .sort((a, b) => attackScore(b, battle.moves[b], input, ability) - attackScore(a, battle.moves[a], input, ability));
  return [...moves, ...rest].slice(0, 4);
}

const PHYSICAL_SETUP = new Set(['swordsdance', 'dragondance', 'bulkup', 'honeclaws', 'howl', 'coil', 'curse', 'bellydrum', 'shiftgear', 'victorydance', 'sharpen', 'meditate', 'workup', 'growth']);
const SPECIAL_SETUP = new Set(['nastyplot', 'calmmind', 'quiverdance', 'tailglow', 'geomancy', 'torchsong', 'takeheart', 'workup', 'growth', 'charge']);
function boostsAttack(id: string, moves: string[], battle: BattleData): boolean {
  const physical = moves.filter((m) => battle.moves[m].category === 'physical').length;
  const special = moves.filter((m) => battle.moves[m].category === 'special').length;
  return (PHYSICAL_SETUP.has(id) && physical >= special) || (SPECIAL_SETUP.has(id) && special >= physical);
}

function describeMoves(ids: string[], learnable: Map<string, MoveOrigin>, input: BuildInput, ability: string): PlannedMove[] {
  const { battle, builds, form } = input;
  const covered = new Set<PokemonType>();
  return ids.map((id) => {
    const info = battle.moves[id];
    const type = getAttackType(info, ability);
    const attack = info.category !== 'status';
    const covers = attack
      ? ALL_TYPES.filter((def) => !covered.has(def) && getMatchupMultiplier(type, def) > 1)
      : [];
    covers.forEach((c) => covered.add(c));
    return {
      id,
      origin: learnable.get(id)!,
      type,
      stab: attack && form.types.includes(type),
      kind: attack ? undefined : builds.traits[id]?.kind ?? 'support',
      covers,
    };
  });
}

/** EVs and nature from the moves chosen, the role and the base stats. */
function planStats(role: string | null, ids: string[], input: BuildInput) {
  const base = input.form.baseStats!;
  const weigh = (category: string) =>
    ids.reduce((sum, id) => {
      const m = input.battle.moves[id];
      return sum + (m.category === category && !input.builds.traits[id]?.fixed ? (m.power ?? 60) : 0);
    }, 0);
  const physical = weigh('physical') * base.atk;
  const special = weigh('special') * base.spa;
  const attackStat: 'atk' | 'spa' = physical >= special ? 'atk' : 'spa';
  const mixed = Math.min(physical, special) > 0;
  const attacks = ids.filter((id) => input.battle.moves[id].category !== 'status').length;
  const strikes = ids.some((id) => input.battle.moves[id].power); // false for Ditto, Wobbuffet
  const bulkyRole = role ? /Bulky|AV/.test(role) : base[attackStat] < 80 && Math.max(base.def, base.spd) >= 95;
  const wall = !strikes || /Support/.test(role ?? '') && bulkyRole ? true : bulkyRole && attacks <= 2 && !ids.some((id) => input.builds.traits[id]?.kind === 'setup');
  const slowOnPurpose = ids.some((id) => id === 'trickroom' || id === 'gyroball');
  const unused = attackStat === 'atk' ? 'spa' : 'atk';

  let plan: StatPlan;
  let evs: Partial<BaseStats>;
  let up: keyof BaseStats;
  if (wall) {
    plan = base.def >= base.spd ? 'physicalWall' : 'specialWall';
    up = plan === 'physicalWall' ? 'def' : 'spd';
    evs = { hp: 252, [up]: 252, [up === 'def' ? 'spd' : 'def']: 4 };
  } else if (bulkyRole || slowOnPurpose || base.spe < 55) {
    plan = 'bulkyAttack';
    up = attackStat;
    evs = { hp: 252, [attackStat]: 252, [base.def >= base.spd ? 'spd' : 'def']: 4 };
  } else {
    plan = 'fastAttack';
    up = base.spe >= 70 ? 'spe' : attackStat;
    evs = { [attackStat]: 252, spe: 252, hp: 4 };
  }
  // The nature lowers a stat the set does not use: speed, a defence, or the other attack.
  const down: keyof BaseStats = slowOnPurpose && !wall ? 'spe' : mixed ? (base.def > base.spd ? 'spd' : 'def') : unused;
  const nature =
    Object.values(NATURES).find((n) => n.up === up && n.down === (down === up ? unused : down)) ?? NATURES.hardy;
  return { plan, evs, nature: nature.name };
}

/** Item needs that a changed moveset may no longer meet. */
function itemFits(item: string, ids: string[], ability: string, input: BuildInput): boolean {
  const { battle, builds } = input;
  const status = ids.filter((id) => battle.moves[id].category === 'status');
  const trait = (test: (t: NonNullable<BuildsData['traits'][string]>) => boolean | undefined) =>
    ids.some((id) => builds.traits[id] && test(builds.traits[id]));
  switch (item) {
    case 'choiceband':
    case 'choicespecs':
    case 'choicescarf':
      return status.every((id) => ['trick', 'switcheroo', 'healingwish', 'lunardance', 'transform'].includes(id)) &&
        (item === 'choicescarf' || ids.some((id) => battle.moves[id].category === (item === 'choiceband' ? 'physical' : 'special')));
    case 'assaultvest':
      return status.length === 0;
    case 'lightclay':
      return trait((t) => t.kind === 'screen');
    case 'loadeddice':
      return trait((t) => Array.isArray(t.hits));
    case 'powerherb':
      return trait((t) => t.charge);
    case 'whiteherb':
      return trait((t) => t.selfDrop) || ids.includes('shellsmash');
    case 'chestoberry':
      return ids.includes('rest');
    case 'throatspray':
      return trait((t) => t.flags?.includes('sound'));
    case 'blacksludge':
      return input.form.types.includes('poison');
    case 'flameorb':
    case 'toxicorb':
      return ['guts', 'poisonheal', 'quickfeet', 'toxicboost', 'flareboost', 'marvelscale', 'magicguard'].includes(ability) ||
        ids.some((id) => ['facade', 'trick', 'switcheroo', 'fling'].includes(id));
    case 'boosterenergy':
      return ['protosynthesis', 'quarkdrive'].includes(ability);
    default:
      return true;
  }
}

function planItems(set: BattleSet | null, own: boolean, plan: StatPlan, planned: PlannedMove[], ability: string, input: BuildInput): string[] {
  const { builds, id, special, transform } = input;
  // The item slot is taken.
  if (transform?.item) return [norm(transform.item)];
  const ids = planned.map((m) => m.id);
  const evolves = Boolean(builds.evolvesTo[id]);
  const hasAttack = planned.some((m) => !m.kind && input.battle.moves[m.id].power);
  const bulky = plan === 'physicalWall' || plan === 'specialWall';
  const best: string[] = own ? [...(set?.items ?? [])] : [];
  if (!best.length && evolves && (bulky || plan === 'bulkyAttack')) best.push('eviolite');
  const mainType = (planned.find((m) => m.stab) ?? planned.find((m) => !m.kind))?.type;
  const general = bulky || !hasAttack
    ? ['leftovers', 'sitrusberry']
    : ['lifeorb', ...(mainType ? [typeBoostItem(mainType)] : []), 'sitrusberry'];
  const usable = (item: string) => Boolean(builds.items[item]?.sources.length) && itemFits(item, ids, ability, input);
  const top = [...new Set([...best, ...general])].filter(usable).slice(0, 3);
  // Mega Stones and own Z-Crystals change the whole plan, so they are offered on top.
  const stones = (special?.forms ?? [])
    .filter((f) => f.item && f.kind === 'mega' && f.base?.label === input.form.label)
    .map((f) => norm(f.item!));
  return [...top, ...stones.filter((stone) => builds.items[stone]?.sources.length)];
}

function planBuild(set: BattleSet | null, borrowedFrom: string | undefined, learnable: Map<string, MoveOrigin>, input: BuildInput): Build {
  const { form, builds } = input;
  const abilities = [...form.abilities, ...form.hidden];
  const ability = set?.abilities.find((a) => abilities.includes(a)) ?? abilities[0] ?? '';

  let ids: string[];
  let adapted = false;
  const combo = set?.combos.find((c) => c.every((i) => learnable.has(set.moves[i])));
  if (set && combo) {
    ids = combo.map((i) => set.moves[i]);
    if (ids.length < 4) ids = fillMoves(ids, learnable, input, ability);
  } else {
    const known = (set?.moves ?? []).filter((m) => learnable.has(m));
    const attacks = known.filter((m) => !builds.traits[m]?.kind).slice(0, 3);
    // One support move of each kind, and setup only when it helps the attacks that are available.
    const kinds = new Set<StatusMoveKind>();
    const kept = known
      .filter((m) => {
        const kind = builds.traits[m]?.kind;
        if (!kind || kinds.has(kind)) return false;
        const boosts = PHYSICAL_SETUP.has(m) || SPECIAL_SETUP.has(m);
        if (kind === 'setup' && boosts && !boostsAttack(m, attacks, input.battle)) return false;
        kinds.add(kind);
        return true;
      })
      .slice(0, attacks.length >= 2 ? 2 : 1);
    ids = fillMoves([...attacks, ...kept].slice(0, 4), learnable, input, ability);
    adapted = set !== null;
  }
  return finishBuild(set, borrowedFrom, adapted, ids, ability, learnable, input);
}

/** Adds the move a transformation needs (Rayquaza's Dragon Ascent) in place of the closest one. */
function withTransformMove(ids: string[], learnable: Map<string, MoveOrigin>, input: BuildInput, ability: string): string[] {
  const needed = input.transform?.move && norm(input.transform.move);
  if (!needed || ids.includes(needed) || !learnable.has(needed)) return [...ids];
  const { battle } = input;
  const typeOf = (id: string) => getAttackType(battle.moves[id], ability);
  const attacks = ids.filter((id) => battle.moves[id].category !== 'status');
  const replaced = attacks.find((id) => typeOf(id) === typeOf(needed)) ?? attacks[attacks.length - 1] ?? ids[ids.length - 1];
  return ids.length < 4 ? [...ids, needed] : ids.map((id) => (id === replaced ? needed : id));
}

/** Works out items, nature and EVs for a moveset. */
function finishBuild(
  set: BattleSet | null,
  borrowedFrom: string | undefined,
  adapted: boolean,
  moveIds: string[],
  ability: string,
  learnable: Map<string, MoveOrigin>,
  input: BuildInput,
): Build {
  const { form, builds, level } = input;
  const own = set !== null && !borrowedFrom;
  // Attacks first, own-type ones leading.
  const rank = (id: string) => (builds.traits[id]?.kind ? 2 : form.types.includes(getAttackType(input.battle.moves[id], ability)) ? 0 : 1);
  const ids = withTransformMove(moveIds, learnable, input, ability).sort((a, b) => rank(a) - rank(b));
  const { plan, evs, nature } = planStats(set?.role ?? null, ids, input);
  const moves = describeMoves(ids, learnable, input, ability);
  return {
    set,
    role: set?.role ?? null,
    borrowedFrom,
    adapted,
    moves,
    ability: ability ? { id: ability, hidden: form.hidden.includes(ability) } : null,
    items: planItems(set, own, plan, moves, ability, input),
    tera: own && !input.transform ? set.tera?.[0] : undefined,
    nature,
    evs,
    plan,
    stats: getActualStats(form.baseStats!, level, evs, NATURES[nature.toLowerCase()]),
  };
}

/** False when a set made for the normal form attacks with the side the transformation leaves weaker, e.g. Mega Charizard Y. */
function suitsStats(set: BattleSet, { form, battle, builds }: BuildInput): boolean {
  const { atk, spa } = form.baseStats!;
  if (Math.abs(atk - spa) < 20) return true;
  const count = (category: string) =>
    set.moves.filter((id) => battle.moves[id]?.category === category && !builds.traits[id]?.fixed && !builds.traits[id]?.atkStat).length;
  const [strong, weak] = atk > spa ? ['physical', 'special'] : ['special', 'physical'];
  return count(strong) >= count(weak);
}

/** Suggested sets for a Pokémon at a level, most common first. */
export function getBuilds(input: BuildInput): Build[] {
  const { builds, id, form, details, level, levelMovesOnly } = input;
  if (!form.baseStats) return [];
  const learnable = getLearnableMoves(details.learnsets[form.learnset], level, levelMovesOnly);
  for (const move of learnable.keys()) if (!input.battle.moves[move]) learnable.delete(move);
  if (!learnable.size) return [];

  const own = builds.sets[id];
  const candidates: { set: BattleSet | null; from?: string }[] = own
    ? own.map((set) => ({ set }))
    : (builds.evolvesTo[id] ?? []).flatMap((from) => builds.sets[from].map((set) => ({ set, from })));
  const fitting = input.transform ? candidates.filter(({ set }) => !set || suitsStats(set, input)) : candidates;
  const result: Build[] = [];
  const seen = new Set<string>();
  for (const { set, from } of fitting.length ? fitting : [{ set: null, from: undefined }]) {
    const build = planBuild(set, from, learnable, input);
    const key = build.moves.map((m) => m.id).sort().join();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(build);
    if (result.length === MAX_BUILDS) break;
  }
  return result;
}

export type Verdict = 'good' | 'even' | 'avoid';

export interface Attack {
  /** Of the move it comes from. */
  id: string;
  /** Set for Z-Moves and Max Moves. */
  name?: string;
  damage: Damage;
  /** Hits needed to win. */
  hits: number;
}

export interface Matchup {
  foe: Foe;
  verdict: Verdict;
  /** For comparing Pokémon against the same foe; a better verdict always scores higher. */
  score: number;
  faster: boolean;
  best: Attack | null;
  /** The foe's strongest ordinary attack. */
  worst: Attack | null;
  /** The Z-Move or Max Move the foe attacks with first. */
  opener: (Attack & { turns: number }) | null;
}

export function toFighter(build: Build, input: BuildInput): Fighter {
  return {
    level: input.level,
    types: input.form.types,
    stats: build.stats,
    ability: build.ability?.id ?? '',
    item: build.items[0] ?? '',
    canEvolve: Boolean(input.builds.evolvesTo[input.id]),
  };
}

const toStats = ([hp, atk, def, spa, spd, spe]: number[]): BaseStats => ({ hp, atk, def, spa, spd, spe });

export function toFoeFighter({ mon: base, form }: Foe, builds: BuildsData): Fighter | null {
  const mon = applyForm(base, form);
  if (!mon.baseStats) return null;
  // Aegislash attacks in its Blade Forme.
  const baseStats = norm(mon.ability ?? '') === 'stancechange' ? { ...mon.baseStats, atk: 140, spa: 140 } : mon.baseStats;
  const stats = getActualStats(baseStats, mon.level, toStats(mon.evs), NATURES[mon.nature?.toLowerCase()], toStats(mon.ivs));
  const dynamax = form?.hp?.multiplier;
  return {
    level: mon.level,
    types: mon.types,
    typesBeforeTera: form?.kind === 'tera' ? base.types : undefined,
    dynamax,
    stats: dynamax ? { ...stats, hp: Math.floor(stats.hp * dynamax) } : stats,
    ability: norm(mon.ability ?? ''),
    item: norm(mon.item ?? ''),
    canEvolve: Boolean(builds.evolvesTo[toSetId(mon.species)]),
  };
}

const speedOf = (f: Fighter) => f.stats.spe * (f.item === 'choicescarf' ? 1.5 : 1);
const average = (d: Damage) => (d.min + d.max) / 2;

/** Expected damage per turn, counting misses and turns lost to charging or recharging. */
export function perTurn(damage: Damage, info: MoveInfo, traits: MoveTraits | undefined): number {
  return average(damage) * ((info.accuracy ?? 100) / 100) * (traits?.charge || traits?.recharge ? 0.5 : 1);
}

interface Candidate {
  id: string;
  /** Set for Z-Moves and Max Moves. */
  name?: string;
  info: MoveInfo;
  traits?: MoveTraits;
}

const toAttacks = (ids: string[], { battle, builds }: BuildInput): Candidate[] =>
  ids.flatMap((id) => (battle.moves[id] && !builds.traits[id]?.faints ? [{ id, info: battle.moves[id], traits: builds.traits[id] }] : []));

const DYNAMAX_TURNS = 3;
/** Signature Z-Moves that ignore abilities, like the moves they come from. */
const Z_IGNORES_ABILITY = new Set(['Searing Sunraze Smash', 'Menacing Moonraze Maelstrom', 'Light That Burns the Sky']);

/** The foe's Z-Moves or Max Moves, and for how many turns it has them. */
function getOpeners({ mon, form }: Foe, { battle }: BuildInput): { attacks: Candidate[]; turns: number } | null {
  const powered = form?.maxMoves ?? form?.zMoves?.filter((z) => z.zPower);
  if (!powered?.length) return null;
  const attacks = powered.map((option): Candidate => {
    const id = norm(mon.moves[option.slot]);
    const { category, priority } = battle.moves[id];
    const power = 'zPower' in option ? option.zPower : option.power;
    // Only power, type and side carry over: these never miss and lose the move's other effects.
    return {
      id,
      name: option.name,
      info: { name: option.name, desc: '', pp: 1, type: option.type, category, priority, power },
      traits: { ignoreAbility: ('ignoreAbility' in option && option.ignoreAbility) || Z_IGNORES_ABILITY.has(option.name) },
    };
  });
  return { attacks, turns: form?.maxMoves ? DYNAMAX_TURNS : 1 };
}

function strongest(attacks: Candidate[], user: Fighter, target: Fighter, crowded?: boolean) {
  let best: { id: string; name?: string; damage: Damage; value: number } | null = null;
  for (const { id, name, info, traits } of attacks) {
    const damage = getDamage(name ? POWERED_MOVE : id, info, traits, user, target, crowded);
    if (!damage) continue;
    const value = perTurn(damage, info, traits);
    if (!best || value > best.value) best = { id, name, damage, value };
  }
  return best;
}

/** Damage per turn of each of the build's attacks against a foe, in percent of its HP. */
export function getAttackValues(build: Build, foe: Foe, input: BuildInput): Map<string, number> {
  const target = toFoeFighter(foe, input.builds);
  const values = new Map<string, number>();
  if (!target) return values;
  for (const attack of toAttacks(build.moves.map((m) => m.id), input)) {
    const hit = strongest([attack], toFighter(build, input), target, foe.crowded);
    if (hit) values.set(attack.id, hit.value);
  }
  return values;
}

const NEVER = 99;
/** Turns to take all HP when the first few hit for another amount. Both are percentages. */
function turnsToWin(value: number, first?: { value: number; turns: number }): number {
  if (first && first.value * first.turns >= 100) return Math.ceil(100 / first.value);
  const left = 100 - (first ? first.value * first.turns : 0);
  return value <= 0 ? NEVER : (first?.turns ?? 0) + Math.ceil(left / value);
}

/** The strongest attack, but one that spares the partner if it wins just as fast. */
function pickAttack(attacks: Candidate[], user: Fighter, target: Fighter, foe: Foe) {
  const best = strongest(attacks, user, target, foe.crowded);
  if (!best || !hitsPartner(best.id, foe)) return best;
  const spares = strongest(attacks.filter((a) => !hitsPartner(a.id, foe)), user, target, foe.crowded);
  return spares && turnsToWin(spares.value) <= turnsToWin(best.value) ? spares : best;
}

export function getMatchups(build: Build, team: Foe[], input: BuildInput): Matchup[] {
  const me = toFighter(build, input);
  const hurt = input.balloonPops && me.item === 'airballoon' ? { ...me, item: '' } : me;
  const myAttacks = toAttacks(build.moves.map((m) => m.id), input);
  return team.flatMap((foe) => {
    const target = toFoeFighter(foe, input.builds);
    if (!target) return [];
    const best = pickAttack(myAttacks, me, target, foe);
    // Its Dynamax wears off, so a longer fight goes on against its usual HP.
    const later = target.dynamax ? pickAttack(myAttacks, me, toFoeFighter({ ...foe, form: undefined }, input.builds)!, foe) : null;
    const mineIn = (get: (attack: { damage: Damage; value: number }) => number) =>
      target.dynamax
        ? turnsToWin(later ? get(later) : 0, { value: best ? get(best) : 0, turns: DYNAMAX_TURNS })
        : turnsToWin(best ? get(best) : 0);

    const worst = strongest(toAttacks(foe.mon.moves.map(norm), input), target, hurt, foe.crowded);
    const powered = getOpeners(foe, input);
    const candidate = powered && strongest(powered.attacks, target, hurt);
    // Attacks turn into Max Moves whether that helps or not, but a Z-Move is a choice.
    const opener = powered && candidate && (target.dynamax || candidate.value > (worst?.value ?? 0)) ? { ...candidate, turns: powered.turns } : null;
    const theirsIn = (get: (attack: { damage: Damage; value: number }) => number) =>
      turnsToWin(worst ? get(worst) : 0, opener ? { value: get(opener), turns: opener.turns } : undefined);

    const byValue = (attack: { value: number }) => attack.value;
    const byDamage = (attack: { damage: Damage }) => average(attack.damage);
    const mine = mineIn(byValue);
    const theirs = theirsIn(byValue);
    const faster = speedOf(me) > speedOf(target);
    // Turns to spare: 1 or more means it falls first.
    const spare = theirs - mine + (faster ? 1 : 0);
    const verdict: Verdict = mine > 4 && theirs > 4 ? 'even' : spare >= 1 ? 'good' : spare === 0 ? 'even' : 'avoid';
    const share = (value = 0) => Math.min(100, value) / 100;
    const score =
      { good: 20, even: 10, avoid: 0 }[verdict] +
      Math.max(-4, Math.min(4, spare)) +
      (share(best?.value) - share((opener ?? worst)?.value)) / 2;
    return [
      {
        foe,
        verdict,
        score,
        faster,
        best: best && { ...best, hits: mineIn(byDamage) },
        worst: worst && { ...worst, hits: theirsIn(byDamage) },
        opener: opener && { ...opener, hits: theirsIn(byDamage) },
      },
    ];
  });
}

/** How much an attack is worth in a set if it also hurts the partner. Ours. */
const PARTNER_COST = 0.7;

export function tailorBuild(build: Build, team: Foe[], input: BuildInput): Build {
  const { battle, builds, form, details, level, levelMovesOnly } = input;
  const me = toFighter(build, input);
  const foes = team.flatMap((foe) => {
    const fighter = toFoeFighter(foe, builds);
    return fighter ? [{ foe, fighter }] : [];
  });
  if (!foes.length) return build;
  const learnable = getLearnableMoves(details.learnsets[form.learnset], level, levelMovesOnly);
  const current = build.moves.map((m) => m.id);
  const own = new Set(current);
  const values = new Map<string, number[]>();
  for (const id of learnable.keys()) {
    const info = battle.moves[id];
    const t = builds.traits[id];
    if (!info || info.category === 'status' || t?.faints || t?.delayed || (t?.situational && !own.has(id))) continue;
    values.set(id, foes.map(({ foe, fighter }) => {
      const damage = getDamage(id, info, t, me, fighter, foe.crowded);
      return damage ? Math.min(100, perTurn(damage, info, t)) * (hitsPartner(id, foe) ? PARTNER_COST : 1) * (COSTLY.has(id) ? 0.4 : t?.selfDrop || t?.recoil ? 0.92 : 1) : 0;
    }));
  }
  const total = (ids: string[]) => foes.reduce((sum, _, i) => sum + Math.max(0, ...ids.map((id) => values.get(id)?.[i] ?? 0)), 0);

  // The set's main support move is what makes the role work, so it stays.
  const support = build.moves.filter((m) => m.kind).map((m) => m.id).slice(0, 1);
  const ability = build.ability?.id ?? '';
  const typeOf = (id: string) => (builds.traits[id]?.kind ? id : getAttackType(battle.moves[id], ability));
  const picked: string[] = [];
  while (picked.length < 4 - support.length) {
    let next: string | null = null;
    let nextTotal = total(picked) + 1; // a move must add something
    for (const id of values.keys()) {
      if (picked.some((p) => typeOf(p) === typeOf(id))) continue;
      const sum = total([...picked, id]) + (own.has(id) ? 1 : 0);
      if (sum > nextTotal) [next, nextTotal] = [id, sum];
    }
    if (!next) break;
    picked.push(next);
  }
  // Spare slots keep the set's own moves, those of a new type first.
  const pickedTypes = new Set(picked.map(typeOf));
  const spare = [...current].sort((a, b) => Number(pickedTypes.has(typeOf(a))) - Number(pickedTypes.has(typeOf(b))));
  const ids = [...new Set([...picked, ...support, ...spare])].slice(0, 4);
  if (total(ids) < total(current) * 1.05 + 1) return build;

  // The set's Tera type was chosen for the moves it had.
  return { ...finishBuild(build.set, build.borrowedFrom, build.adapted, ids, ability, learnable, input), tera: undefined };
}
