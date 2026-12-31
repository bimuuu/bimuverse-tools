import type { FossilRecipe, FossilsData, FossilSite, PokemonType, SpawnEntry } from '../types';

export const FOSSIL_KINDS: FossilRecipe['kind'][] = ['single', 'pair', 'special'];

/** One card: a Pokémon with its recipes. Only Mewtwo has two, the second for a shiny one. */
export interface FossilRow {
  entry: SpawnEntry;
  recipes: FossilRecipe[];
}

export function getFossilRows(data: FossilsData, spawns: SpawnEntry[]): FossilRow[] {
  const rows = new Map<number, FossilRow>();
  for (const recipe of data.pokemon) {
    const row = rows.get(recipe.dexId);
    if (row) row.recipes.push(recipe);
    else rows.set(recipe.dexId, { entry: spawns.find((s) => s.dexId === recipe.dexId)!, recipes: [recipe] });
  }
  return [...rows.values()];
}

/** Nearly all of them are of the Rock type, so the other type gives the colour. */
export const getColorType = ({ types }: SpawnEntry): PokemonType => types.find((type) => type !== 'rock') ?? types[0] ?? 'normal';

/** Fossils one can start from: those that are dug up, then what the special Pokémon need. */
export const getStarts = (data: FossilsData): string[] => [
  ...data.fossils,
  ...new Set(data.pokemon.filter((p) => p.kind === 'special').map((p) => p.items[0]).filter((id) => !data.fossils.includes(id))),
];

/** The chosen fossils as they stand in the address: "helix_fossil.dome_fossil". */
export const readOwned = (data: FossilsData, text: string): string[] => {
  const names = text.split('.');
  return getStarts(data).filter((id) => names.includes(id.split(':')[1]));
};
export const writeOwned = (ids: string[]): string => ids.map((id) => id.split(':')[1]).join('.');

/** Dig sites that always hold the fossil, surest first. */
export const getSureSites = (data: FossilsData, fossil: string): { site: FossilSite; chance: number }[] =>
  Object.values(data.sites)
    .flatMap((site) => {
      const found = site.sure.find(([id]) => id === fossil);
      return found ? [{ site, chance: found[1] }] : [];
    })
    .sort((a, b) => b.chance - a.chance);

/** Other lands where a dig site may hold it on top of its own fossil. */
export function getOtherPlaces(data: FossilsData, fossil: string): FossilSite['place'][] {
  const known = new Set(getSureSites(data, fossil).map(({ site }) => site.place.en));
  const places = Object.values(data.sites).flatMap((site) => (site.maybe.includes(fossil) && !known.has(site.place.en) ? [site.place] : []));
  return places.filter((place, i) => places.findIndex((p) => p.en === place.en) === i);
}
