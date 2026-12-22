import type { EvolutionDataset, EvolutionNode } from '../types';

export function toSpeciesSlug(name: string): string {
  return String(name || '')
    .toLowerCase()
    .replace(/♀/g, '-f')
    .replace(/♂/g, '-m')
    .replace(/é/g, 'e')
    .replace(/['’.]/g, '')
    .replace(/[:\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getEvolutionChain(
  dataset: EvolutionDataset,
  name: string,
  dexId?: number | null
): EvolutionNode | null {
  const { chains, speciesToChain } = dataset;
  const slug = toSpeciesSlug(name);

  let chainId =
    (dexId ? speciesToChain[`#${dexId}`] : undefined) ??
    speciesToChain[slug] ??
    speciesToChain[slug.split('-')[0]];

  if (!chainId) return null;
  return chains[String(chainId)] || null;
}

export function hasEvolution(root: EvolutionNode | null): boolean {
  return Boolean(root && root.evolvesTo && root.evolvesTo.length > 0);
}

/**
 * Returns the compact linear path for a Pokémon (e.g. Gible -> Gabite -> Garchomp).
 * For branching evolutions (like Eevee), returns the path containing the target
 * Pokémon; if target is the root with many branches, returns root + first stage branches.
 */
export function getCompactEvolutionPath(
  root: EvolutionNode,
  currentName: string
): EvolutionNode[] {
  const targetSlug = toSpeciesSlug(currentName);
  const baseSlug = targetSlug.split('-')[0];

  function matches(node: EvolutionNode): boolean {
    return node.slug === targetSlug || node.slug === baseSlug;
  }

  function findPath(node: EvolutionNode, trail: EvolutionNode[]): EvolutionNode[] | null {
    const next = [...trail, node];
    if (matches(node)) return next;
    for (const child of node.evolvesTo) {
      const found = findPath(child, next);
      if (found) return found;
    }
    return null;
  }

  // If the current Pokemon is not the root, show ancestors + current + first child chain
  const pathToCurrent = findPath(root, []);
  if (pathToCurrent && pathToCurrent.length > 0) {
    const last = pathToCurrent[pathToCurrent.length - 1];
    const extended = [...pathToCurrent];
    let cursor = last;
    while (cursor.evolvesTo.length === 1) {
      cursor = cursor.evolvesTo[0];
      extended.push(cursor);
    }
    return extended;
  }

  // Fallback linear chain following first child
  const linear: EvolutionNode[] = [root];
  let curr = root;
  while (curr.evolvesTo.length > 0) {
    curr = curr.evolvesTo[0];
    linear.push(curr);
  }
  return linear;
}
