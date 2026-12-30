import type { MoneyData } from '../types';
import type { MoneyWayId } from '../utils/money';

interface Guide {
  name: string;
  /** One line on the card: what it takes. */
  need: string;
  steps: (data: MoneyData) => string[];
}
const n = (value: number) => Math.round(value).toLocaleString('en-US');
const price = (data: MoneyData, id: string) => n(data.items[id].price);
const COIN = 'cobblemon:relic_coin';
const SACK = 'cobblemon:relic_coin_sack';

const RAID_EN = (data: MoneyData) => [
  'Everyone who gets the reward is paid the full amount.',
  `A crystal can be beaten ${data.raidRules.clears} times in total before it resets, once per player. It resets every ${data.raidRules.hours} hours of play.`,
  'Crystals change stars when they reset, so remember where several of them are and visit them in turn.',
];
const RAID_TH = (data: MoneyData) => [
  'ทุกคนที่ได้รางวัลได้เงินเต็มจำนวน ไม่ต้องหารกัน',
  `คริสตัลหนึ่งอันชนะได้รวม ${data.raidRules.clears} ครั้งก่อนรีเซ็ต แต่ละคนชนะได้ครั้งเดียว และรีเซ็ตทุก ${data.raidRules.hours} ชั่วโมงที่เล่น`,
  'ระดับดาวเปลี่ยนทุกครั้งที่รีเซ็ต จำตำแหน่งไว้หลายอันแล้ววนไปทีละอัน',
];
const REMATCH_EN = 'The one you beat will not fight you again, but a new one takes the place once they are gone: after about 5 minutes out of your sight, with the area still loaded.';
const REMATCH_TH = 'คนที่แพ้แล้วจะไม่สู้ซ้ำ แต่จะมีคนใหม่มาแทนเมื่อคนเดิมหายไป คือเมื่อเรามองไม่เห็นเขาราว 5 นาที โดยพื้นที่นั้นยังโหลดอยู่';

export const MONEY_GUIDES: Record<'en' | 'th', Record<MoneyWayId, Guide>> = {
  en: {
    wild: {
      name: 'Wild Pokémon',
      need: 'Any team. Higher levels pay far more',
      steps: () => ['Win a battle against a wild Pokémon. Catching it during the battle pays the same.', 'Twice the level pays four times as much, so fight the highest level you can beat.', 'Running away, or catching without a battle, pays nothing.'],
    },
    raidsLow: { name: 'Raids, 1–3 ★', need: 'A few Pokémon of Lv. 20–40', steps: RAID_EN },
    emeralds: {
      name: 'Emeralds from villagers',
      need: 'Villagers who buy crops or sticks',
      steps: (d) => [
        'Trade with villagers as in normal Minecraft: farmers buy crops and fletchers buy sticks for emeralds.',
        `Sell the emeralds to a Cobble Merchant for ${price(d, 'minecraft:emerald')} each.`,
        `Craft 9 emeralds into a block first. A block sells for ${price(d, 'minecraft:emerald_block')}, a little more than 9 emeralds.`,
        'Villagers run out of trades for a while, so several of them earn more.',
      ],
    },
    gyms: { name: 'Gyms and the Elite Four', need: 'Your own level must not be over the level cap', steps: () => ['The whole team counts, not only the Pokémon you knocked out. That is why trainers pay so much more than wild Pokémon.', REMATCH_EN] },
    ppUp: {
      name: 'Make and sell PP Up',
      need: 'A small farm and a Brewing Stand',
      steps: (d) => [
        'Plant Vivichoke Seeds. A grown plant gives a Vivichoke and the seeds back.',
        'Plant Medicinal Leeks on water.',
        'Cook a Medicinal Leek with a Glass Bottle in a Campfire Pot to get a Medicinal Brew.',
        'Brew the Medicinal Brew with a Vivichoke in a Brewing Stand to get a PP Up. The stand takes three bottles at once.',
        `Sell it for ${price(d, 'cobblemon:pp_up')}. Do not turn it into HP Up, Protein and the like: they sell for the same.`,
        `PP Max sells for ${price(d, 'cobblemon:pp_max')}, but only pays off if you find the Energy Root. Buying one costs more than you gain.`,
      ],
    },
    raidsMid: { name: 'Raids, 4–5 ★', need: 'A strong Pokémon of about Lv. 50–75', steps: RAID_EN },
    champions: { name: 'Champions', need: 'The league of a region, and a Lv. 100 team', steps: () => ['Every champion has six Pokémon of Lv. 100, so all of them pay the same.', REMATCH_EN] },
    gimmighoul: {
      name: 'Gimmighoul in a Pasture',
      need: 'Gimmighoul and a Pasture Block',
      steps: (d) => [
        'Catch Gimmighoul with its chest in Cobblemon ruins or Gimmighoul Towers. The roaming one without a chest gives only 1 coin at a time.',
        `Put it in a Pasture Block, up to ${d.pasture.slots} of them. Each gives ${d.pasture.min}–${d.pasture.max} Relic Coins about ${d.pasture.perHour} times an hour.`,
        `Raise its friendship. At the maximum it gives ×${1 + d.pasture.friendshipBonus}.`,
        'Stay close enough to keep the area loaded, and pick the coins up: drops stop when too many lie around.',
        `Pack 81 coins into a Relic Coin Sack before you sell. A sack sells for ${price(d, SACK)}, the loose coins for ${n(81 * d.items[COIN].price)}.`,
        'There is no need to evolve it. Gholdengo gives the same.',
      ],
    },
    raidsHigh: { name: 'Raids, 6–7 ★', need: 'Lv. 100, and better with friends', steps: RAID_EN },
    dive: {
      name: 'Diving for coins',
      need: 'A Pokémon that knows Dive, in water',
      steps: (d) => [`Keep a Pokémon that knows Dive in a Pasture Block by the water. It brings about ${d.dive.average} Relic Coins every ${d.dive.seconds / 60} minutes.`, 'This job comes from Cobbleworkers, an add-on that is not part of COBBLEVERSE.'],
    },
    expeditions: {
      name: 'Expedition Board',
      need: 'Strong Pokémon you do not need for a while',
      steps: (d) => ['Send Pokémon out from an Expedition Board and collect the money when they are back. Longer trips need a higher rank.', `A great result pays ×${d.great}, a partial one half, and a failure nothing.`, 'The board comes from Cobblemon Expeditions, an add-on that is not part of COBBLEVERSE.'],
    },
  },
  th: {
    wild: {
      name: 'โปเกม่อนป่า',
      need: 'ทีมไหนก็ได้ เลเวลยิ่งสูงยิ่งได้มาก',
      steps: () => ['สู้ชนะโปเกม่อนป่า หรือจับได้ระหว่างสู้ ได้เงินเท่ากัน', 'เลเวลสูงขึ้น 2 เท่า ได้เงิน 4 เท่า จึงควรสู้กับตัวเลเวลสูงสุดที่ชนะไหว', 'หนี หรือจับโดยไม่ได้สู้ ไม่ได้เงิน'],
    },
    raidsLow: { name: 'Raid 1–3 ★', need: 'โปเกม่อนราว Lv. 20–40', steps: RAID_TH },
    emeralds: {
      name: 'มรกตจากชาวบ้าน',
      need: 'ชาวบ้านที่รับซื้อพืชผลหรือแท่งไม้',
      steps: (d) => [
        'แลกของกับชาวบ้านเหมือน Minecraft ปกติ เช่น ชาวนารับซื้อพืชผล ช่างทำธนูรับซื้อแท่งไม้',
        `ขายมรกตให้ Cobble Merchant เม็ดละ ${price(d, 'minecraft:emerald')}`,
        `รวม 9 เม็ดเป็นบล็อกมรกตก่อนขาย ได้ ${price(d, 'minecraft:emerald_block')} มากกว่าขายแยกเล็กน้อย`,
        'ชาวบ้านแต่ละคนรับแลกได้จำกัดในแต่ละช่วง มีหลายคนจะได้มากกว่า',
      ],
    },
    gyms: { name: 'ยิมและจตุรเทพ', need: 'เลเวลของเราต้องไม่เกินเพดานเลเวล', steps: () => ['คิดเลเวลทั้งทีมของเทรนเนอร์รวมกัน จึงได้มากกว่าโปเกม่อนป่ามาก', REMATCH_TH] },
    ppUp: {
      name: 'ทำ PP Up ขาย',
      need: 'แปลงปลูกเล็ก ๆ กับ Brewing Stand',
      steps: (d) => [
        'ปลูก Vivichoke Seeds ต้นที่โตเต็มที่ให้ Vivichoke และได้เมล็ดคืน',
        'ปลูก Medicinal Leek บนน้ำ',
        'ใส่ Medicinal Leek กับขวดแก้วในหม้อ Campfire Pot จะได้ Medicinal Brew',
        'ปรุง Medicinal Brew กับ Vivichoke ที่ Brewing Stand จะได้ PP Up ใส่ได้ครั้งละ 3 ขวด',
        `ขายได้ขวดละ ${price(d, 'cobblemon:pp_up')} ไม่ต้องทำต่อเป็น HP Up หรือ Protein เพราะขายได้เท่ากัน`,
        `PP Max ขายได้ ${price(d, 'cobblemon:pp_max')} แต่คุ้มเฉพาะเมื่อหา Energy Root ได้เอง ถ้าซื้อจะขาดทุน`,
      ],
    },
    raidsMid: { name: 'Raid 4–5 ★', need: 'ตัวเก่งราว Lv. 50–75', steps: RAID_TH },
    champions: { name: 'แชมเปี้ยน', need: 'ลีกของภาคนั้น และทีม Lv. 100', steps: () => ['แชมเปี้ยนทุกคนมีโปเกม่อน Lv. 100 ครบ 6 ตัว จึงได้เงินเท่ากัน', REMATCH_TH] },
    gimmighoul: {
      name: 'เลี้ยง Gimmighoul ใน Pasture',
      need: 'Gimmighoul กับ Pasture Block',
      steps: (d) => [
        'จับ Gimmighoul ร่างที่อยู่ในหีบ ใน Cobblemon ruins หรือ Gimmighoul Towers ร่าง Roaming ที่ไม่มีหีบให้ครั้งละ 1 เหรียญเท่านั้น',
        `ใส่ใน Pasture Block ได้สูงสุด ${d.pasture.slots} ตัว แต่ละตัวให้ Relic Coin ${d.pasture.min}–${d.pasture.max} เหรียญ ราว ${d.pasture.perHour} ครั้งต่อชั่วโมง`,
        `เลี้ยงให้สนิทขึ้น สนิทเต็มได้ ×${1 + d.pasture.friendshipBonus}`,
        'ต้องอยู่ใกล้พอให้พื้นที่โหลดอยู่ และคอยเก็บเหรียญ ถ้าของกองบนพื้นมากเกินไปจะหยุดดรอป',
        `รวม 81 เหรียญเป็น Relic Coin Sack ก่อนขาย ได้ ${price(d, SACK)} ถ้าขายแยกได้ ${n(81 * d.items[COIN].price)}`,
        'ไม่ต้องวิวัฒนาการ Gholdengo ให้เท่ากัน',
      ],
    },
    raidsHigh: { name: 'Raid 6–7 ★', need: 'Lv. 100 และควรมีเพื่อนช่วย', steps: RAID_TH },
    dive: {
      name: 'ให้โปเกม่อนดำน้ำหาเหรียญ',
      need: 'ตัวที่ใช้ท่า Dive ได้ และต้องอยู่ในน้ำ',
      steps: (d) => [`เลี้ยงตัวที่มีท่า Dive ใน Pasture Block ใกล้น้ำ ได้ Relic Coin เฉลี่ย ${d.dive.average} เหรียญทุก ${d.dive.seconds / 60} นาที`, 'งานนี้มาจาก Cobbleworkers ซึ่งเป็นส่วนเสริม ไม่ได้มากับ COBBLEVERSE'],
    },
    expeditions: {
      name: 'Expedition Board',
      need: 'ตัวเก่งที่ยังไม่ต้องใช้',
      steps: (d) => ['ส่งโปเกม่อนออกสำรวจที่ Expedition Board แล้วรับเงินเมื่อกลับมา ภารกิจที่นานกว่าต้องมีแรงก์สูงกว่า', `ผลดีเยี่ยมได้ ×${d.great} ผลบางส่วนได้ครึ่งเดียว ถ้าล้มเหลวไม่ได้เงิน`, 'กระดานนี้มาจาก Cobblemon Expeditions ซึ่งเป็นส่วนเสริม ไม่ได้มากับ COBBLEVERSE'],
    },
  },
};
