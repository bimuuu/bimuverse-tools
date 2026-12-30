import index from '../data/item-icons.json';
import versionData from '../data/pokemon-details-version.json';
import { ALIASES, squash } from './itemFinder';

// Items with a picture, by mod. The others, such as all of Minecraft, get a symbol of their kind.
const PICTURES = new Set(Object.entries(index).flatMap(([mod, names]) => names.map((name) => `${mod}:${name}`)));
/** "lifeorb" -> cobblemon:life_orb. Cobblemon's own item wins. */
const BY_NAME = new Map([...PICTURES].sort((a, b) => Number(a.startsWith('cobblemon:')) - Number(b.startsWith('cobblemon:'))).map((id) => [squash(id.split(':')[1]), id]));

export function getItemPicture(id: string): string | undefined {
  const short = squash(id);
  const known = PICTURES.has(id) ? id : id.includes(':') ? undefined : BY_NAME.get(ALIASES[short] ?? short);
  return known && `${import.meta.env.BASE_URL}data/icons/${known.replace(':', '/')}.png?v=${versionData.version}`;
}

export type ItemKind = 'disc' | 'potion' | 'book' | 'dye' | 'egg' | 'bucket' | 'tool' | 'armor' | 'fish' | 'food' | 'gem' | 'plant' | 'part' | 'block' | 'other';

/** The first match wins, so "golden_apple" is food and "diamond_sword" a tool. */
const KINDS: [ItemKind, RegExp][] = [
  ['disc', /^tm:|music_disc|disc_fragment|_disc$|:tm_/],
  ['potion', /^potion:|potion|_bottle$|dragon_breath/],
  ['book', /book$|paper|painting|name_tag|template/],
  ['dye', /_dye$|ink_sac/],
  ['egg', /(^|[_:])egg$/],
  ['bucket', /bucket$/],
  ['tool', /_(sword|axe|pickaxe|shovel|hoe|rod)$|:(bow|crossbow|mace|trident|shears|brush|flint_and_steel|fishing_rod|spyglass|clock|compass|recovery_compass|saddle|lead)$/],
  ['armor', /_(helmet|chestplate|leggings|boots)$|:(shield|elytra)$/],
  ['fish', /:(cod|salmon|pufferfish|tropical_fish|cooked_cod|cooked_salmon)$|fishes$/],
  ['plant', /_(seeds?|sapling|tulip|roots|vines|petals|leaves|mushroom|flower|bush|daisy|rose|grass|pod|propagule|blossom|dripleaf|azalea|lichen|pickle|pad)$|:(allium|azure_bluet|bamboo|cactus|cornflower|dandelion|kelp|lilac|peony|poppy|sunflower|vine|seagrass|wheat|sugar_cane|nether_wart|flowers|seeds|mushrooms|cocoa_beans|wildflowers|lily_of_the_valley|blue_orchid|pitcher_plant)$/],
  ['food', /cooked_|_(stew|soup|pie|carrot|apple|berries|potato|slice|fruit)$|:(apple|bread|cake|cookie|carrot|potato|beetroot|melon|pumpkin|beef|chicken|mutton|porkchop|rabbit|sugar|dried_kelp|honey_bottle|fruits|vegetables|apples|sweets|candies)$/],
  ['gem', /_(ingot|nugget|ore|shard|scrap|crystal|crystals|dust|debris)$|:(raw_\w+|diamond|emerald|coal|charcoal|coals|redstone|lapis_lazuli|quartz|amethyst_shard|nether_star|flint|brick|nether_brick|ender_pearl|ender_eye|heart_of_the_sea)$/],
  ['part', /_(hide|membrane|scute|foot|tear|eye|powder|ball|shell|horn|clump|skull|flesh|cream|meal)$|:(bone|feather|leather|string|gunpowder|honeycomb|stick|snowball|bowl|arrow|totem_of_undying)$/],
  ['block', /_(block|bricks?|slab|log|logs|planks|wool|concrete|terracotta|glass|pane|stone|deepslate|bed|beds|carpet|door|trapdoor|table|chest|sand|ice|froglight|sensor|shrieker|copper|wood|debris|anvil|button|sign|torch|lantern|lamp|campfire|pasture|machine|tank|analyzer|plaque|box|bundle|sandstone|pumpkin|sponge|slabs|concretes)$|:(stone|dirt|sand|gravel|glass|clay|mud|ice|obsidian|sandstone|deepslate|glowstone|sculk|mycelium|basalt|calcite|bookshelf|chest|barrel|tnt|terracotta|sponge|shroomlight|cobweb|hopper|piston|cauldron|jukebox|cobblestone|lantern|torch|campfire|grindstone|stonecutter|composter|beehive|bell|anvil|dispenser|target|pasture|pc|planks|logs|wool)$/],
];

export const getItemKind = (id: string): ItemKind => KINDS.find(([, pattern]) => pattern.test(id))?.[0] ?? 'other';
