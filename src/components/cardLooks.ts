import { BatteryCharging, Box, Bug, Cherry, Circle, CircleDot, Cog, Coins, Compass, CookingPot, Crown, Disc3, Droplet, Dumbbell, Eye, Feather, Fish, Flame, FlaskConical, Gem, Ghost, GitBranch, Heart, Leaf, Moon, Mountain, Origami, Package, PawPrint, Pill, Shield, Shovel, Snowflake, Sparkles, Store, Swords, TrendingDown, Utensils, Waves, Zap, type LucideIcon } from 'lucide-react';
import type { BerryUse, ItemGroup, PlaceArea, PokemonType } from '../types';
import type { MoneyWayId } from '../utils/money';
import type { FoodOption } from '../utils/spawnFood';

/** Colours of a card: its frame, top band, icon tile and big symbol. */
export interface CardLook {
  frame: string;
  band: string;
  tile: string;
  mark: string;
}

export const AREA_LOOKS: Record<PlaceArea, CardLook> = {
  plains: { frame: 'border-lime-400/50 hover:border-lime-300', band: 'from-lime-500/55 to-lime-500/15', tile: 'bg-lime-300', mark: 'text-lime-200' },
  forest: { frame: 'border-emerald-500/50 hover:border-emerald-300', band: 'from-emerald-600/70 to-emerald-600/20', tile: 'bg-emerald-400', mark: 'text-emerald-200' },
  desert: { frame: 'border-amber-400/50 hover:border-amber-300', band: 'from-amber-500/60 to-amber-500/15', tile: 'bg-amber-300', mark: 'text-amber-200' },
  snow: { frame: 'border-cyan-200/50 hover:border-cyan-100', band: 'from-cyan-200/50 to-cyan-200/15', tile: 'bg-cyan-100', mark: 'text-cyan-100' },
  mountain: { frame: 'border-stone-400/50 hover:border-stone-200', band: 'from-stone-400/55 to-stone-400/15', tile: 'bg-stone-300', mark: 'text-stone-200' },
  ocean: { frame: 'border-blue-400/50 hover:border-blue-300', band: 'from-blue-600/75 to-blue-600/20', tile: 'bg-blue-400', mark: 'text-blue-200' },
  cave: { frame: 'border-orange-500/50 hover:border-orange-300', band: 'from-orange-700/75 to-orange-700/20', tile: 'bg-orange-400', mark: 'text-orange-200' },
  nether: { frame: 'border-red-500/50 hover:border-red-300', band: 'from-red-700/80 to-red-700/20', tile: 'bg-red-400', mark: 'text-red-200' },
  end: { frame: 'border-violet-400/50 hover:border-violet-300', band: 'from-violet-600/70 to-violet-600/20', tile: 'bg-violet-300', mark: 'text-violet-200' },
};

/** The hues match the type badges. `solid` is a strong ground with lettering in a near-white of the same hue. */
export const TYPE_LOOKS: Record<PokemonType, CardLook & { icon: LucideIcon; solid: string }> = {
  normal: { icon: Circle, frame: 'border-stone-400/50 hover:border-stone-200', band: 'from-stone-500/65 to-stone-500/20', tile: 'bg-stone-300', mark: 'text-stone-200', solid: 'bg-stone-600 text-stone-50 ring-stone-300' },
  fire: { icon: Flame, frame: 'border-orange-500/50 hover:border-orange-300', band: 'from-orange-600/75 to-orange-600/20', tile: 'bg-orange-400', mark: 'text-orange-200', solid: 'bg-orange-700 text-orange-50 ring-orange-300' },
  water: { icon: Droplet, frame: 'border-sky-500/50 hover:border-sky-300', band: 'from-sky-600/75 to-sky-600/20', tile: 'bg-sky-400', mark: 'text-sky-200', solid: 'bg-sky-700 text-sky-50 ring-sky-300' },
  electric: { icon: Zap, frame: 'border-yellow-400/50 hover:border-yellow-300', band: 'from-yellow-500/60 to-yellow-500/15', tile: 'bg-yellow-300', mark: 'text-yellow-200', solid: 'bg-yellow-700 text-yellow-50 ring-yellow-300' },
  grass: { icon: Leaf, frame: 'border-emerald-500/50 hover:border-emerald-300', band: 'from-emerald-600/70 to-emerald-600/20', tile: 'bg-emerald-400', mark: 'text-emerald-200', solid: 'bg-emerald-700 text-emerald-50 ring-emerald-300' },
  ice: { icon: Snowflake, frame: 'border-cyan-300/50 hover:border-cyan-200', band: 'from-cyan-300/50 to-cyan-300/15', tile: 'bg-cyan-200', mark: 'text-cyan-100', solid: 'bg-cyan-700 text-cyan-50 ring-cyan-200' },
  fighting: { icon: Dumbbell, frame: 'border-red-500/50 hover:border-red-300', band: 'from-red-700/80 to-red-700/20', tile: 'bg-red-400', mark: 'text-red-200', solid: 'bg-red-700 text-red-50 ring-red-300' },
  poison: { icon: FlaskConical, frame: 'border-purple-500/50 hover:border-purple-300', band: 'from-purple-600/75 to-purple-600/20', tile: 'bg-purple-400', mark: 'text-purple-200', solid: 'bg-purple-700 text-purple-50 ring-purple-300' },
  ground: { icon: Shovel, frame: 'border-amber-600/50 hover:border-amber-400', band: 'from-amber-700/80 to-amber-700/20', tile: 'bg-amber-500', mark: 'text-amber-200', solid: 'bg-amber-800 text-amber-50 ring-amber-400' },
  flying: { icon: Feather, frame: 'border-indigo-300/50 hover:border-indigo-200', band: 'from-indigo-400/60 to-indigo-400/15', tile: 'bg-indigo-300', mark: 'text-indigo-100', solid: 'bg-indigo-600 text-indigo-50 ring-indigo-200' },
  psychic: { icon: Eye, frame: 'border-pink-500/50 hover:border-pink-300', band: 'from-pink-600/75 to-pink-600/20', tile: 'bg-pink-400', mark: 'text-pink-200', solid: 'bg-pink-700 text-pink-50 ring-pink-300' },
  bug: { icon: Bug, frame: 'border-lime-500/50 hover:border-lime-300', band: 'from-lime-600/65 to-lime-600/15', tile: 'bg-lime-400', mark: 'text-lime-200', solid: 'bg-lime-700 text-lime-50 ring-lime-300' },
  rock: { icon: Mountain, frame: 'border-yellow-700/50 hover:border-yellow-500', band: 'from-yellow-800/85 to-yellow-800/25', tile: 'bg-yellow-600', mark: 'text-yellow-200', solid: 'bg-yellow-800 text-yellow-50 ring-yellow-500' },
  ghost: { icon: Ghost, frame: 'border-violet-500/50 hover:border-violet-300', band: 'from-violet-700/85 to-violet-700/25', tile: 'bg-violet-400', mark: 'text-violet-200', solid: 'bg-violet-700 text-violet-50 ring-violet-300' },
  dragon: { icon: Origami, frame: 'border-indigo-500/50 hover:border-indigo-300', band: 'from-indigo-700/90 to-indigo-700/25', tile: 'bg-indigo-400', mark: 'text-indigo-200', solid: 'bg-indigo-800 text-indigo-50 ring-indigo-300' },
  dark: { icon: Moon, frame: 'border-zinc-500/50 hover:border-zinc-300', band: 'from-zinc-600/75 to-zinc-600/20', tile: 'bg-zinc-400', mark: 'text-zinc-200', solid: 'bg-zinc-600 text-zinc-50 ring-zinc-300' },
  steel: { icon: Cog, frame: 'border-slate-400/50 hover:border-slate-200', band: 'from-slate-400/60 to-slate-400/15', tile: 'bg-slate-300', mark: 'text-slate-100', solid: 'bg-slate-500 text-slate-50 ring-slate-200' },
  fairy: { icon: Sparkles, frame: 'border-rose-300/50 hover:border-rose-200', band: 'from-rose-400/60 to-rose-400/15', tile: 'bg-rose-300', mark: 'text-rose-100', solid: 'bg-fuchsia-600 text-rose-50 ring-rose-200' },
};

/** Badge of how rare a Pokémon is. */
export const RARITY_STYLES: Record<string, string> = {
  Common: 'border-slate-600/60 bg-slate-700/40 text-slate-200',
  Uncommon: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  Rare: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  'Ultra-Rare': 'border-amber-500/50 bg-amber-500/15 text-amber-300',
  Legendary: 'border-fuchsia-500/50 bg-fuchsia-500/15 text-fuchsia-300',
  Mythical: 'border-rose-500/50 bg-rose-500/15 text-rose-300',
  Unknown: 'border-slate-700 bg-slate-800/60 text-slate-400',
};

export const BERRY_LOOKS: Record<BerryUse, CardLook & { icon: LucideIcon }> = {
  heal: { icon: Heart, frame: 'border-rose-400/50 hover:border-rose-300', band: 'from-rose-500/65 to-rose-500/15', tile: 'bg-rose-300', mark: 'text-rose-200' },
  status: { icon: Pill, frame: 'border-emerald-500/50 hover:border-emerald-300', band: 'from-emerald-600/70 to-emerald-600/20', tile: 'bg-emerald-400', mark: 'text-emerald-200' },
  pp: { icon: BatteryCharging, frame: 'border-sky-500/50 hover:border-sky-300', band: 'from-sky-600/75 to-sky-600/20', tile: 'bg-sky-400', mark: 'text-sky-200' },
  resist: { icon: Shield, frame: 'border-indigo-400/50 hover:border-indigo-300', band: 'from-indigo-500/70 to-indigo-500/20', tile: 'bg-indigo-300', mark: 'text-indigo-200' },
  battle: { icon: Swords, frame: 'border-orange-500/50 hover:border-orange-300', band: 'from-orange-600/75 to-orange-600/20', tile: 'bg-orange-400', mark: 'text-orange-200' },
  ev: { icon: TrendingDown, frame: 'border-fuchsia-500/50 hover:border-fuchsia-300', band: 'from-fuchsia-600/70 to-fuchsia-600/20', tile: 'bg-fuchsia-400', mark: 'text-fuchsia-200' },
  cook: { icon: CookingPot, frame: 'border-amber-400/50 hover:border-amber-300', band: 'from-amber-500/60 to-amber-500/15', tile: 'bg-amber-300', mark: 'text-amber-200' },
};

/** One hue for each category of the item finder. */
export const ITEM_LOOKS: Record<ItemGroup, CardLook & { icon: LucideIcon }> = {
  battle: { ...TYPE_LOOKS.fire, icon: Swords },
  evolution: { ...TYPE_LOOKS.ice, icon: GitBranch },
  ball: { ...TYPE_LOOKS.fighting, icon: CircleDot },
  care: { ...TYPE_LOOKS.grass, icon: Pill },
  berry: { ...TYPE_LOOKS.fairy, icon: Cherry },
  legendary: { ...TYPE_LOOKS.electric, icon: Crown },
  forms: { ...TYPE_LOOKS.poison, icon: Sparkles },
  tm: { ...TYPE_LOOKS.dragon, icon: Disc3 },
  food: { ...TYPE_LOOKS.psychic, icon: Utensils },
  other: { ...TYPE_LOOKS.steel, icon: Package },
  minecraft: { ...TYPE_LOOKS.bug, icon: Box },
};

/** By how the food is used. */
export const FOOD_LOOKS: Record<FoodOption['way'], CardLook & { icon: LucideIcon }> = {
  meal: { ...TYPE_LOOKS.fire, icon: Utensils },
  snack: { ...TYPE_LOOKS.psychic, icon: CookingPot },
  bait: { ...TYPE_LOOKS.water, icon: Fish },
};

export const MONEY_LOOKS: Record<MoneyWayId, CardLook & { icon: LucideIcon }> = {
  wild: { ...TYPE_LOOKS.bug, icon: PawPrint },
  raidsLow: { ...TYPE_LOOKS.psychic, icon: Gem },
  emeralds: { ...TYPE_LOOKS.grass, icon: Store },
  gyms: { ...TYPE_LOOKS.fire, icon: Swords },
  ppUp: { ...TYPE_LOOKS.dragon, icon: FlaskConical },
  raidsMid: { ...TYPE_LOOKS.psychic, icon: Gem },
  champions: { ...TYPE_LOOKS.electric, icon: Crown },
  gimmighoul: { ...TYPE_LOOKS.ground, icon: Coins },
  raidsHigh: { ...TYPE_LOOKS.psychic, icon: Gem },
  expeditions: { ...TYPE_LOOKS.ice, icon: Compass },
  dive: { ...TYPE_LOOKS.water, icon: Waves },
};
