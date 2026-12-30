import type { DropRow, DropsData, DropTableEntry, Learnset, PastureJob, PokemonDetailForm, SpawnEntry } from '../types';
import { PASTURE_JOBS } from '../i18n/pastureJobs';

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export type DropGroup = 'evolution' | 'berry' | 'cobblemon' | 'minecraft';
export const DROP_GROUPS: DropGroup[] = ['evolution', 'berry', 'cobblemon', 'minecraft'];
export type DropWay = 'pasture' | 'defeat' | 'job';
export const DROP_WAYS: DropWay[] = ['pasture', 'defeat', 'job'];

/** Tables that apply to a form: its own (or the normal one), then places and forms with other drops. */
export function getDropTables(data: DropsData, dexId: number, label: string | undefined, forms: PokemonDetailForm[]): DropTableEntry[] {
  const tables = data.pokemon[dexId] ?? [];
  const main = tables.find((t) => t.form && t.form === label) ?? tables[0];
  if (!main) return [];
  const listed = (t: DropTableEntry) => forms.some((f) => f.label === t.form);
  return [main, ...tables.filter((t) => t !== main && t.rows.length > 0 && (t.place || (t.form && !label && !listed(t))))];
}

/** Items per hour one Pokémon gives in a pasture, before the friendship bonus. Null when the item never drops there. */
export const getPastureRate = (data: DropsData, [item, , , , average]: DropRow): number | null =>
  data.items[item].noPasture ? null : average * data.pasture.perHour;

/** Few digits, and never 0 for something that can happen. */
export function formatAmount(n: number): string {
  if (n < 0.01) return '<0.01';
  return String(n >= 10 ? Math.round(n) : Number(n.toFixed(n < 0.1 ? 2 : 1)));
}
export const formatChance = (chance: number) => {
  const percent = chance * 100;
  if (percent > 99.95) return '100%';
  return `${percent < 0.1 ? '<0.1' : percent >= 10 ? Math.round(percent) : Number(percent.toFixed(1))}%`;
};
export const formatRange = (min: number, max: number) => (min === max ? String(min) : `${min}–${max}`);

export interface JobGroup {
  text: (typeof PASTURE_JOBS)[number];
  jobs: PastureJob[];
}
export const getJobGroups = (data: DropsData): JobGroup[] =>
  PASTURE_JOBS.map((text) => ({ text, jobs: data.jobs.filter((j) => text.ids.includes(j.id)) })).filter((g) => g.jobs.length > 0);

/** Jobs a form can do. Moves and abilities count when it can have them. */
export function getJobsFor(data: DropsData, name: string, form: PokemonDetailForm, learnset: Learnset | undefined): JobGroup[] {
  const moves = new Set([
    ...(learnset?.level.map(([, id]) => id) ?? []),
    ...Object.entries(learnset ?? {}).flatMap(([key, list]) => (key === 'level' ? [] : (list as string[]))),
  ]);
  const abilities = [...form.abilities, ...form.hidden];
  const suits = ({ needs }: PastureJob) =>
    (!needs.types || needs.types.some((x) => form.types.includes(x))) &&
      (!needs.moves || needs.moves.some((m) => moves.has(m))) &&
      (!needs.abilities || needs.abilities.some((a) => abilities.includes(a))) &&
      (!needs.species || needs.species.includes(norm(name)));
  // Name only the moves this Pokémon can learn.
  const narrow = (job: PastureJob): PastureJob =>
    job.needs.moves ? { ...job, needs: { ...job.needs, moves: job.needs.moves.filter((m) => moves.has(m)) } } : job;
  return getJobGroups(data)
    .map((g) => ({ ...g, jobs: g.jobs.filter(suits).map(narrow) }))
    .filter((g) => g.jobs.length > 0);
}

export interface DropSource {
  pokemon: SpawnEntry;
  form?: string;
  place?: DropTableEntry['place'];
  row: DropRow;
}
export interface DropItem {
  id: string;
  name: string;
  th?: string;
  noPasture?: boolean;
  group: DropGroup;
  /** Best first. */
  sources: DropSource[];
  jobs: { group: JobGroup; job: PastureJob; row: DropRow }[];
}

const RARITY_ORDER = ['Common', 'Uncommon', 'Rare', 'Ultra-Rare', 'Legendary', 'Mythical'];
const rarityRank = (rarity: string) => (RARITY_ORDER.indexOf(rarity) + RARITY_ORDER.length + 1) % (RARITY_ORDER.length + 1);

/** The same data by item: who drops it and which jobs give it. */
export function getDropItems(data: DropsData, spawns: SpawnEntry[]): DropItem[] {
  const items = new Map<string, DropItem>(
    Object.entries(data.items).map(([id, item]) => [
      id,
      {
        id,
        name: item.name,
        th: item.th,
        noPasture: item.noPasture,
        group: item.evolution ? 'evolution' : id.endsWith('_berry') ? 'berry' : id.startsWith('minecraft:') ? 'minecraft' : 'cobblemon',
        sources: [],
        jobs: [],
      },
    ]),
  );
  for (const pokemon of spawns)
    for (const { form, place, rows } of data.pokemon[pokemon.dexId ?? 0] ?? [])
      for (const row of rows) items.get(row[0])!.sources.push({ pokemon, form, place, row });
  for (const group of getJobGroups(data)) for (const job of group.jobs) for (const row of job.loot ?? []) items.get(row[0])!.jobs.push({ group, job, row });
  for (const item of items.values()) {
    item.sources.sort((a, b) => b.row[4] - a.row[4] || rarityRank(a.pokemon.rarity) - rarityRank(b.pokemon.rarity));
  }
  return [...items.values()].sort((a, b) => a.name.localeCompare(b.name));
}
