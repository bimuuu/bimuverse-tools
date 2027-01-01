import type { Language, LegendaryData, LegendaryEntry, LegendaryRegion, LegendarySpawn, LegendaryWay, SpawnEntry, SummonAgain } from '../types';
import type { Translations } from '../i18n/translations';
import { getPokemonCategories } from './pokemonCategories';

export const LEGENDARY_WAYS: LegendaryWay[] = ['summon', 'place', 'wild', 'other'];
export const LEGENDARY_REGIONS: LegendaryRegion[] = ['kanto', 'johto', 'hoenn', 'sinnoh'];

export const AGAIN_STYLES: Record<SummonAgain, string> = {
  same: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200',
  item: 'border-amber-500/50 bg-amber-500/15 text-amber-200',
  new: 'border-rose-500/50 bg-rose-500/15 text-rose-200',
};

export const AGAIN_ACCENTS = { same: 'emerald', item: 'amber', new: 'rose' } as const satisfies Record<SummonAgain, string>;

/** Those with a guide: the same Pokémon as in these four categories. */
export const hasLegendaryGuide = ({ name, dexId }: SpawnEntry): boolean =>
  getPokemonCategories(name, dexId).some((c) => c === 'legendary' || c === 'mythical' || c === 'ultra-beast' || c === 'paradox');

/** Where the ones without a structure are obtained. */
const OTHER_PLACES: Record<number, keyof Translations['legendary']['places']> = {
  150: 'machine',
  489: 'breed',
  491: 'nightmare',
  493: 'temple',
  772: 'machine',
  773: 'evolve',
  809: 'evolve',
};

export function getPlaceLabel(data: LegendaryData, entry: LegendaryEntry, lang: Language, t: Translations): string {
  if (entry.places) return entry.places.map((id) => data.structures[id].name).join(' / ');
  if (entry.wild) {
    if (entry.wild.some((w) => w.everywhere)) return t.legendary.everywhere;
    const { dim, biomes = [] } = entry.wild[0];
    return dim === 'end' ? t.legendary.dims.end : biomes.map((b) => b[lang]).join(', ');
  }
  return t.legendary.places[OTHER_PLACES[entry.dexId]];
}

/** Lowest and highest level it can come at. */
export function getLevels(entry: LegendaryEntry): [number, number] | undefined {
  if (!entry.wild) return entry.level;
  return [Math.min(...entry.wild.map((w) => w.level[0])), Math.max(...entry.wild.map((w) => w.level[1]))];
}

export const getStructureBiomes = (data: Pick<LegendaryData, 'structures'>, id: string, lang: Language, t: Translations): string => {
  const { biomes, dim } = data.structures[id];
  if (dim === 'distortion') return t.legendary.dims.distortion;
  const names = biomes.length ? biomes.map((b) => b[lang]).join(', ') : t.legendary.anyBiome;
  return `${names} (${t.legendary.dims[dim]})`;
};

/** Id of a structure on the Places page: "cobbleverse:legendary/articuno" is "articuno". */
export const getPlaceId = (structure: string): string => structure.replace(/^.*[:/]/, '').replace(/_/g, '-');

/** When and where exactly it spawns, besides the biome. */
export function getWildConditions(spawn: LegendarySpawn, data: Pick<LegendaryData, 'items'>, lang: Language, t: Translations): string[] {
  const l = t.legendary;
  const item = (id: string) => (lang === 'th' && data.items[id].th) || data.items[id].en;
  return [
    spawn.time && l.time[spawn.time],
    spawn.weather && l.weather[spawn.weather],
    spawn.sky !== undefined && (spawn.sky ? l.sky : l.noSky),
    spawn.water && l.water,
    spawn.below !== undefined && l.below(spawn.below),
    spawn.near && l.near(item(spawn.near)),
    spawn.on && l.on(item(spawn.on)),
    spawn.boost && l.boost[spawn.boost[0]](spawn.boost[1]),
  ].filter(Boolean) as string[];
}
