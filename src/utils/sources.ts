import type { LocalText, PageTab } from '../types';
import sourcesData from '../data/sources.json';

export const FEEDBACK_URL = 'https://github.com/bimuuu/bimuverse-tools/issues/new?title=%5BFeedback%5D%20';
export const MODPACK_URL = 'https://modrinth.com/modpack/cobbleverse';

type SourceId = keyof typeof sourcesData.files;
interface SourceFile {
  file: string;
  version?: string;
  /** Modrinth project. */
  project?: string;
  added?: boolean;
}

export interface SourceText {
  name: string;
  /** Files it stands for; the first gives the version and the link. */
  files: SourceId[];
  text: LocalText;
  /** Pages with data from it; none when the site leaves it out. */
  pages: PageTab[];
  url?: string;
}

export const MODPACK = { version: sourcesData.modpack, minecraft: sourcesData.minecraft };
export const sourceFile = (id: SourceId): SourceFile => sourcesData.files[id];
export const sourceUrl = ({ url, files }: SourceText): string | undefined => {
  const { project } = sourceFile(files[0]);
  return url ?? (project && `https://modrinth.com/project/${project}`);
};

/** Installed on top of the modpack. */
export const ADDED_SOURCES: SourceText[] = [
  {
    name: 'Doctors AIO Series',
    files: ['doctorsAio'],
    text: {
      en: 'Teams of the Tough Gyms, Hell Mode, Tough Triples and Hell Mode Triples modes. Only the Default mode is the modpack’s own.',
      th: 'ทีมของโหมด Tough Gyms, Hell Mode, Tough Triples และ Hell Mode Triples ส่วนโหมด Default เท่านั้นที่เป็นของ modpack',
    },
    pages: ['trainers', 'builds', 'journey'],
  },
  {
    name: 'Cobbleworkers',
    files: ['workers'],
    url: 'https://modrinth.com/mod/cobbleworkers',
    text: {
      en: 'The jobs Pokémon do in a Pasture Block. Items they drop there come from the modpack.',
      th: 'งานที่โปเกม่อนทำใน Pasture Block ส่วนของที่ดรอปใน Pasture Block เป็นของ modpack',
    },
    pages: ['drops', 'money'],
  },
  {
    name: 'Cobblemon Expeditions',
    files: ['expeditions'],
    text: { en: 'Rewards and money of the Expedition Board.', th: 'ของรางวัลและเงินจาก Expedition Board' },
    pages: ['items', 'money', 'breeding', 'evolution'],
  },
  {
    name: 'Cobblemon Cards',
    files: ['cards'],
    url: 'https://modrinth.com/mod/cobblemon-cards',
    text: { en: 'Everything on the Cards page, with the settings the mod comes with.', th: 'ทุกอย่างในหน้าการ์ด ตามค่าเริ่มต้นของม็อด' },
    pages: ['cards'],
  },
  {
    name: 'CobbledGacha + Doctors Cobbleverse Gacha',
    files: ['gacha', 'doctorsGacha'],
    url: 'https://modrinth.com/mod/cobbledgacha',
    text: {
      en: 'Everything marked as gacha, and the Koban Coin that Meowth drops.',
      th: 'ทุกอย่างที่ขึ้นว่าได้จากกาชา และ Koban Coin ที่ดรอปจาก Meowth',
    },
    pages: ['legendary', 'builds', 'drops', 'breeding', 'evolution', 'items'],
  },
  {
    name: 'Cobbleverse Thai',
    files: ['thai'],
    text: { en: 'Thai names of some items.', th: 'ชื่อไอเทมภาษาไทยบางส่วน' },
    pages: ['drops', 'food', 'legendary', 'breeding', 'evolution', 'items'],
  },
  {
    name: 'Doctors Farmable Legendary Items',
    files: ['doctorsFarmable'],
    text: {
      en: 'Changes the rewards for beating some trainers again. The site shows the modpack’s own chances, so they will differ if you use it.',
      th: 'ปรับของรางวัลเมื่อชนะเทรนเนอร์บางคนซ้ำ เว็บนี้แสดงโอกาสตาม modpack เดิม ถ้าลงแพ็กนี้ไว้ ตัวเลขจะไม่ตรงกัน',
    },
    pages: [],
  },
];

export const PACK_SOURCES: SourceText[] = [
  {
    name: 'Cobblemon',
    files: ['cobblemon'],
    text: { en: 'Stats, moves, abilities, evolutions, drops, spawns, items, berries with their pictures, and the battle system.', th: 'ค่าพลัง ท่า อบิลิตี้ การวิวัฒนาการ ของดรอป การเกิด ไอเทม เบอร์รี่และรูปเบอร์รี่ และระบบต่อสู้' },
    pages: ['spawns', 'dex', 'hunt', 'catching', 'fishing', 'ride', 'fossils', 'alphas', 'start', 'builds', 'moves', 'abilities', 'held', 'training', 'basics', 'drops', 'food', 'shiny', 'breeding', 'evolution', 'upgrade', 'items', 'berries', 'biomes', 'places'],
  },
  {
    name: 'COBBLEVERSE datapacks',
    files: ['datapack', 'loot', 'johto', 'hoenn', 'sinnoh'],
    url: MODPACK_URL,
    text: { en: 'The modpack’s own changes to Pokémon and rewards, and the places of the four regions.', th: 'ส่วนที่ modpack ปรับโปเกม่อนและของรางวัลเอง และสถานที่ของทั้ง 4 ภาค' },
    pages: ['spawns', 'hunt', 'fishing', 'ride', 'fossils', 'alphas', 'legendary', 'start', 'journey', 'raid', 'drops', 'food', 'items', 'biomes', 'places'],
  },
  {
    name: 'COBBLEVERSE RCT datapack',
    files: ['trainers'],
    url: MODPACK_URL,
    text: { en: 'Names of the trainers, their order and rewards, and their teams in the Default mode.', th: 'ชื่อเทรนเนอร์ ลำดับการสู้ ของรางวัล และทีมในโหมด Default' },
    pages: ['trainers', 'builds', 'start', 'journey', 'items', 'money'],
  },
  {
    name: 'Mega Showdown + ZA Megas',
    files: ['megaShowdown', 'zaMega'],
    text: { en: 'Mega Evolution, Gigantamax, Z-Moves, Tera and their items.', th: 'ร่าง Mega, Gigantamax, Z-Move, Tera และไอเทมที่ใช้' },
    pages: ['forms', 'powers', 'upgrade', 'abilities', 'builds', 'items', 'places'],
  },
  {
    name: 'LumyMon',
    files: ['lumymon'],
    text: { en: 'Altars, radars and the items that summon legendaries.', th: 'แท่นเรียก เรดาร์ และไอเทมเรียกตัวในตำนาน' },
    pages: ['legendary', 'shiny', 'items', 'places'],
  },
  {
    name: 'Legendary Monuments',
    files: ['monuments'],
    text: { en: 'More places of legendaries, and the Distortion World.', th: 'สถานที่ของตัวในตำนานเพิ่มเติม และ Distortion World' },
    pages: ['legendary', 'places'],
  },
  {
    name: 'Cobblemon Raid Dens',
    files: ['raidDens'],
    text: { en: 'Raid bosses, their moves, and the rules of the dens.', th: 'บอสใน Raid Den ท่าของบอส และกติกา' },
    pages: ['raid', 'abilities', 'legendary', 'items', 'money'],
  },
  {
    name: 'CobbleDollars',
    files: ['cobbledollars'],
    text: { en: 'What battles pay, and what Cobble Merchants sell and buy.', th: 'เงินที่ได้จากการสู้ และของที่ Cobble Merchant ขายกับรับซื้อ' },
    pages: ['money', 'items'],
  },
  {
    name: 'Cobbreeding',
    files: ['breeding'],
    text: { en: 'The rules of breeding, the shiny chance of eggs, and the Manaphy egg.', th: 'กติกาผสมพันธุ์ โอกาส Shiny จากไข่ และไข่ Manaphy' },
    pages: ['breeding', 'abilities', 'shiny', 'legendary'],
  },
  {
    name: 'CobbleCuisine',
    files: ['cuisine'],
    text: { en: 'Extra ingredients and dishes that change spawns and catching.', th: 'วัตถุดิบและอาหารเพิ่มเติมที่มีผลต่อการเกิดและการจับ' },
    pages: ['food', 'abilities', 'catching', 'shiny', 'training', 'items', 'berries'],
  },
  {
    name: 'Tim Core',
    files: ['timCore'],
    text: { en: 'Lets the bonus of the Quick Ball count only once per Pokémon.', th: 'ทำให้โบนัสของ Quick Ball ใช้ได้ครั้งเดียวต่อโปเกม่อนหนึ่งตัว' },
    pages: ['catching'],
  },
  {
    name: 'TMCraft',
    files: ['tmcraft'],
    text: { en: 'Recipes of the TMs, and the items and villagers that teach moves.', th: 'สูตรคราฟต์ TM รวมถึงไอเทมและชาวบ้านที่สอนท่า' },
    pages: ['moves', 'items', 'breeding'],
  },
  {
    name: 'Cobblemon Pasture Loot',
    files: ['pastureLoot'],
    text: { en: 'Item drops of Pokémon kept in a Pasture Block.', th: 'ของดรอปจากโปเกม่อนที่เลี้ยงใน Pasture Block' },
    pages: ['drops', 'money'],
  },
  {
    name: 'Terralith',
    files: ['terralith'],
    url: 'https://modrinth.com/mod/terralith',
    text: { en: 'Extra biomes and buildings that come with Hoenn.', th: 'ไบโอมและสิ่งก่อสร้างเพิ่มเติมที่มาพร้อมภาค Hoenn' },
    pages: ['legendary', 'journey', 'biomes', 'places'],
  },
  {
    name: 'Cobblemon Additions',
    files: ['additions'],
    text: { en: 'Towns with their shops and chests, and buildings that some Pokémon spawn in.', th: 'เมืองพร้อมร้านค้าและหีบ และสิ่งก่อสร้างที่โปเกม่อนบางตัวเกิด' },
    pages: ['items', 'evolution', 'breeding', 'food', 'biomes', 'places'],
  },
  {
    name: 'Repurposed Structures',
    files: ['repurposed'],
    text: { en: 'More kinds of the buildings of Minecraft, in other biomes, the Nether and the End.', th: 'สิ่งก่อสร้างของ Minecraft แบบอื่น ๆ ในไบโอมอื่น ใน Nether และ End' },
    pages: ['places'],
  },
  {
    name: 'Vanilla Backport',
    files: ['backport'],
    text: { en: 'Biomes and blocks from newer versions of Minecraft.', th: 'ไบโอมและบล็อกจาก Minecraft เวอร์ชันใหม่กว่า' },
    pages: ['food', 'biomes', 'places'],
  },
];

const CC = 'https://creativecommons.org/licenses';
/** Mods whose item pictures are shown, with the licence that allows it. */
export const PICTURE_SOURCES: { name: string; file: SourceId; license: string; licenseUrl: string }[] = [
  { name: 'Cobblemon', file: 'cobblemon', license: 'MPL 2.0', licenseUrl: 'https://www.mozilla.org/MPL/2.0/' },
  { name: 'Mega Showdown', file: 'megaShowdown', license: 'CC BY-NC-SA 4.0', licenseUrl: `${CC}/by-nc-sa/4.0/` },
  { name: 'ZA Megas', file: 'zaMega', license: 'CC BY-NC-SA 4.0', licenseUrl: `${CC}/by-nc-sa/4.0/` },
  { name: 'LumyMon', file: 'lumymon', license: 'CC BY-NC-ND 4.0', licenseUrl: `${CC}/by-nc-nd/4.0/` },
  { name: 'COBBLEVERSE Badges', file: 'badges', license: 'CC BY-NC-ND 4.0', licenseUrl: `${CC}/by-nc-nd/4.0/` },
  { name: 'Only Bottle Caps', file: 'bottleCaps', license: 'CC BY-ND 4.0', licenseUrl: `${CC}/by-nd/4.0/` },
  { name: 'CobbleCuisine', file: 'cuisine', license: 'MIT', licenseUrl: 'https://opensource.org/license/mit' },
  { name: 'Cobblemon Raid Dens', file: 'raidDens', license: 'MIT', licenseUrl: 'https://opensource.org/license/mit' },
  { name: 'Cobblenav', file: 'nav', license: 'MPL 2.0', licenseUrl: 'https://www.mozilla.org/MPL/2.0/' },
  { name: 'Cobblemon Cards', file: 'cards', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  { name: 'TMCraft', file: 'tmcraft', license: 'GPL 3.0', licenseUrl: 'https://www.gnu.org/licenses/gpl-3.0.html' },
];

export const OTHER_SOURCES: { name: string; url: string; text: LocalText }[] = [
  {
    name: 'Waystones, CobbleNav, Sophisticated Backpacks, Tom’s Simple Storage, Comforts, Xaero’s Maps',
    url: MODPACK_URL,
    text: { en: 'The tools and keys on the Keys & tools page. All of them come with the modpack.', th: 'เครื่องมือและปุ่มในหน้าปุ่มและเครื่องมือ ทุกตัวมากับ modpack' },
  },
  {
    name: 'LUMYVERSE',
    url: 'https://www.lumyverse.com',
    text: { en: 'The list of spawn places on the Spawns page, by the makers of the modpack.', th: 'ตารางจุดเกิดในหน้าคลัง จัดทำโดยผู้สร้าง modpack' },
  },
  {
    name: 'PokéAPI',
    url: 'https://pokeapi.co',
    text: { en: 'Pokémon pictures, types and evolution lines.', th: 'รูป ธาตุ และสายวิวัฒนาการของโปเกม่อน' },
  },
  {
    name: 'PokéPaste',
    url: 'https://pokepast.es',
    text: { en: 'Team lists published for Doctors AIO Series.', th: 'รายชื่อทีมที่เผยแพร่ของ Doctors AIO Series' },
  },
];
