import type { PageTab, SearchData, SearchEntry, SearchKind } from '../types';
import { findAlphaKey } from './alphaKeys';
import { FAQ } from './faq';
import type { BaitGroup, Water } from './fishing';
import { getFormName, matchForm } from './formNames';
import { getFusions } from './fusions';
import { getThaiSound, hasThai, matchThai } from './searchName';

/** Same bits as in scripts/lib/search.mjs. */
const HAS = { builds: 1, evolution: 2, drops: 4, legendary: 8, fishing: 16, ride: 32, fossils: 64, raid: 128 } as const;

/** Other words for what a page is about. They work in both languages, whichever is shown. */
const KEYWORDS: Record<PageTab, string[]> = {
  spawns: ['spawn', 'spawns', 'pokedex', 'dex', 'pokemon', 'location', 'where', 'stats', 'คลัง', 'โปเกม่อน', 'โปเกมอน', 'เกิดที่ไหน', 'ที่เกิด', 'ค่าพลัง', 'หาโปเกม่อน'],
  dex: ['my pokedex', 'pokedex', 'dex', 'caught', 'tracker', 'checklist', 'collection', 'living dex', 'complete pokedex', 'missing pokemon', 'progress', 'shiny collection', 'shiny dex', 'สะสม shiny', 'สมุดโปเกม่อน', 'สมุดโปเกมอน', 'สมุด', 'โปเกเดกซ์', 'โปเกเด็กซ์', 'จับแล้ว', 'ยังไม่จับ', 'ยังขาด', 'สะสม', 'จับครบ'],
  hunt: ['hunt', 'hunt plan', 'plan', 'planner', 'route', 'trip', 'team location', 'catch team', 'แผนล่า', 'แผน', 'วางแผน', 'ล่า', 'ไปจับที่ไหน', 'จับหลายตัว'],
  forms: ['forms', 'mega', 'mega evolution', 'gigantamax', 'gmax', 'dynamax', 'primal', 'z-move', 'z move', 'ร่างพิเศษ', 'เมก้า', 'ไดแมกซ์'],
  powers: ['how to mega', 'how to mega evolve', 'use mega', 'mega bracelet', 'keystone', 'mega stone', 'how to dynamax', 'how to gigantamax', 'dynamax band', 'power spot', 'max soup', 'z-ring', 'z ring', 'z-crystal', 'z crystal', 'z-move', 'how to use z-move', 'mega', 'dynamax', 'gigantamax', 'tera orb', 'how to tera', 'how to terastallize', 'use tera', 'tera', 'เทรา', 'วิธีใช้ tera', 'วิธีใช้ mega', 'วิธี mega', 'เมก้า', 'แปลงร่าง', 'ไดแมกซ์', 'ท่า z', 'แหวน z', 'กำไล mega'],
  catching: ['catch', 'catching', 'capture', 'poke ball', 'pokeball', 'balls', 'catch rate', 'จับ', 'จับโปเกม่อน', 'บอล', 'โปเกบอล', 'โอกาสจับ'],
  fishing: ['fishing', 'fish', 'rod', 'rods', 'poke rod', 'bait', 'baits', 'lure', 'luck of the sea', 'water', 'ตกปลา', 'เบ็ด', 'เหยื่อ', 'เบ็ดตกปลา'],
  ride: ['ride', 'riding', 'mount', 'mounts', 'rideable', 'flying', 'swim', 'aprijuice', 'ขี่', 'ขี่โปเกม่อน', 'ขี่โปเกมอน', 'บิน', 'พาหนะ', 'ว่ายน้ำ'],
  alphas: ['alpha', 'alphas', 'alpha pokemon', 'alpha spawn', 'alpha level', 'alpha rewards', 'herd', 'herd leader', 'giant pokemon', 'big pokemon', 'red eyes', 'อัลฟ่า', 'อัลฟา', 'จ่าฝูง', 'ฝูง', 'ตัวใหญ่', 'ตาแดง'],
  fossils: ['fossil', 'fossils', 'revive fossil', 'resurrection machine', 'restoration tank', 'fossil analyzer', 'amber', 'ฟอสซิล', 'ชุบฟอสซิล', 'ชุบชีวิต', 'เครื่องชุบ', 'ฟื้นคืนชีพ'],
  legendary: ['legendary', 'legendaries', 'mythical', 'summon', 'altar', 'ultra beast', 'ในตำนาน', 'ตัวในตำนาน', 'ตำนาน', 'อัญเชิญ', 'แท่น'],
  shiny: ['shiny', 'shinies', 'shiny hunting', 'ชายนี่', 'ไชนี่', 'สีพิเศษ', 'หาshiny'],
  breeding: ['breed', 'breeding', 'egg', 'eggs', 'iv', 'ivs', 'nature', 'hatch', 'ditto', 'ผสมพันธุ์', 'ไข่', 'นิสัย', 'ฟักไข่'],
  evolution: ['evolve', 'evolution', 'evolves', 'evolution stone', 'วิวัฒนาการ', 'พัฒนาร่าง', 'หินวิวัฒนาการ'],
  upgrade: ['upgrade', 'improve', 'nature', 'mint', 'mints', 'change nature', 'max iv', 'perfect iv', 'bottle cap', 'bottle caps', 'hyper training', 'change ability', 'tera type', 'tera shard', 'change tera', 'dynamax level', 'dynamax candy', 'max soup', 'อัปเกรด', 'อัพเกรด', 'เปลี่ยนนิสัย', 'นิสัย', 'มินต์', 'iv เต็ม', 'ไอวีเต็ม', 'เปลี่ยนอบิลิตี้', 'เปลี่ยนเทรา', 'เทรา'],
  start: ['start', 'starter', 'starters', 'guide', 'beginner', 'new player', 'first day', 'how to play', 'เริ่มเล่น', 'เริ่มต้น', 'ตัวเริ่มต้น', 'มือใหม่', 'วันแรก'],
  journey: ['journey', 'progress', 'gym', 'gyms', 'badge', 'level cap', 'เส้นทาง', 'ยิม', 'เข็มกลัด', 'เพดานเลเวล'],
  builds: ['build', 'builds', 'team', 'moveset', 'set', 'sets', 'จัดเซ็ต', 'จัดทีม', 'เซ็ต', 'ทีม'],
  plans: ['my page', 'my plans', 'profile', 'account', 'settings', 'setting', 'options', 'clear data', 'reset', 'ของฉัน', 'โปรไฟล์', 'ตั้งค่า', 'ล้างข้อมูล', 'plans', 'plan', 'saved', 'save', 'saved teams', 'my teams', 'gym plan', 'แผนของฉัน', 'แผน', 'บันทึก', 'ทีมที่บันทึก', 'แผนสู้ยิม', 'คลังส่วนตัว', 'star', 'starred', 'favorite', 'favourites', 'bookmark', 'ดาว', 'ติดดาว', 'รายการโปรด', 'backup', 'back up', 'export', 'import', 'transfer', 'new device', 'สำรอง', 'สำรองข้อมูล', 'ย้ายเครื่อง', 'เปลี่ยนเครื่อง'],
  counters: ['counter', 'counters', 'how to beat', 'beat', 'defeat', 'versus', 'vs', 'แก้ทาง', 'ชนะ', 'สู้ไม่ผ่าน', 'สู้ไม่ได้', 'แพ้', 'ปราบ'],
  moves: ['move', 'moves', 'attack', 'attacks', 'tm', 'tms', 'move tutor', 'learn', 'learnset', 'priority', 'ท่า', 'สอนท่า', 'เรียนท่า', 'ท่าโจมตี'],
  training: ['training', 'train', 'ev', 'evs', 'level', 'levels', 'level up', 'leveling', 'exp', 'xp', 'candy', 'ฝึก', 'เลเวล', 'เก็บเลเวล', 'ฝึกev', 'ลูกอม', 'อัพเลเวล'],
  trainers: ['trainer', 'trainers', 'gym leader', 'gym leaders', 'elite four', 'champion', 'เทรนเนอร์', 'หัวหน้ายิม', 'จตุรเทพ', 'แชมเปี้ยน'],
  raid: ['raid', 'raids', 'raid den', 'boss', 'bosses', 'เรด', 'บอส'],
  'type-chart': ['type', 'types', 'type chart', 'weakness', 'weak', 'resist', 'ธาตุ', 'ตารางธาตุ', 'จุดอ่อน', 'แพ้ทาง'],
  cards: ['card', 'cards', 'cobblemon cards', 'trading card', 'booster', 'booster pack', 'card pack', 'binder', 'grading station', 'card recycler', 'card dust', 'cobblecard dust', 'instant dex', 'การ์ด', 'เรทการ์ด', 'เรทดรอปการ์ด', 'ซองการ์ด', 'สุ่มการ์ด', 'แฟ้มการ์ด', 'เกรดการ์ด'],
  tools: ['keys', 'key', 'keybind', 'keybinds', 'keyboard', 'controls', 'hotkey', 'shortcut', 'tools', 'waystone', 'waystones', 'warp stone', 'warp', 'teleport', 'backpack', 'pokefinder', 'storage', 'storage terminal', "tom's storage", 'sleeping bag', 'minimap', 'map', 'shader', 'shaders', 'open pc', 'ปุ่ม', 'คีย์', 'กดปุ่มไหน', 'เครื่องมือ', 'วาร์ป', 'วาป', 'กระเป๋า', 'คลังเก็บของ', 'ถุงนอน', 'แผนที่', 'เปิด pc', 'เชดเดอร์'],
  basics: ['battle basics', 'basics', 'status', 'statuses', 'status effect', 'status effects', 'status condition', 'burn', 'burned', 'paralysis', 'paralyzed', 'poison', 'poisoned', 'badly poisoned', 'sleep', 'asleep', 'freeze', 'frozen', 'confusion', 'confused', 'weather', 'rain', 'sun', 'sandstorm', 'snow', 'terrain', 'hazard', 'hazards', 'entry hazard', 'entry hazards', 'spikes', 'พื้นฐาน', 'พื้นฐานสู้', 'พื้นฐานการสู้', 'พื้นฐานการต่อสู้', 'สถานะ', 'ติดสถานะ', 'ไหม้', 'ชา', 'อัมพาต', 'พิษ', 'ติดพิษ', 'หลับ', 'แช่แข็ง', 'สับสน', 'มึนงง', 'สภาพอากาศ', 'อากาศ', 'ฝน', 'แดด', 'พายุทราย', 'สนามพลัง', 'กับดัก'],
  drops: ['drop', 'drops', 'loot', 'pasture', 'pasture block', 'farm', 'ดรอป', 'ของดรอป', 'ฟาร์ม', 'ทุ่งเลี้ยง'],
  food: ['food', 'meal', 'snack', 'poke snack', 'bait', 'cooking', 'spawn rate', 'อาหาร', 'ทำอาหาร', 'เหยื่อ', 'ขนม'],
  items: ['item', 'items', 'item finder', 'shop', 'buy', 'craft', 'recipe', 'tm', 'tms', 'ไอเทม', 'หาของ', 'ร้านค้า', 'ซื้อ', 'คราฟต์'],
  biomes: ['biome', 'biomes', 'habitat', 'habitats', 'terralith', 'ไบโอม', 'พื้นที่', 'แถวนี้มีอะไร', 'ถิ่นที่อยู่'],
  places: ['place', 'places', 'structure', 'structures', 'chest', 'chests', 'dungeon', 'dungeons', 'village', 'ruins', 'explore', 'exploring', 'สถานที่', 'สิ่งก่อสร้าง', 'หีบ', 'ซากโบราณ', 'สำรวจ', 'ดันเจี้ยน'],
  berries: ['berry', 'berries', 'mulch', 'เบอร์รี่', 'เบอรรี่', 'เบอรี่', 'ปลูก', 'ผลไม้'],
  money: ['money', 'cash', 'coins', 'cobbledollar', 'cobbledollars', 'sell', 'earn', 'basket', 'shopping', 'shopping list', 'ตะกร้า', 'ซื้อของ', 'เงิน', 'หาเงิน', 'ขาย', 'ขายของ'],
  abilities: ['ability', 'abilities', 'hidden ability', 'hidden abilities', 'ability patch', 'ability capsule', 'อบิลิตี้', 'อบิลิตี', 'อะบิลิตี้', 'ความสามารถ', 'อบิลิตี้ซ่อน'],
  held: ['held item', 'held items', 'hold item', 'holding', 'gem', 'gems', 'choice', 'ของถือ', 'ไอเทมถือ', 'ใส่ของ', 'ของสวมใส่', 'ให้โปเกม่อนถือ'],
  help: ['help', 'faq', 'q&a', 'question', 'questions', 'how to use', 'ถามตอบ', 'ถาม-ตอบ', 'คำถาม', 'ช่วยเหลือ', 'วิธีใช้', 'ใช้ยังไง'],
  about: ['about', 'source', 'sources', 'credits', 'mods', 'ที่มา', 'ที่มาข้อมูล', 'ม็อด', 'เกี่ยวกับ'],
};

/** What the fishing page is asked for, in both languages. */
const WATER_WORDS: Record<Water, string[]> = {
  river: ['river', 'rivers', 'แม่น้ำ', 'ลำธาร'],
  ocean: ['ocean', 'oceans', 'sea', 'deep ocean', 'ทะเล', 'มหาสมุทร'],
  coast: ['beach', 'coast', 'shore', 'ชายหาด', 'หาดทราย', 'ชายฝั่ง'],
  swamp: ['swamp', 'mangrove', 'หนองน้ำ', 'บึง', 'ป่าชายเลน'],
  jungle: ['jungle', 'ป่าดงดิบ', 'ป่าดิบ'],
  forest: ['forest', 'woods', 'ป่าไม้', 'ป่า'],
  plains: ['plains', 'meadow', 'ทุ่งราบ', 'ทุ่งหญ้า'],
  dry: ['desert', 'savanna', 'badlands', 'ทะเลทราย', 'ที่แห้งแล้ง'],
  cold: ['snow', 'snowy', 'mountain', 'mountains', 'ภูเขา', 'หิมะ', 'ที่หนาว'],
  mushroom: ['mushroom', 'mushroom fields', 'เกาะเห็ด'],
  cave: ['cave', 'caves', 'underground', 'ถ้ำ', 'ใต้ดิน'],
  structure: ['structure', 'structures', 'สิ่งก่อสร้าง'],
};
const BAIT_WORDS: Record<BaitGroup, string[]> = {
  rarity: ['rare', 'rarity', 'หายาก'],
  bite: ['fast', 'faster', 'wait', 'time', 'เร็ว', 'รอนาน', 'รอสั้น'],
  shiny: ['shiny', 'ชายนี่', 'ไชนี่', 'สีพิเศษ'],
  type: ['type', 'types', 'ธาตุ'],
  egg: ['egg', 'egg group', 'กลุ่มไข่', 'ไข่'],
  ev: ['ev', 'evs'],
  iv: ['iv', 'ivs'],
  nature: ['nature', 'natures', 'นิสัย'],
  other: ['level', 'size', 'mark', 'alpha', 'gender', 'ability', 'เลเวล', 'ขนาด', 'เพศ'],
};
const FISH_WORDS = ['fish', 'fishing', 'rod', 'ตกปลา', 'เบ็ด'];
const BAIT_NAMES = ['bait', 'baits', 'เหยื่อ'];

/** Words of a question that name nothing. */
const FILLER = new Set(['why', 'how', 'to', 'do', 'i', 'a', 'an', 'the', 'is', 'can', 'get', 'find', 'for', 'of', 'in', 'my', 'best', 'ทำไม', 'หา', 'ที่ไหน', 'ยังไง', 'อย่างไร', 'อยาก', 'วิธี', 'ไหน', 'ได้', 'คับ', 'ครับ', 'คะ', 'ค่ะ']);

const KIND_ORDER: SearchKind[] = ['pokemon', 'page', 'faq', 'fishing', 'move', 'ability', 'item', 'biome', 'biomeGroup', 'place', 'trainer'];
/** Kinds whose Thai names are English words, spelled in many ways. */
const SPOKEN: SearchKind[] = ['pokemon', 'move', 'ability'];
/** TMs come after everything else, there are so many, unless the whole name of the move is typed. */
const TM_RANK = 10;

const plain = (text: string) => text.toLowerCase().replace(/é/g, 'e');
const slug = (text: string) => plain(text).replace(/♀/g, 'f').replace(/♂/g, 'm').replace(/[^a-z0-9]/g, '');

interface Indexed {
  entry: SearchEntry;
  name: string;
  words: string[];
  th: string;
  /** Set for names that are spelled in many ways in Thai. */
  sound: string;
  /** Set for a form: the Pokémon it is of. */
  species?: { name: string; th: string };
}
export type SearchIndex = Indexed[];

export const getKey = (entry: SearchEntry): string => `${entry.kind}:${entry.kind === 'pokemon' ? (entry.form ? `${entry.dexId}/${entry.form.label}` : entry.dexId) : entry.kind === 'page' ? entry.tab : entry.kind === 'fishing' ? (entry.water ?? `bait:${entry.bait}`) : entry.id}`;

export function createIndex({ pokemon, forms, items, moves, abilities, places, biomes, biomeGroups, trainers }: SearchData): SearchIndex {
  const add = (entry: SearchEntry, name: string, th = ''): Indexed => ({
    entry,
    name: slug(name),
    words: name.split(/[\s-]+/).slice(1).map(slug).filter(Boolean),
    th,
    sound: SPOKEN.includes(entry.kind) ? getThaiSound(th) : '',
  });
  const byDex = new Map(pokemon.map((p) => [p[0], p]));
  return [
    ...pokemon.map(([dexId, name, has, th]) => add({ kind: 'pokemon', dexId, name, has, th }, name, th)),
    // Without a sound: Thai text would find the Pokémon and all of its forms.
    ...forms.map(([dexId, label, sprite, special]) => {
      const [, species, has, th] = byDex.get(dexId)!;
      const name = getFormName(species, label);
      const form = { label, species, sprite, special: Boolean(special) || getFusions(dexId).some((f) => f.label === label) };
      return { ...add({ kind: 'pokemon', dexId, name, has, th, form }, name), species: { name: species, th } };
    }),
    ...items.map(([id, name, th, kind]) => add({ kind: 'item', id, name, th, berry: kind === 1, held: kind === 2 }, id.startsWith('tm:') ? name.replace(/^TM /, '') : name, th)),
    ...moves.map(([id, name, th]) => add({ kind: 'move', id, name, th }, name, th)),
    ...abilities.map(([id, name, th]) => add({ kind: 'ability', id, name, th }, name, th)),
    ...biomes.map(([id, name, th]) => add({ kind: 'biome', id, name, th }, name, th)),
    // "forest", "forests" and "forest biomes" are the group as well.
    ...biomeGroups.map(([id, name, th, count]) => ({ ...add({ kind: 'biomeGroup', id, name, th, count }, name, th), words: [id, `${id}s`, `${id}biomes`, 'biomes'] })),
    ...places.map(([id, name, th]) => add({ kind: 'place', id, name, th }, name, th)),
    ...trainers.map(([id, name, region, role]) => add({ kind: 'trainer', id, name, region, role }, name)),
  ];
}

const indexes = new WeakMap<SearchData, SearchIndex>();
/** The index is made once and shared by the site search and the hints on the pages. */
export function getIndex(data: SearchData): SearchIndex {
  let index = indexes.get(data);
  if (!index) indexes.set(data, (index = createIndex(data)));
  return index;
}

/** Pages about a Pokémon that have something to show for it. */
export function getPokemonPages({ dexId, has }: { dexId: number; has: number }): PageTab[] {
  const pages: [PageTab, boolean][] = [
    ['legendary', Boolean(has & HAS.legendary)],
    ['spawns', !(has & HAS.legendary)],
    ['fossils', Boolean(has & HAS.fossils)],
    ['catching', true],
    ['alphas', Boolean(findAlphaKey(dexId))],
    ['fishing', Boolean(has & HAS.fishing)],
    ['ride', Boolean(has & HAS.ride)],
    ['builds', Boolean(has & HAS.builds)],
    ['counters', true],
    ['raid', Boolean(has & HAS.raid)],
    ['evolution', Boolean(has & HAS.evolution)],
    ['drops', Boolean(has & HAS.drops)],
    ['shiny', true],
  ];
  return pages.filter(([, known]) => known).map(([tab]) => tab);
}

/** Fewest typing mistakes (a wrong, missing, extra or swapped letter) between the query and the start of a name. */
function countMistakes(query: string, name: string, max: number): number {
  let before: number[] | null = null;
  let last = Array.from({ length: name.length + 1 }, (_, i) => i);
  for (let i = 1; i <= query.length; i++) {
    const row = [i];
    for (let j = 1; j <= name.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + Number(query[i - 1] !== name[j - 1]));
      if (before && j > 1 && query[i - 1] === name[j - 2] && query[i - 2] === name[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    if (Math.min(...row) > max) return Infinity;
    before = last;
    last = row;
  }
  return Math.min(...last);
}

interface Hit {
  entry: SearchEntry;
  rank: number;
  length: number;
}

function matchNames(index: SearchIndex, text: string): Hit[] {
  const query = slug(text);
  const move = /^tms?\s/i.test(text.trim()) ? slug(text.trim().replace(/^tms?\s+/i, '')) : '';
  const thai = hasThai(text);
  const dexId = /^#?\d+$/.test(text.trim()) ? Number(text.trim().replace('#', '')) : 0;
  const hits: Hit[] = [];
  for (const { entry, name, words, th, species } of index) {
    if (species && entry.kind === 'pokemon' && entry.form) {
      const rank = matchForm(species, entry.form.label, text);
      if (rank >= 0) hits.push({ entry, rank, length: name.length });
      continue;
    }
    const isMove = entry.kind === 'item' && entry.id.startsWith('tm:');
    let rank = -1;
    if (isMove && name === (move || query)) rank = 0.5;
    else if (isMove && move) rank = name.startsWith(move) ? 1 : name.includes(move) ? 3 : -1;
    else if (dexId && entry.kind === 'pokemon' && entry.dexId === dexId) rank = 0;
    else if (thai) {
      rank = matchThai(th, text);
      if (rank === 3 && !SPOKEN.includes(entry.kind)) rank = -1;
    }
    else if (!query) rank = -1;
    else if (name === query || (entry.kind === 'biomeGroup' && query !== 'biomes' && words.includes(query))) rank = 0;
    else if (name.startsWith(query)) rank = 1;
    else if (words.some((word) => word.startsWith(query))) rank = 2;
    else if (query.length > 2 && name.includes(query)) rank = 3;
    if (isMove && !move && rank >= 1) rank += TM_RANK;
    if (rank >= 0) hits.push({ entry, rank, length: name.length });
  }
  return hits;
}

function matchClose(index: SearchIndex, text: string): Hit[] {
  const thai = hasThai(text);
  const query = thai ? getThaiSound(text) : slug(text);
  if (query.length < 4) return [];
  const max = query.length > 6 ? 2 : 1;
  const hits: Hit[] = [];
  for (const { entry, name: latin, sound } of index) {
    const name = thai ? sound : latin;
    if (!name) continue;
    const mistakes = countMistakes(query, name, max);
    if (mistakes <= max) hits.push({ entry, rank: mistakes + Math.abs(name.length - query.length) / 100, length: name.length });
  }
  return hits;
}

function matchPages(text: string, tokens: string[]): Hit[] {
  const query = plain(text).trim();
  const thai = hasThai(query) ? query.replace(/\s/g, '') : '';
  return (Object.keys(KEYWORDS) as PageTab[]).flatMap((tab) => {
    const ranks = KEYWORDS[tab].map((word) => {
      if (word === query || word === thai) return 0;
      if (query.length > 1 && word.startsWith(thai || query)) return 1;
      if (tokens.includes(word) || (word.length > 2 && thai.includes(word) && /[\u0E00-\u0E7F]/.test(word))) return 2;
      return Infinity;
    });
    const rank = Math.min(...ranks);
    return rank < Infinity ? [{ entry: { kind: 'page', tab } as const, rank, length: 0 }] : [];
  });
}

/** Questions of the help page. */
function matchFaq(text: string, tokens: string[]): Hit[] {
  const query = plain(text).trim().replace(/\s+/g, ' ');
  const thai = query.replace(/\s/g, '');
  return FAQ.flatMap(({ id, words, first }) => {
    const ranks = words.map((word) => {
      if (word === query || word === thai) return 0;
      // While it is being typed.
      if (query.length > 2 && word.startsWith(hasThai(query) ? thai : query)) return 1;
      if (hasThai(word) ? thai.includes(word) : word.includes(' ') ? query.includes(word) : tokens.includes(word)) return 2;
      return Infinity;
    });
    const best = Math.min(...ranks);
    // After names that start with the text.
    const rank = first && best === 0 ? 0.5 : best + 1.5;
    return rank < Infinity ? [{ entry: { kind: 'faq', id } as const, rank, length: 0 }] : [];
  });
}

/** Waters and kinds of bait. `about` is false when fishing was only named as the topic, so all of them are offered. */
function matchFishing(text: string, tokens: string[]): { hits: Hit[]; about: boolean } {
  const query = plain(text).trim().replace(/\s+/g, ' ');
  const thai = query.replace(/\s/g, '');
  const has = (word: string) => (hasThai(word) ? thai.includes(word) : word.includes(' ') ? query.includes(word) : tokens.includes(word));
  // While it is being typed.
  const starts = (word: string) => query.length > 2 && word.startsWith(query);
  const fishing = FISH_WORDS.some(has);
  const bait = BAIT_NAMES.some(has);
  // "ป่าดงดิบ" is not "ป่า", and "ทะเลทราย" not "ทะเล": the longest word counts.
  const find = <K extends string>(all: Record<K, string[]>, typing: boolean) => {
    const found = (Object.entries(all) as [K, string[]][]).flatMap(([key, words]) => words.filter(has).map((word) => ({ key, word })));
    const kept = found.filter(({ word }) => !found.some((other) => other.word !== word && other.word.includes(word)));
    const exact = [...new Set(kept.map(({ key }) => key))];
    if (exact.length || !typing) return exact.map((key) => ({ key, rank: fishing || bait || kept.some(({ word }) => word === query) ? 0 : 2 }));
    return (Object.keys(all) as K[]).filter((key) => all[key].some(starts)).map((key) => ({ key, rank: 1 }));
  };
  const hit = (entry: SearchEntry, rank: number): Hit => ({ entry, rank, length: 0 });
  const waters = find(WATER_WORDS, !fishing && !bait).map(({ key, rank }) => hit({ kind: 'fishing', water: key }, rank));
  const baits = fishing || bait ? find(BAIT_WORDS, false).map(({ key, rank }) => hit({ kind: 'fishing', bait: key }, rank)) : [];
  if (waters.length || baits.length) return { hits: [...baits, ...waters], about: true };
  if (!fishing && !bait) return { hits: [], about: false };
  const allWaters = Object.keys(WATER_WORDS).map((water) => hit({ kind: 'fishing', water }, 1));
  const allBaits = Object.keys(BAIT_WORDS).map((group) => hit({ kind: 'fishing', bait: group }, 1));
  return { hits: bait && !fishing ? [...allBaits, ...allWaters] : [...allWaters, ...allBaits], about: false };
}

/** What is left of "garchomp shiny" or "Garchomp เกิดที่ไหน" without the words about pages. */
function getName(tokens: string[]): string {
  const known = [...Object.values(KEYWORDS), ...FAQ.map((q) => q.words)].flat();
  return tokens
    .filter((token) => !FILLER.has(token) && !known.some((word) => word === token || (/[\u0E00-\u0E7F]/.test(token) && word.length > 2 && token.includes(word))))
    .join(' ');
}

/** Thai has no spaces: finds the Pokémon in "ลาพลาซตกปลา". The longest name counts. */
function matchInside(index: SearchIndex, text: string): Hit[] {
  if (!hasThai(text)) return [];
  const query = getThaiSound(text);
  const found = index.filter(({ entry, sound }) => entry.kind === 'pokemon' && sound.length > 3 && query.includes(sound));
  const longest = Math.max(...found.map(({ sound }) => sound.length));
  return found.filter(({ sound }) => sound.length === longest).map(({ entry, name }) => ({ entry, rank: 1, length: name.length }));
}

export interface SearchGroup {
  kind: SearchKind;
  entries: SearchEntry[];
}
export interface SearchResult {
  groups: SearchGroup[];
  /** Nothing has this name; these are written almost like it. */
  close: boolean;
}

/** Without an index, while it loads, only pages are found. */
export function search(index: SearchIndex | null, text: string): SearchResult {
  // "garchompเกิดที่ไหน" is two words as well.
  const tokens = plain(text).replace(/([a-z0-9])([\u0E00-\u0E7F])|([\u0E00-\u0E7F])([a-z0-9])/g, '$1$3 $2$4').split(/\s+/).filter(Boolean);
  const pages = matchPages(text, tokens);
  const faq = matchFaq(text, tokens);
  const fishing = matchFishing(text, tokens);
  let names = index ? matchNames(index, text) : [];
  let close = false;
  if (index && !names.length) {
    names = matchInside(index, text);
    if (names.length) fishing.hits = [];
  }
  if (index && !names.length && !fishing.about) {
    const name = getName(tokens);
    if (name) {
      names = matchNames(index, name);
      // A question is not a misspelled name.
      if (!names.length && !faq.length) {
        names = matchClose(index, name);
        close = names.length > 0;
      }
      // "Lapras ตกปลา" asks about Lapras only.
      if (names.length) fishing.hits = [];
    }
  }
  const hits = [...names, ...pages, ...faq, ...fishing.hits].sort(
    (a, b) => a.rank - b.rank || (a.entry.kind === 'pokemon' && b.entry.kind === 'pokemon' ? a.entry.dexId - b.entry.dexId : a.length - b.length),
  );
  // The kind with the best match comes first. After a name, pages are only a hint.
  const best = (kind: SearchKind) => hits.find((h) => h.entry.kind === kind)?.rank ?? Infinity;
  const groups = KIND_ORDER.map((kind) => ({ kind, entries: hits.filter((h) => h.entry.kind === kind).map((h) => h.entry) }))
    .filter((group) => group.entries.length)
    .sort((a, b) => best(a.kind) - best(b.kind));
  return { groups, close };
}

/** What the search box of each page looks through. */
const OWN: Partial<Record<PageTab, SearchKind[]>> = {
  spawns: ['pokemon'],
  forms: ['pokemon'],
  legendary: ['pokemon'],
  raid: ['pokemon'],
  ride: ['pokemon'],
  drops: ['item', 'pokemon'],
  items: ['item'],
  berries: ['item'],
  held: ['item'],
  moves: ['move'],
  abilities: ['ability'],
  biomes: ['biome', 'biomeGroup'],
  places: ['place'],
};

/** The page something is best opened on, coming from another one. */
export function getEntryPage(entry: SearchEntry, from?: PageTab): PageTab {
  switch (entry.kind) {
    case 'pokemon':
      if (entry.form) return entry.form.special ? 'forms' : 'spawns';
      return getPokemonPages(entry).find((tab) => tab !== from) ?? 'spawns';
    case 'item':
      return entry.berry ? 'berries' : 'items';
    case 'move':
      return 'moves';
    case 'ability':
      return 'abilities';
    case 'biome':
    case 'biomeGroup':
      return 'biomes';
    case 'place':
      return 'places';
    case 'trainer':
      return 'trainers';
    case 'fishing':
      return 'fishing';
    case 'faq':
      return 'help';
    case 'page':
      return entry.tab;
  }
}

export interface ElsewhereHit {
  entry: SearchEntry;
  /** The page itself when the name was only misspelled. */
  target: PageTab;
}

/** Opens its own details, on whatever page. */
export const isForm = (entry: SearchEntry) => entry.kind === 'pokemon' && Boolean(entry.form);
const isOn = (entry: SearchEntry, tab: PageTab) => entry.kind !== 'item' || (tab === 'berries' ? entry.berry : tab !== 'held' || entry.held);

/** For the search box of one page: what the typed text is on the other pages. When the page has results of its own, only whole names count. */
export function findElsewhere(index: SearchIndex, text: string, tab: PageTab, hasOwn: boolean): { close: boolean; hits: ElsewhereHit[] } {
  const own = OWN[tab] ?? [];
  const unique = (hits: ElsewhereHit[], most: number) => hits.filter((h, i) => hits.findIndex((o) => getKey(o.entry) === getKey(h.entry)) === i).slice(0, most);
  if (hasOwn) {
    const hits = matchNames(index, text)
      .filter(({ entry, rank }) => rank < 1 && ((entry.kind === 'item' && !(tab === 'held' && entry.held)) || !own.includes(entry.kind)))
      .map(({ entry }) => ({ entry, target: getEntryPage(entry, tab) }));
    return { close: false, hits: unique(hits.filter((h) => h.target !== tab), 3) };
  }
  const { groups, close } = search(index, text);
  // Half a group's name finds no biome yet.
  const biomeGroups = tab === 'biomes' ? groups.find(({ kind }) => kind === 'biomeGroup') : undefined;
  if (biomeGroups) return { close: true, hits: biomeGroups.entries.slice(0, 6).map((entry) => ({ entry, target: tab })) };
  const hits = groups.flatMap(({ kind, entries }) => {
    const mine = own.includes(kind);
    // "Fire Stone" is not its ore or its block.
    const exact = entries.filter((e) => 'name' in e && (slug(e.name) || null) === slug(text));
    return (exact.length ? exact : entries)
      .map((entry) => ({ entry, target: close && mine && isOn(entry, tab) && !isForm(entry) ? tab : getEntryPage(entry, tab) }))
      .filter((h) => (close && mine) || isForm(h.entry) || h.target !== tab)
      .slice(0, kind === 'page' || kind === 'fishing' || kind === 'faq' ? 1 : 3);
  });
  // A misspelled name of this page is the likeliest.
  if (close) hits.sort((a, b) => Number(b.target === tab) - Number(a.target === tab));
  return { close, hits: unique(hits, 6) };
}

const RECENT_KEY = 'bimuverse-recent';
const RECENT_COUNT = 6;

export function readRecent(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter((key) => typeof key === 'string').slice(0, RECENT_COUNT) : [];
  } catch {
    return [];
  }
}

export function saveRecent(key: string): void {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([key, ...readRecent().filter((k) => k !== key)].slice(0, RECENT_COUNT)));
  } catch {
    // Storage can be blocked; the list is a convenience.
  }
}

export function clearRecent(): void {
  try {
    localStorage.removeItem(RECENT_KEY);
  } catch {
    // See above.
  }
}
