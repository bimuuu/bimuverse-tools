import type { Language, LegendaryData, LegendaryEntry, LegendaryRegion, LegendaryWay, SpawnEntry, SummonAgain } from '../types';
import type { Translations } from '../i18n/translations';
import { getPokemonCategories } from './pokemonCategories';

export const LEGENDARY_WAYS: LegendaryWay[] = ['summon', 'place', 'wild', 'other'];
export const LEGENDARY_REGIONS: LegendaryRegion[] = ['kanto', 'johto', 'hoenn', 'sinnoh'];

export const WAY_STYLES: Record<LegendaryWay, string> = {
  summon: 'border-fuchsia-500/50 bg-fuchsia-500/15 text-fuchsia-200',
  place: 'border-amber-500/50 bg-amber-500/15 text-amber-200',
  wild: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200',
  other: 'border-sky-500/50 bg-sky-500/15 text-sky-200',
};

export const AGAIN_STYLES: Record<SummonAgain, string> = {
  same: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200',
  item: 'border-amber-500/50 bg-amber-500/15 text-amber-200',
  new: 'border-rose-500/50 bg-rose-500/15 text-rose-200',
};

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
