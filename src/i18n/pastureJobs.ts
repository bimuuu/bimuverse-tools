import type { Language } from '../types';

export type PastureJobKind = 'make' | 'harvest' | 'help';

interface PastureJobText {
  /** Job ids of the Cobbleworkers mod that read as one job to a player. */
  ids: string[];
  kind: PastureJobKind;
  text: Record<Language, { name: string; does: string }>;
}

export const PASTURE_JOBS: PastureJobText[] = [
  {
    ids: ['pickup_looter'],
    kind: 'make',
    text: {
      th: { name: 'เก็บของหายาก', does: 'หาหินวิวัฒนาการ ไอเทมถือ Poké Ball Exp. Candy อัญมณี และยามาให้ ครั้งละหมวด' },
      en: { name: 'Finds treasure', does: 'Brings evolution stones, held items, Poké Balls, Exp. Candy, gems or medicine, one kind at a time' },
    },
  },
  {
    ids: ['dive_looter'],
    kind: 'make',
    text: {
      th: { name: 'ดำน้ำหาสมบัติ', does: 'หา Relic Coin บอล อัญมณี และทองจากใต้น้ำ' },
      en: { name: 'Dives for treasure', does: 'Brings Relic Coins, balls, gems and gold from the water' },
    },
  },
  {
    ids: ['archaeologist'],
    kind: 'make',
    text: {
      th: { name: 'ขุดหาแร่และฟอสซิล', does: 'ขุดดิน กรวด หรือโคลนใกล้ ๆ ได้แร่ กระดูก และบางครั้งได้ฟอสซิล' },
      en: { name: 'Digs for ore and fossils', does: 'Digs nearby dirt, gravel or mud for ore, bones and sometimes a fossil' },
    },
  },
  {
    ids: ['fishing_looter'],
    kind: 'make',
    text: {
      th: { name: 'จับปลา', does: 'ได้ปลาและของแบบเดียวกับการตกปลาปกติ' },
      en: { name: 'Fishes', does: 'Brings fish and the usual fishing finds' },
    },
  },
  {
    ids: ['honey_generation', 'honey_collection'],
    kind: 'make',
    text: {
      th: { name: 'ทำรวงผึ้ง', does: 'เติมน้ำผึ้งในรังผึ้งใกล้ ๆ แล้วเก็บ Honeycomb เมื่อเต็ม' },
      en: { name: 'Makes honeycomb', does: 'Fills nearby beehives with honey and collects the honeycomb once full' },
    },
  },
  {
    ids: ['lava_generator'],
    kind: 'make',
    text: {
      th: { name: 'ทำลาวา', does: 'เติมลาวาในหม้อ (Cauldron) เปล่า' },
      en: { name: 'Makes lava', does: 'Fills empty cauldrons with lava' },
    },
  },
  {
    ids: ['water_generator'],
    kind: 'make',
    text: {
      th: { name: 'เติมน้ำ', does: 'เติมน้ำในหม้อ (Cauldron) เปล่า' },
      en: { name: 'Makes water', does: 'Fills empty cauldrons with water' },
    },
  },
  {
    ids: ['powder_snow_generator'],
    kind: 'make',
    text: {
      th: { name: 'ทำหิมะผง', does: 'เติม Powder Snow ในหม้อ (Cauldron) เปล่า' },
      en: { name: 'Makes powder snow', does: 'Fills empty cauldrons with powder snow' },
    },
  },
  {
    ids: ['crops_harvester', 'hearty_grains_harvester'],
    kind: 'harvest',
    text: {
      th: { name: 'เก็บพืชไร่', does: 'เก็บข้าวสาลี แครอต มันฝรั่ง Hearty Grains, Medicinal Leek, Vivichoke และ Revival Herb ที่โตเต็มที่' },
      en: { name: 'Harvests crops', does: 'Picks ripe wheat, carrots, potatoes, Hearty Grains, Medicinal Leek, Vivichoke and Revival Herb' },
    },
  },
  {
    ids: ['berry_harvester', 'bush_harvester'],
    kind: 'harvest',
    text: {
      th: { name: 'เก็บเบอร์รี', does: 'เก็บเบอร์รีของ Cobblemon, Sweet Berries และ Galarica Nuts ที่สุกแล้ว' },
      en: { name: 'Picks berries', does: 'Picks ripe Cobblemon berries, Sweet Berries and Galarica Nuts' },
    },
  },
  {
    ids: ['apricorn_harvester'],
    kind: 'harvest',
    text: {
      th: { name: 'เก็บ Apricorn', does: 'เก็บ Apricorn ที่สุกจากต้น ใช้ทำ Poké Ball' },
      en: { name: 'Picks Apricorns', does: 'Picks ripe Apricorns from the trees, for Poké Balls' },
    },
  },
  {
    ids: ['mint_harvester'],
    kind: 'harvest',
    text: {
      th: { name: 'เก็บมินต์', does: 'เก็บมินต์ที่โตเต็มที่ ใช้เปลี่ยนผลของนิสัย' },
      en: { name: 'Picks mints', does: 'Picks fully grown mints, which change nature effects' },
    },
  },
  {
    ids: ['netherwart_harvester'],
    kind: 'harvest',
    text: {
      th: { name: 'เก็บ Nether Wart', does: 'เก็บ Nether Wart ที่โตเต็มที่ ใช้ปรุงยา' },
      en: { name: 'Harvests Nether Wart', does: 'Picks fully grown Nether Wart, for potions' },
    },
  },
  {
    ids: ['verdroot_harvester', 'mistleaf_harvester'],
    kind: 'harvest',
    text: {
      th: { name: 'เก็บ Verdroot และ Mistleaf', does: 'เก็บต้นที่โตแล้ว และปลูกเมล็ดให้ใหม่' },
      en: { name: 'Harvests Verdroot and Mistleaf', does: 'Picks the grown plants and replants the seed' },
    },
  },
  {
    ids: ['lucibell_harvester'],
    kind: 'harvest',
    text: {
      th: { name: 'เก็บ Lucibell', does: 'เก็บต้นที่โตแล้ว และปลูกเมล็ดให้ใหม่' },
      en: { name: 'Harvests Lucibell', does: 'Picks the grown plants and replants the seed' },
    },
  },
  {
    ids: ['voltaconia_harvester'],
    kind: 'harvest',
    text: {
      th: { name: 'เก็บ Voltaconia', does: 'เก็บต้นที่โตแล้ว และปลูกเมล็ดให้ใหม่' },
      en: { name: 'Harvests Voltaconia', does: 'Picks the grown plants and replants the seed' },
    },
  },
  {
    ids: ['tumblestone_harvester', 'black_tumblestone_harvester', 'sky_tumblestone_harvester'],
    kind: 'harvest',
    text: {
      th: { name: 'เก็บ Tumblestone', does: 'เก็บ Tumblestone ทั้ง 3 สีที่โตเต็มที่ และปล่อยให้งอกใหม่' },
      en: { name: 'Harvests Tumblestone', does: 'Collects all three grown Tumblestones and lets them regrow' },
    },
  },
  {
    ids: ['amethyst_harvester'],
    kind: 'harvest',
    text: {
      th: { name: 'เก็บอเมทิสต์', does: 'เก็บ Amethyst Cluster ที่โตเต็มที่' },
      en: { name: 'Harvests amethyst', does: 'Collects fully grown Amethyst Clusters' },
    },
  },
  {
    ids: ['item_gatherer'],
    kind: 'help',
    text: {
      th: { name: 'เก็บของที่ตกพื้น', does: 'เก็บไอเทมบนพื้นไปใส่หีบ เหมาะเลี้ยงคู่กับตัวที่ดรอปของ' },
      en: { name: 'Gathers dropped items', does: 'Carries items from the ground to a chest. Good next to Pokémon that drop things' },
    },
  },
  {
    ids: ['fuel_generator'],
    kind: 'help',
    text: {
      th: { name: 'เติมไฟเตาเผา', does: 'เติมเชื้อเพลิงให้ Furnace, Blast Furnace และ Smoker ที่มีของอยู่' },
      en: { name: 'Fuels furnaces', does: 'Fuels furnaces, blast furnaces and smokers that have something in them' },
    },
  },
  {
    ids: ['brewing_stand_fuel_generator'],
    kind: 'help',
    text: {
      th: { name: 'เติมไฟแท่นปรุงยา', does: 'เติมเชื้อเพลิงให้ Brewing Stand' },
      en: { name: 'Fuels brewing stands', does: 'Adds fuel to Brewing Stands' },
    },
  },
  {
    ids: ['irrigator'],
    kind: 'help',
    text: {
      th: { name: 'รดน้ำแปลง', does: 'ทำให้ดินเพาะปลูกชุ่มน้ำ' },
      en: { name: 'Waters farmland', does: 'Keeps farmland wet' },
    },
  },
  {
    ids: ['extinguisher'],
    kind: 'help',
    text: {
      th: { name: 'ดับไฟ', does: 'ดับไฟที่ไหม้อยู่ใกล้ ๆ' },
      en: { name: 'Puts out fires', does: 'Extinguishes fire nearby' },
    },
  },
  {
    ids: ['healer'],
    kind: 'help',
    text: {
      th: { name: 'ฟื้นฟูผู้เล่น', does: 'ให้ผล Regeneration กับผู้เล่นที่อยู่ใกล้' },
      en: { name: 'Heals players', does: 'Gives Regeneration to players nearby' },
    },
  },
  {
    ids: ['fletcher'],
    kind: 'help',
    text: {
      th: { name: 'อาบยาพิษลูกธนู', does: 'เปลี่ยนลูกธนูที่ตกพื้นเป็นธนูพิษ' },
      en: { name: 'Poisons arrows', does: 'Turns arrows on the ground into Arrows of Poison' },
    },
  },
  {
    ids: ['rain_dancer'],
    kind: 'help',
    text: {
      th: { name: 'เรียกฝน', does: 'เปลี่ยนอากาศเป็นฝนตก' },
      en: { name: 'Calls rain', does: 'Changes the weather to rain' },
    },
  },
];
