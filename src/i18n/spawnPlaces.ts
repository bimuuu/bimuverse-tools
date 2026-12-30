import type { Language } from '../types';

/** Groups of blocks that spawns ask for: [English, Thai]. Single blocks have the game's own names. */
export const BLOCK_GROUPS: Record<string, [en: string, th: string]> = {
  '#cobblemon:concrete_blocks': ['Concrete', 'คอนกรีต'],
  '#cobblemon:mansion_blocks': ['Mansion blocks', 'บล็อกของคฤหาสน์'],
  '#cobblemon:mansion_bedroom_blocks': ['Mansion bedroom blocks', 'บล็อกห้องนอนในคฤหาสน์'],
  '#cobblemon:mansion_dining_blocks': ['Mansion dining room blocks', 'บล็อกห้องอาหารในคฤหาสน์'],
  '#cobblemon:desert_pyramid_blocks': ['Desert Pyramid blocks', 'บล็อกของพีระมิดทะเลทราย'],
  '#cobblemon:jungle_pyramid_blocks': ['Jungle Pyramid blocks', 'บล็อกของพีระมิดป่า'],
  '#cobblemon:ancient_city_blocks': ['Ancient City blocks', 'บล็อกของเมืองโบราณ'],
  '#cobblemon:ruined_portal_blocks': ['Ruined Portal blocks', 'บล็อกของพอร์ทัลพัง'],
  '#cobblemon:trail_ruins_blocks': ['Trail Ruins blocks', 'บล็อกของซากเส้นทาง'],
  '#cobblemon:redstone_blocks': ['Redstone devices', 'อุปกรณ์เรดสโตน'],
  '#cobblemon:apricorns': ['Apricorns', 'ต้น Apricorn'],
  '#cobblemon:saccharine_trees': ['Saccharine trees', 'ต้น Saccharine'],
  '#cobblemon:trees': ['Trees', 'ต้นไม้'],
  '#cobblemon:berries': ['Berry plants', 'ต้นเบอร์รี'],
  '#cobblemon:gemstones': ['Gemstones', 'อัญมณี'],
  '#cobblemon:dead_coral': ['Dead coral', 'ปะการังตาย'],
  '#cobblemon:flowers': ['Flowers', 'ดอกไม้'],
  '#cobblemon:white_flowers': ['White flowers', 'ดอกไม้สีขาว'],
  '#cobblemon:red_flowers': ['Red flowers', 'ดอกไม้สีแดง'],
  '#cobblemon:yellow_flowers': ['Yellow flowers', 'ดอกไม้สีเหลือง'],
  '#cobblemon:orange_flowers': ['Orange flowers', 'ดอกไม้สีส้ม'],
  '#cobblemon:blue_flowers': ['Blue flowers', 'ดอกไม้สีน้ำเงิน'],
  '#cobblemon:pink_flowers': ['Pink flowers', 'ดอกไม้สีชมพู'],
  '#minecraft:corals': ['Corals', 'ปะการัง'],
  '#minecraft:coral_blocks': ['Coral blocks', 'บล็อกปะการัง'],
  '#minecraft:leaves': ['Leaves', 'ใบไม้'],
  '#minecraft:wool': ['Wool', 'ขนแกะ'],
  '#minecraft:wool_carpets': ['Carpets', 'พรม'],
  '#minecraft:beehives': ['Beehives', 'รังผึ้ง'],
  '#minecraft:sand': ['Sand', 'ทราย'],
  '#minecraft:stone_bricks': ['Stone bricks', 'อิฐหิน'],
  '#minecraft:convertable_to_mud': ['Dirt', 'ดิน'],
  '#minecraft:coal_ores': ['Coal ore', 'แร่ถ่านหิน'],
  '#minecraft:iron_ores': ['Iron ore', 'แร่เหล็ก'],
  '#minecraft:redstone_ores': ['Redstone ore', 'แร่เรดสโตน'],
  '#minecraft:diamond_ores': ['Diamond ore', 'แร่เพชร'],
};

/** Structures by the start of their id; the first match counts. */
const STRUCTURES: [prefix: string, en: string, th: string][] = [
  ['minecraft:village', 'Village', 'หมู่บ้าน'],
  ['bca:village/witch_hut', "Village with a witch's hut", 'หมู่บ้านที่มีกระท่อมแม่มด'],
  ['bca:village/fighting', 'Fighting village', 'หมู่บ้านธาตุต่อสู้'],
  ['bca:village/dark', 'Dark village', 'หมู่บ้านธาตุความมืด'],
  ['bca:village/', 'Village', 'หมู่บ้าน'],
  ['minecraft:pillager_outpost', 'Pillager Outpost', 'ป้อม Pillager'],
  ['minecraft:mansion', 'Woodland Mansion', 'คฤหาสน์กลางป่า'],
  ['minecraft:swamp_hut', 'Swamp Hut', 'กระท่อมแม่มด'],
  ['minecraft:igloo', 'Igloo', 'อิกลู'],
  ['minecraft:monument', 'Ocean Monument', 'วิหารใต้ทะเล'],
  ['minecraft:ocean_ruin', 'Ocean Ruins', 'ซากปรักใต้ทะเล'],
  ['minecraft:shipwreck', 'Shipwreck', 'ซากเรือ'],
  ['minecraft:ruined_portal', 'Ruined Portal', 'พอร์ทัลพัง'],
  ['minecraft:trail_ruins', 'Trail Ruins', 'ซากเส้นทาง'],
  ['minecraft:trial_chambers', 'Trial Chambers', 'ห้องทดสอบ (Trial Chambers)'],
  ['minecraft:ancient_city', 'Ancient City', 'เมืองโบราณ'],
  ['minecraft:jungle_pyramid', 'Jungle Pyramid', 'พีระมิดป่า'],
  ['minecraft:desert_pyramid', 'Desert Pyramid', 'พีระมิดทะเลทราย'],
  ['minecraft:bastion_remnant', 'Bastion Remnant', 'ซาก Bastion'],
  ['minecraft:fortress', 'Nether Fortress', 'ป้อมเนเธอร์'],
  ['minecraft:nether_fossil', 'Nether Fossil', 'ฟอสซิลเนเธอร์'],
  ['minecraft:end_city', 'End City', 'เมืองเอนด์'],
  ['cobblemon:fishing_boat', 'Fishing Boat', 'เรือประมง'],
];

/** Name of a structure. Those of Cobblemon and Cobbleverse have no Thai name, so their own is kept. */
export function getStructureName(id: string, lang: Language): string {
  const known = STRUCTURES.find(([prefix]) => id.startsWith(prefix));
  if (known) return known[lang === 'th' ? 2 : 1];
  return id.replace(/^.*[:/]/, '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
