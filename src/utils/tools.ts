import type { ItemRecipe } from '../types';

/** As the modpack sets them (config/defaultoptions/keybindings.txt and the recipe viewer's own settings). */
export const KEY_GROUPS = {
  pokemon: [
    { id: 'send', keys: ['R'] },
    { id: 'party', keys: ['↑', '↓'] },
    { id: 'summary', keys: ['C'] },
    { id: 'pc', keys: ['P'] },
    { id: 'dismount', keys: ['V'] },
    { id: 'look', keys: ['L Alt'] },
    { id: 'raid', keys: ['F6', 'F7'] },
  ],
  map: [
    { id: 'map', keys: ['M'] },
    { id: 'minimap', keys: ['X'] },
    { id: 'waypoints', keys: ['N'] },
    { id: 'zoom', keys: ['Z'] },
    { id: 'ping', mouse: true },
  ],
  items: [
    { id: 'recipe', keys: ['R'] },
    { id: 'uses', keys: ['U'] },
    { id: 'backpack', keys: ['B'], tool: 'backpack' },
    { id: 'terminal', keys: ['Y'], tool: 'storage' },
    { id: 'sort', mouse: true },
    { id: 'accessories', keys: ['H'] },
  ],
  screen: [
    { id: 'shaders', keys: ['K'] },
    { id: 'music', keys: ['J'] },
  ],
} as const satisfies Record<string, readonly { id: string; keys?: readonly string[]; /** Its button is named in the translations. */ mouse?: true; /** What is needed for it. */ tool?: string }[]>;

export type KeyGroup = keyof typeof KEY_GROUPS;
export type KeyId = (typeof KEY_GROUPS)[KeyGroup][number]['id'];
export type MouseKeyId = Extract<(typeof KEY_GROUPS)[KeyGroup][number], { mouse: true }>['id'];
export const KEY_GROUP_IDS = Object.keys(KEY_GROUPS) as KeyGroup[];

export const TOOLS = ['waystone', 'pokenav', 'backpack', 'storage', 'sleeping'] as const;
export type ToolId = (typeof TOOLS)[number];

const PLANKS = '#minecraft:planks';
const COMPARATOR = 'minecraft:comparator';
const PEARL = 'minecraft:ender_pearl';
const DIAMOND = 'minecraft:diamond';
const GLOWSTONE = 'minecraft:glowstone_dust';
const COPPER = 'minecraft:copper_ingot';
const BACKPACK = 'sophisticatedbackpacks:backpack';
const WIRELESS = 'toms_storage:wireless_terminal';
const WARP_STONE = 'waystones:warp_stone';

/** From the files of the mods. The Advanced Wireless Terminal has a recipe of the modpack's own. */
export const TOOL_RECIPES: Record<ToolId, { item: string; recipe: ItemRecipe }[]> = {
  waystone: [
    { item: WARP_STONE, recipe: { parts: [['minecraft:amethyst_shard', 4], [PEARL, 4], ['minecraft:emerald', 1]], grid: ['010', '121', '010'] } },
    { item: 'waystones:waystone', recipe: { parts: [['minecraft:stone_bricks', 3], [WARP_STONE, 1], ['minecraft:obsidian', 3]], grid: [' 0 ', '010', '222'] } },
    { item: 'waystones:warp_scroll', recipe: { parts: [['minecraft:gold_nugget', 4], ['minecraft:ink_sac', 1], [PEARL, 1], ['minecraft:paper', 3]], grid: ['010', '020', '333'], makes: 3 } },
  ],
  pokenav: [
    { item: 'cobblenav:pokenav_item_base', recipe: { parts: [[COPPER, 4], ['minecraft:iron_ingot', 1], ['cobblemon:electirizer', 1], [DIAMOND, 1], ['cobblemon:upgrade', 1], ['minecraft:redstone', 1]], grid: ['010', '234', '050'] } },
    { item: 'cobblenav:pokenav_item_base', recipe: { parts: [[DIAMOND, 1], [COPPER, 2], ['cobblenav:pokenav_item_old', 1], ['minecraft:redstone', 1]], grid: [' 0 ', '121', ' 3 '] } },
    { item: 'cobblenav:pokefinder_item_red', recipe: { parts: [['cobblemon:red_apricorn', 3], ['minecraft:compass', 1], [COPPER, 2], ['cobblemon:electirizer', 1]], grid: [' 0 ', '010', '232'] } },
  ],
  backpack: [
    { item: BACKPACK, recipe: { parts: [['minecraft:string', 4], ['minecraft:leather', 4], ['minecraft:chest', 1]], grid: ['010', '020', '111'] } },
    { item: 'sophisticatedbackpacks:iron_backpack', recipe: { parts: [['minecraft:iron_ingot', 8], [BACKPACK, 1]], grid: ['000', '010', '000'] } },
  ],
  storage: [
    { item: 'toms_storage:inventory_connector', recipe: { parts: [[PLANKS, 4], [COMPARATOR, 1], ['minecraft:chest', 2], [DIAMOND, 1], [PEARL, 1]], grid: ['010', '232', '040'] } },
    { item: 'toms_storage:storage_terminal', recipe: { parts: [[PLANKS, 4], [COMPARATOR, 2], ['minecraft:chest', 1], [GLOWSTONE, 1], ['minecraft:glass', 1]], grid: ['010', '234', '010'] } },
    { item: WIRELESS, recipe: { parts: [[PLANKS, 4], [COMPARATOR, 1], ['minecraft:spyglass', 1], [GLOWSTONE, 1], ['minecraft:glass', 1], [PEARL, 1]], grid: ['010', '234', '050'] } },
    { item: 'toms_storage:adv_wireless_terminal', recipe: { parts: [['minecraft:iron_ingot', 2], [COMPARATOR, 1], [PEARL, 2], [WIRELESS, 1], [DIAMOND, 2], ['minecraft:netherite_ingot', 1]], grid: ['010', '232', '454'] } },
  ],
  sleeping: [{ item: 'comforts:sleeping_bag_white', recipe: { parts: [['minecraft:white_wool', 3]], grid: ['0', '0', '0'] } }],
};

/** Names in the game of what the Item finder does not have. */
export const TOOL_ITEMS: Record<string, { name: string }> = {
  [WARP_STONE]: { name: 'Warp Stone' },
  'waystones:waystone': { name: 'Waystone' },
  'waystones:warp_scroll': { name: 'Warp Scroll' },
  'cobblenav:pokenav_item_base': { name: 'PokéNav' },
  'cobblenav:pokefinder_item_red': { name: 'PokéFinder' },
  [BACKPACK]: { name: 'Backpack' },
  'sophisticatedbackpacks:iron_backpack': { name: 'Iron Backpack' },
  'toms_storage:inventory_connector': { name: 'Inventory Connector' },
  'toms_storage:storage_terminal': { name: 'Storage Terminal' },
  [WIRELESS]: { name: 'Wireless Terminal' },
  'comforts:sleeping_bag_white': { name: 'Sleeping Bag' },
  [COMPARATOR]: { name: 'Redstone Comparator' },
};
