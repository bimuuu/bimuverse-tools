import type { FaqGroup, FaqId, PageTab } from '../types';
import type { PowerId } from './powers';

export interface FaqEntry {
  id: FaqId;
  group: FaqGroup;
  /** Pages that go with the answer. */
  pages: PageTab[];
  /** What the Powers page opens on. */
  power?: PowerId;
  /** Has the button for what to read first. */
  guide?: boolean;
  /** Ends with the button for reports. */
  feedback?: boolean;
  /** Comes before names when one of its words is all that was typed: many names start with "Tera". */
  first?: boolean;
  /** Other words for the question. They work in both languages, whichever is shown. */
  words: string[];
}

export const FAQ_GROUPS: FaqGroup[] = ['find', 'read', 'site'];

/** The questions in the order of the page: what people get stuck on most comes first. The texts are in translations.ts. */
export const FAQ: FaqEntry[] = [
  { id: 'new', group: 'find', pages: ['start'], guide: true, words: ['new here', 'beginner', 'beginners', 'newbie', 'beginner guide', 'guide', 'what to read', 'where to start', 'basics', 'tutorial', 'glossary', 'stab', 'what is ev', 'what is iv', 'มือใหม่', 'เพิ่งเริ่ม', 'เริ่มตรงไหน', 'อ่านอะไรก่อน', 'ควรอ่าน', 'คู่มือ', 'ไกด์', 'ไม่รู้จะเริ่ม', 'คำศัพท์', 'สอนเล่น'] },
  { id: 'missing', group: 'find', pages: ['spawns', 'food'], words: ['not spawning', "doesn't spawn", 'wont spawn', "won't spawn", 'no spawn', "can't find", 'cant find', 'ไม่เกิด', 'ไม่ยอมเกิด', 'หาไม่เจอ', 'ไม่เจอ', 'ไม่โผล่'] },
  { id: 'where', group: 'find', pages: ['spawns'], words: ['where to find', 'how to find', 'find pokemon', 'หายังไง', 'หาอย่างไร', 'หาที่ไหน'] },
  { id: 'names', group: 'find', pages: ['spawns', 'biomes', 'items'], words: ["don't know the name", 'dont know the name', 'unknown name', 'forgot name', 'ไม่รู้ชื่อ', 'จำชื่อไม่ได้', 'ลืมชื่อ'] },
  { id: 'many', group: 'find', pages: ['hunt'], words: ['several', 'many pokemon', 'multiple pokemon', 'one trip', 'หลายตัว', 'รอบเดียว'] },
  { id: 'item', group: 'find', pages: ['items', 'places'], words: ['where to get', 'how to get', 'find item', 'ได้จากไหน', 'หาไอเทมยังไง', 'ซื้อที่ไหน'] },
  { id: 'powers', group: 'find', pages: ['powers'], words: ['no mega button', 'mega button', "can't mega", 'cant mega', "can't mega evolve", 'mega not working', 'no dynamax button', 'dynamax button', "can't dynamax", 'cant dynamax', 'dynamax not working', 'no z-move button', 'z-move button', "can't use z-move", 'z-move not working', 'no tera button', 'tera button', "can't tera", 'cant tera', 'tera not working', 'ปุ่มไม่ขึ้น', 'ไม่มีปุ่ม', 'ปุ่ม mega', 'ปุ่ม tera', 'ปุ่ม dynamax', 'กด mega ไม่ได้', 'mega ไม่ได้', 'dynamax ไม่ได้', 'tera ไม่ได้', 'ใช้ z-move ไม่ได้'] },
  { id: 'bag', group: 'find', pages: ['trainers', 'builds'], words: ['use items', 'use item', "can't use item", "can't use items", 'cant use item', 'cant use items', 'item limit', 'item not working', "can't heal", 'cant heal', "can't use potion", 'cant use potion', 'use potion', 'bag', 'gym item', 'ใช้ไอเทมไม่ได้', 'ใช้ยาไม่ได้', 'ใช้ยา', 'ใช้ไอเทม', 'กดยาไม่ได้', 'ฮีลไม่ได้', 'รักษาไม่ได้', 'จำกัดไอเทม', 'ไอเทมตอนสู้'] },
  { id: 'weak', group: 'find', pages: ['builds', 'counters'], words: ["can't beat", 'cant beat', 'keep losing', 'lose to', 'team too weak', 'weak team', 'who to replace', 'replace pokemon', 'change team', 'better team', 'สู้ไม่ไหว', 'สู้ไม่ได้', 'แพ้ตลอด', 'แพ้ยิม', 'ทีมอ่อน', 'เปลี่ยนตัวไหน', 'ควรเปลี่ยนตัว', 'หาตัวแทน', 'ตัวแทน', 'เปลี่ยนทีม'] },
  { id: 'next', group: 'find', pages: ['start', 'journey'], words: ['what next', 'what to do', 'where to go', 'stuck', 'ทำอะไรต่อ', 'ไปไหนต่อ', 'ไปต่อไม่ถูก', 'เริ่มยังไง'] },
  { id: 'percent', group: 'read', pages: ['spawns'], words: ['%', 'percent', 'percentage', 'spawn chance', 'spawn rate', 'chance', 'เปอร์เซ็นต์', 'เปอเซ็น', 'โอกาสเกิด', '%การเกิด', 'อัตราเกิด'] },
  { id: 'keys', group: 'find', pages: ['tools'], words: ['which key', 'what key', 'what button', 'keybind', 'controls', 'send out', 'open pc', 'get off', 'dismount', 'ปุ่มอะไร', 'กดอะไร', 'กดปุ่มไหน', 'เปิดพีซี', 'ลงจากหลัง', 'ส่งโปเกม่อน'] },
  { id: 'pokenav', group: 'read', pages: ['spawns'], words: ['pokenav', 'poke nav', 'cobblenav', 'apply bucket chance', 'bucket', 'โปเกแนฟ', 'โปเกแนป', 'ไม่ตรงกับเกม', '%ไม่ตรง'] },
  { id: 'tera', group: 'read', pages: ['powers', 'upgrade', 'type-chart'], power: 'tera', first: true, words: ['tera', 'terastal', 'terastallize', 'tera type', 'stellar tera', 'tera stellar', 'เทรา', 'เทร่า', 'เทอรา', 'ธาตุ tera', 'แปลงธาตุ'] },
  { id: 'forms', group: 'read', pages: ['spawns', 'forms'], words: ['regional form', 'regional forms', 'alolan', 'alola', 'galarian', 'galar', 'hisuian', 'hisui', 'paldean', 'paldea', 'อโลลา', 'กาลาร์', 'ฮิซุย', 'พัลเดีย', 'ร่างภูมิภาค'] },
  { id: 'legend', group: 'read', pages: ['legendary'], words: ['legendary spawn', 'legendary chance', 'ตำนานเกิดที่ไหน', 'ตัวในตำนานไม่เกิด'] },
  { id: 'alpha', group: 'read', pages: ['alphas'], words: ['alpha', 'alphas', 'what is alpha', 'huge pokemon', 'giant pokemon', 'big pokemon', 'glowing eyes', 'red eyes', 'high level', 'higher level', 'too strong', 'no reward', 'no rewards', 'อัลฟ่า', 'อัลฟา', 'ตัวใหญ่', 'ตัวยักษ์', 'ตาเรืองแสง', 'ตาแดง', 'เลเวลสูง', 'จ่าฝูง', 'ไม่ได้ของ', 'ไม่ได้รางวัล'] },
  { id: 'groups', group: 'read', pages: ['biomes'], words: ['all forest biomes', 'all biomes', 'biome group', 'กลุ่มไบโอม'] },
  { id: 'saved', group: 'site', pages: ['plans', 'builds', 'journey'], words: ['save', 'saved', 'lost', 'progress', 'new device', 'other device', 'sync', 'login', 'account', 'บันทึก', 'เซฟ', 'ข้อมูลหาย', 'ทีมหาย', 'เปลี่ยนเครื่อง', 'ล็อกอิน'] },
  { id: 'install', group: 'site', pages: ['plans'], words: ['install', 'app', 'home screen', 'phone', 'mobile', 'download', 'android', 'iphone', 'ติดตั้ง', 'แอป', 'แอพ', 'หน้าจอโฮม', 'มือถือ', 'ดาวน์โหลด', 'ไอโฟน', 'แอนดรอยด์'] },
  { id: 'share', group: 'site', pages: ['builds', 'hunt'], words: ['share', 'send', 'copy link', 'link', 'แชร์', 'ส่งให้เพื่อน', 'ลิงก์', 'ลิ้ง'] },
  { id: 'server', group: 'site', pages: ['about'], words: ['server', 'version', 'different', 'เซิร์ฟเวอร์', 'เซิฟ', 'เวอร์ชัน', 'ไม่เหมือนในเกม'] },
  { id: 'wrong', group: 'site', pages: [], feedback: true, words: ['wrong', 'bug', 'report', 'mistake', 'feedback', 'ข้อมูลผิด', 'แจ้งปัญหา', 'แจ้งข้อผิดพลาด', 'บั๊ก', 'เสนอแนะ'] },
];

export const getFaq = (id: string): FaqEntry | undefined => FAQ.find((q) => q.id === id);
