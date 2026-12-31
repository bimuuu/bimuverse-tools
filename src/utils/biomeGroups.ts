import type { BiomesData } from '../types';
import { normalizeName, squashThai } from './searchName';

/** What to search for on the Biomes page to see the biomes a group name of the Spawns page stands for, or undefined if it is no group. */
export function getGroupQuery(name: string): string | undefined {
  if (/^All .+ biomes( except .+)?$/.test(name)) return name;
  const cave = /^(?:Caves|Overworld Underground)( except .+)?$/.exec(name);
  return cave ? `All Cave biomes${cave[1] ?? ''}` : undefined;
}

/** "Forest", "forests" and "hills" / "hill" are the same group. */
const toKey = (name: string) => normalizeName(name).replace(/s$/, '');

/** The biomes (index in `biomes`) of "All Forest biomes except Dark Forest", or null if the text names no group. */
export function findGroup(data: BiomesData, text: string): Set<number> | null {
  const thai = squashThai(text);
  const byThai = data.groups.find((g) => squashThai(g.th) === thai);
  if (byThai) return new Set(byThai.biomes);
  const parts = /^(all\s+)?(.+?)(\s+biomes?)?(?:\s+except\b\s*(.*))?$/i.exec(text.trim());
  if (!parts || !(parts[1] || parts[3])) return null;
  const find = (name: string) => data.groups.find((g) => toKey(g.id) === toKey(name));
  const group = find(parts[2]);
  if (!group) return null;
  const found = new Set(group.biomes);
  for (const name of (parts[4] ?? '').split(',').map((s) => s.trim()).filter(Boolean)) {
    const other = /\sbiomes?$/i.test(name) ? find(name.replace(/\s+biomes?$/i, '')) : undefined;
    const out = other?.biomes ?? data.biomes.flatMap((b, i) => (normalizeName(b.name) === normalizeName(name) ? [i] : []));
    for (const index of out) found.delete(index);
  }
  return found;
}
