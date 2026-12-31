import type { HeldCard, HeldGoal, ItemFinderData, Language } from '../types';
import { squash } from './itemFinder';
import { matchPokemon } from './searchName';

export const HELD_GOALS: HeldGoal[] = ['power', 'speed', 'bulk', 'heal', 'guard', 'disrupt', 'field', 'raise'];

/** "cobblemon:life_orb" as it stands in the address. */
export const shortId = (id: string) => id.split(':').pop()!;

/** Opens on the item asked for, also by the bare name battle data uses. */
export const findHeld = (cards: HeldCard[], id: string): { card: HeldCard; at: number } | undefined => {
  for (const card of cards) {
    const at = card.items.findIndex((item) => squash(shortId(item)) === squash(shortId(id)));
    if (at >= 0) return { card, at };
  }
  return undefined;
};

export const countUsers = (card: HeldCard): number => new Set(card.who.flat().map((who) => who.join('/'))).size;

/** How well a card fits the typed text (lower is better, -1 for not at all), and which of its items was meant. */
export function matchHeld({ items }: ItemFinderData, card: HeldCard, text: string, lang: Language): { rank: number; at: number } {
  if (!text) return { rank: 0, at: 0 };
  const ranks = card.items.map((id) => matchPokemon(items[id], text));
  const hits = ranks.filter((rank) => rank >= 0);
  const own = card.name ? matchPokemon({ name: card.name, th: card.nameTh }, text) : -1;
  // Several of its items fit: the group itself was meant.
  if (hits.length) return { rank: Math.min(...hits), at: hits.length === card.items.length ? 0 : ranks.indexOf(Math.min(...hits)) };
  if (own >= 0) return { rank: own, at: 0 };
  const query = text.toLowerCase();
  // "steel" is for Metal Coat, which only its description tells.
  const at = card.items.length > 1 ? card.items.findIndex((id) => `${items[id].desc} ${items[id].descTh}`.toLowerCase().includes(query)) : -1;
  if (at >= 0) return { rank: 8, at };
  const words = [card.en, card.only ?? '', lang === 'th' || /[ก-๙]/.test(text) ? card.th : ''].join(' ').toLowerCase();
  return { rank: words.includes(query) ? 9 : -1, at: 0 };
}
