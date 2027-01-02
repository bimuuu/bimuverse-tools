import data from '../data/cards.json';
import type { ItemRecipe } from '../types';

// The Cobblemon Cards add-on. Chances and recipes come from scripts/build-cards.mjs, the rest here from the code of the mod (2.1.0).

const MOD = 'cobblemon-cards:';
export const { chances: CARD_CHANCES } = data;
export const cardItem = (name: keyof typeof data.names): string => MOD + name;

export const CARD_RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'] as const;
export type CardRarity = (typeof CARD_RARITIES)[number];

export const CARD_SOURCES = ['drop', 'trainer', 'chest', 'raid', 'gacha'] as const;
export type CardSource = (typeof CARD_SOURCES)[number];

/** What the five cards of a pack are: how many, and the chance of each rarity (BoosterPackItem, BoosterLootTable). */
export const PACK_CARDS: { count: number; odds: [CardRarity, number][] }[] = [
  { count: 3, odds: [['common', 100]] },
  { count: 1, odds: [['uncommon', 100]] },
  { count: 1, odds: [['rare', 80], ['epic', 15], ['legendary', 5]] },
];

/** What the Card Recycler gives for a card that is not shiny, and the dust that makes a card of that rarity. */
export const CARD_DUST: Record<CardRarity, { gives: string; costs: number }> = {
  common: { gives: '1', costs: 0 },
  uncommon: { gives: '5', costs: 10 },
  rare: { gives: '6–8', costs: 50 },
  epic: { gives: '8–10', costs: 200 },
  legendary: { gives: '13–15', costs: 500 },
  mythic: { gives: '18', costs: 1000 },
};

export const CARD_GUIDES = ['binder', 'grade', 'recycle', 'make', 'show'] as const;
export type CardGuideId = (typeof CARD_GUIDES)[number];

const recipesOf = (...names: (keyof typeof data.recipes)[]) => names.map((name) => ({ item: cardItem(name), recipe: data.recipes[name] as unknown as ItemRecipe }));
export const CARD_RECIPES: Record<CardGuideId, { item: string; recipe: ItemRecipe }[]> = {
  binder: recipesOf('leather_binder', 'iron_binder', 'gold_binder', 'diamond_binder'),
  grade: recipesOf('grading_station', 'card_restorer'),
  recycle: recipesOf('card_recycler', 'card_dust_pouch', 'card_dust_sack'),
  make: recipesOf('card_structure_disk', 'instant_dex'),
  show: recipesOf('master_album', 'card_cabinet', 'card_dex', 'holo_projector'),
};

/** Names in the game, which the Item finder does not have. */
export const CARD_ITEMS: Record<string, { name: string }> = Object.fromEntries(Object.entries(data.names).map(([id, name]) => [MOD + id, { name }]));
