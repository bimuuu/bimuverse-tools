import { expect, test } from 'vitest';
import items from '../public/data/items.json';
import places from '../public/data/places.json';
import spawns from '../src/data/spawns.json';
import { en } from '../src/i18n/en';
import { th } from '../src/i18n/th';
import { getItemPower } from '../src/utils/powerItems';
import { getPowerUses, getTeraShard, getTypeCrystal, POWER_STEPS, POWERS, type PowerItem } from '../src/utils/powers';
import { ALL_TYPES } from '../src/utils/typeEffectiveness';

const known = items.items as unknown as Record<string, { name: string }>;
const towns = places.places as unknown as Record<string, { en: string; th?: string }>;

test('every item and place the guide opens exists under that name', () => {
  const shown: PowerItem[] = [
    ...POWERS.flatMap((power) => POWER_STEPS[power].flatMap((step) => step.items)),
    ...ALL_TYPES.map(getTypeCrystal),
    ...ALL_TYPES.map(getTeraShard),
    ...(spawns as { dexId: number }[]).flatMap(({ dexId }) => POWERS.flatMap((power) => getPowerUses(power, dexId).flatMap((use) => use.item ?? []))),
  ];
  expect(shown.length).toBeGreaterThan(150);
  expect(shown.filter(({ id, name }) => known[id]?.name !== name)).toEqual([]);
  for (const { id, en: name, th: thai } of POWERS.flatMap((power) => POWER_STEPS[power].flatMap((step) => step.places)))
    expect([id, towns[id]?.en, towns[id]?.th]).toEqual([id, name, thai]);
});

test('each step has its text in both languages', () => {
  for (const t of [en, th]) for (const power of POWERS) expect(t.powers.powers[power].steps).toHaveLength(POWER_STEPS[power].length);
});

test('what a Pokémon needs follows its form', () => {
  const names = (...args: Parameters<typeof getPowerUses>) => getPowerUses(...args).map((use) => use.item?.name ?? use.move);
  expect(names('mega', 6)).toEqual(['Charizardite X', 'Charizardite Y']);
  expect(names('mega', 384)).toEqual(['Dragon Ascent']);
  expect(names('mega', 80, 'Galar')).toEqual([]);
  expect(names('dynamax', 52, 'Alola')).toEqual([]);
  expect(names('dynamax', 892)).toEqual(['Sweet Max Soup']);
  expect(getPowerUses('dynamax', 892, 'Rapid-Strike').map((use) => use.result)).toEqual(['G-Max Rapid Flow']);
  expect(names('zmove', 26)).toEqual([]);
  expect(names('zmove', 26, 'Alola')).toEqual(['Aloraichium-Z']);
  expect(names('zmove', 445)).toEqual([]);
});

test('items lead to the power they are for', () => {
  for (const { dexId } of spawns as { dexId: number }[])
    for (const use of getPowerUses('mega', dexId)) if (use.item) expect([use.item.name, getItemPower(use.item.id)]).toEqual([use.item.name, use.item.id.endsWith('ium_z') ? 'zmove' : 'mega']);
  for (const power of POWERS) for (const { items: needed } of POWER_STEPS[power]) for (const { id } of needed) expect([id, getItemPower(id)]).toEqual([id, power]);
  for (const type of ALL_TYPES) expect([getItemPower(getTeraShard(type).id), getItemPower(getTypeCrystal(type).id)]).toEqual(['tera', 'zmove']);
  // Battle data leaves out the mod.
  expect(['charizarditex', 'electriumz', 'redorb', 'eviolite', 'lifeorb'].map(getItemPower)).toEqual(['mega', 'zmove', 'mega', undefined, undefined]);
  const others = ['mega_showdown:tera_pouch_white', 'mega_showdown:deoxys_meteorite', 'mega_showdown:griseous_orb', 'cobblemon:eviolite', 'tm:bite', 'minecraft:calcite'];
  expect(others.map(getItemPower)).toEqual(others.map(() => undefined));
});
