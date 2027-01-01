import { expect, test } from 'vitest';
import battle from '../public/data/battle-data.json';
import held from '../public/data/held.json';
import items from '../public/data/items.json';
import { en } from '../src/i18n/en';
import { th } from '../src/i18n/th';
import { BASICS, BASICS_ENTRIES, BASICS_HELP, getBasicsTopic, HELD_TOPICS, type BasicsLinks } from '../src/utils/basics';

const moves = battle.moves as unknown as Record<string, { name: string; desc: string }>;
const abilities = battle.abilities as unknown as Record<string, { name: string; desc: string }>;
const known = items.items as unknown as Record<string, { name: string }>;

test('every move, ability and item of the basics exists under that name', () => {
  const links: BasicsLinks[] = BASICS.flatMap((topic) => [...BASICS_ENTRIES[topic], BASICS_HELP[topic] ?? {}]);
  for (const link of links) {
    for (const [id, name] of Object.entries(link.moves ?? {})) expect([id, moves[id]?.name]).toEqual([id, name]);
    for (const [id, name] of Object.entries(link.abilities ?? {})) expect([id, abilities[id]?.name]).toEqual([id, name]);
    for (const [id, name] of Object.entries(link.items ?? {})) expect([id, known[`cobblemon:${id}`]?.name]).toEqual([id, name]);
  }
});

test('moves and abilities of a topic lead back to it', () => {
  for (const topic of BASICS)
    for (const link of [...BASICS_ENTRIES[topic], BASICS_HELP[topic] ?? {}] as BasicsLinks[]) {
      for (const id of Object.keys(link.moves ?? {})) expect([id, getBasicsTopic(id, moves[id].desc)]).toEqual([id, topic]);
      for (const id of Object.keys(link.abilities ?? {})) expect([id, getBasicsTopic(id, abilities[id].desc)]).toEqual([id, topic]);
    }
  for (const id of ['tackle', 'pinmissile', 'sandtomb', 'burnup', 'powdersnow', 'swordsdance']) expect([id, getBasicsTopic(id, moves[id].desc)]).toEqual([id, undefined]);
});

test('both languages tell the same things', () => {
  for (const topic of BASICS) {
    expect(th.basics.topics[topic].notes).toHaveLength(en.basics.topics[topic].notes.length);
    for (const t of [en, th]) expect(Boolean(t.basics.topics[topic].help)).toBe(Boolean(BASICS_HELP[topic]));
    for (const { id } of BASICS_ENTRIES[topic]) expect([id, th.basics.entries[id].effects.length]).toEqual([id, en.basics.entries[id].effects.length]);
  }
});

test('held items that lead to a topic are on the Held items page', () => {
  const ids = held.cards.map((card) => card.id);
  for (const id of Object.keys(HELD_TOPICS)) expect(ids).toContain(id);
});
