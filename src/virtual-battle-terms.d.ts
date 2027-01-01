/** The names in data/battle_terms_th.json without the Thai texts, joined by spaces, cut out by vite.config.ts. */
declare module 'virtual:battle-term-names' {
  const names: Record<'move' | 'item' | 'ability', string>;
  export default names;
}
