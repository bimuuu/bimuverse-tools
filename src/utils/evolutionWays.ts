import type { EvolutionData, EvolutionNeed, EvolutionSelection, EvolutionStep, EvolutionTarget, EvolutionWay, Language } from '../types';
import type { Translations } from '../i18n/translations';

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Biomes named in a short text; more are counted. */
const FEW_BIOMES = 3;

export const isSame = (a: EvolutionTarget, b: EvolutionTarget) => a[0] === b[0] && a[1] === b[1];

export interface WayTexts {
  data: EvolutionData;
  nameOf: (dexId: number, form?: string) => string;
  lang: Language;
  t: Translations;
}

export const getBiomeNames = (data: EvolutionData, set: number, lang: Language) =>
  data.biomeSets[set].map((i) => (lang === 'th' && data.biomes[i].th) || data.biomes[i].name);

function shortBiomes(data: EvolutionData, set: number, lang: Language, t: Translations): string {
  const names = getBiomeNames(data, set, lang);
  const extra = names.length - FEW_BIOMES;
  return names.slice(0, FEW_BIOMES).join(', ') + (extra > 0 ? t.evolution.moreBiomes(extra) : '');
}

function describeNeed(need: EvolutionNeed, { data, nameOf, lang, t }: WayTexts): string {
  const n = t.evolution.needs;
  switch (need[0]) {
    case 'friendship':
      return n.friendship(need[1]);
    case 'time':
      return n.time[need[1]];
    case 'biomes':
      return n.biomes(shortBiomes(data, need[1], lang, t));
    case 'notBiomes':
      return n.notBiomes(shortBiomes(data, need[1], lang, t));
    case 'move':
      return n.move(data.moves[need[1]], t.evolution.learned(need[2]));
    case 'use':
      return n.use(data.moves[need[1]], need[2], t.evolution.learned(need[3]));
    case 'moveType':
      return n.moveType(t.typeNames[need[1]]);
    case 'stats':
      return `${t.statLabels[need[1]]} ${need[2]} ${t.statLabels[need[3]]}`;
    case 'party':
      return n.party(nameOf(need[1]));
    case 'partyType':
      return n.partyType(t.typeNames[need[1]]);
    case 'defeat':
      return n.defeat(need[1], nameOf(need[2]));
    case 'gender':
      return n.gender[need[1]];
    case 'nature':
      return n.nature(need.slice(1).map(capital).join(', '));
    case 'nickname':
      return n.nickname(need.slice(1).join(t.evolution.or));
    case 'crits':
    case 'recoil':
    case 'damage':
    case 'walk':
    case 'coins':
    case 'netherite':
      return n[need[0]](need[1].toLocaleString('en'));
    default:
      return n[need[0]];
  }
}

/** What to do for one way, as short phrases. */
export function describeWay(way: EvolutionWay, texts: WayTexts): string[] {
  const { data, nameOf, t } = texts;
  const e = t.evolution;
  const item = (id: string) => data.items[id].name;
  return [
    ...(way.by === 'item' ? [e.useItem(item(way.item!))] : []),
    ...(way.by === 'trade' ? [way.with ? e.tradeWith(nameOf(way.with)) : e.useItem(item(data.linkCable))] : []),
    ...(way.level ? [t.evolution.level(way.level)] : []),
    ...(way.hold ? [e.hold(item(way.hold))] : []),
    ...(way.needs ?? []).map((need) => describeNeed(need, texts)),
  ];
}

/** Items of a step worth a guide, the one to use first. */
export function getStepItems(data: EvolutionData, step: EvolutionStep): string[] {
  const ids = step.ways.flatMap((w) => [
    ...(w.item ? [w.item] : []),
    ...(w.by === 'trade' && !w.with ? [data.linkCable] : []),
    ...(w.hold ? [w.hold] : []),
    ...(w.needs?.some(([kind]) => kind === 'coins') ? ['cobblemon:relic_coin'] : []),
  ]);
  return [...new Set(ids)];
}

const usesItem = (data: EvolutionData, step: EvolutionStep, item: string) =>
  getStepItems(data, step).includes(item) || Boolean(step.looks?.some(([, , how]) => how.hold === item));

export const getItemSteps = (data: EvolutionData, item: string) => data.steps.filter((s) => usesItem(data, s, item));

export const EVOLUTION_ITEM_GROUPS = ['stone', 'use', 'hold'] as const;
export type EvolutionItemGroup = (typeof EVOLUTION_ITEM_GROUPS)[number];
export interface EvolutionItem {
  id: string;
  /** What one does with it. */
  group: EvolutionItemGroup;
  steps: EvolutionStep[];
}

function getItemGroup(id: string, steps: EvolutionStep[]): EvolutionItemGroup {
  if (steps.some((s) => s.ways.some((w) => w.hold === id) || s.looks?.some(([, , how]) => how.hold === id))) return 'hold';
  return id.endsWith('_stone') ? 'stone' : 'use';
}

/** Items one can start from, those with the most uses first. */
export function getEvolutionItems(data: EvolutionData): EvolutionItem[] {
  return Object.keys(data.items)
    .filter((id) => id.startsWith('cobblemon:'))
    .map((id) => ({ id, steps: getItemSteps(data, id) }))
    .filter(({ steps }) => steps.length)
    .map(({ id, steps }) => ({ id, steps, group: getItemGroup(id, steps) }))
    .sort((a, b) => b.steps.length - a.steps.length || data.items[a.id].name.localeCompare(data.items[b.id].name));
}

/** All steps of a family, from the first stage on; each regional line stays together. */
export function getFamilySteps(data: EvolutionData, dexId: number): EvolutionStep[] {
  const family = new Set([dexId]);
  for (let size = 0; size !== family.size; ) {
    size = family.size;
    for (const { from, to } of data.steps) if (family.has(from[0]) || family.has(to[0])) family.add(from[0]).add(to[0]);
  }
  const steps = data.steps.filter((s) => family.has(s.from[0]));
  const ordered = new Set<EvolutionStep>();
  const follow = (from: EvolutionTarget) => {
    const next = steps.filter((s) => isSame(s.from, from) && !ordered.has(s));
    next.forEach((s) => ordered.add(s));
    next.forEach((s) => follow(s.to));
  };
  steps
    .filter((s) => !steps.some((x) => isSame(x.to, s.from)))
    .sort((a, b) => Number(Boolean(a.from[1])) - Number(Boolean(b.from[1])))
    .forEach((s) => follow(s.from));
  return [...ordered];
}

/** The stages of a family, from its steps in order; one entry for each regional line. */
export function getFamilyLines(steps: EvolutionStep[]): EvolutionTarget[][][] {
  const roots = steps.map((s) => s.from).filter((from, i, all) => !steps.some((s) => isSame(s.to, from)) && all.findIndex((x) => isSame(x, from)) === i);
  return roots.map((root) => {
    const stages = [[root]];
    const seen = [root];
    for (;;) {
      const next: EvolutionTarget[] = [];
      for (const from of stages[stages.length - 1])
        for (const { from: f, to } of steps)
          if (isSame(f, from) && !seen.some((x) => isSame(x, to))) {
            seen.push(to);
            next.push(to);
          }
      if (!next.length) return stages;
      stages.push(next);
    }
  });
}

export function readEvolution(params: URLSearchParams): EvolutionSelection {
  if (params.get('tab') !== 'evolution') return { view: 'pokemon' };
  const item = params.get('item') ?? undefined;
  return { view: item || params.get('view') === 'items' ? 'items' : 'pokemon', dexId: Number(params.get('pokemon')) || undefined, item };
}

export function writeEvolution(params: URLSearchParams, { view, dexId, item }: EvolutionSelection): void {
  if (view === 'items') {
    if (item) params.set('item', item);
    else params.set('view', 'items');
  } else if (dexId) params.set('pokemon', String(dexId));
}

const LOOK_NAMES: Record<string, string> = { darkoak: 'Dark Oak', 'poke-ball': 'Poké Ball' };

export function getLookName(look: string, t: Translations): string {
  const stage = /^stage(\d)$/.exec(look)?.[1];
  if (stage) return t.evolution.stage(Number(stage));
  if (look === 'full') return t.evolution.stageFull;
  return LOOK_NAMES[look] ?? look.split(/[-_]/).map(capital).join(' ');
}
