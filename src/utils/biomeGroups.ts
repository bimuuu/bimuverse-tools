import type { BiomesData } from '../types';
import { normalizeName, squashThai } from './searchName';

/** What to search for on the Biomes page to see the biomes a group name of the Spawns page stands for, or undefined if it is no group. */
export function getGroupQuery(name: string): string | undefined {
  if (/^All .+ biomes( except .+)?$/.test(name)) return name;
  const cave = /^(?:Caves|Overworld Underground)( except .+)?$/.exec(name);
  return cave ? `All Cave biomes${cave[1] ?? ''}` : undefined;
}

/** The id of the group in a query made by `getGroupQuery`. */
export const getGroupId = (query: string): string => query.replace(/^All (.+?) biomes.*$/, '$1').toLowerCase();

export interface FoundGroup {
  id: string;
  name: string;
  th: string;
  /** Indexes in `biomes`. */
  biomes: Set<number>;
  /** Names of what was left out. */
  except: string[];
}

/** "Forest", "forests" and "hills" / "hill" are the same group. */
const toKey = (name: string) => normalizeName(name).replace(/s$/, '');

/** The group and biomes of "All Forest biomes except Dark Forest", or null if the text names no group. */
export function findGroup(data: BiomesData, text: string): FoundGroup | null {
  const thai = squashThai(text);
  const byThai = data.groups.find((g) => squashThai(g.th) === thai);
  if (byThai) return { ...byThai, biomes: new Set(byThai.biomes), except: [] };
  const parts = /^(all\s+)?(.+?)(\s+biomes?)?(?:\s+except\b\s*(.*))?$/i.exec(text.trim());
  if (!parts || !(parts[1] || parts[3])) return null;
  const find = (name: string) => data.groups.find((g) => toKey(g.id) === toKey(name));
  const group = find(parts[2]);
  if (!group) return null;
  const biomes = new Set(group.biomes);
  const except: string[] = [];
  for (const name of (parts[4] ?? '').split(',').map((s) => s.trim()).filter(Boolean)) {
    const other = /\sbiomes?$/i.test(name) ? find(name.replace(/\s+biomes?$/i, '')) : undefined;
    const out = other?.biomes ?? data.biomes.flatMap((b, i) => (normalizeName(b.name) === normalizeName(name) ? [i] : []));
    for (const index of out) biomes.delete(index);
    if (out.length) except.push(other?.name.replace(/^All /, '') ?? data.biomes[out[0]].name);
  }
  return { ...group, biomes, except };
}
