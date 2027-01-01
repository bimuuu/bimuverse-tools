import { expect, test } from 'vitest';
import battleData from '../public/data/battle-data.json';
import buildsData from '../public/data/builds.json';
import spawns from '../src/data/spawns.json';
import trainers from '../src/data/trainers.json';
import type { BattleData, BattleForm, BuildsData, PokemonDetails, SpawnEntry, TrainersDataset } from '../src/types';
import { getFoes, NORMAL_FORM } from '../src/utils/battleForms';
import { evaluateMember } from '../src/utils/evaluateMember';
import { getSwitchPlan } from '../src/utils/switchIns';
import { getBattleSize } from '../src/utils/trainers';

const battle = battleData as unknown as BattleData;
const builds = buildsData as unknown as BuildsData;
const sets = trainers as unknown as Required<TrainersDataset>;
const singles = [...sets.default, ...sets['tough-gyms']].filter((x) => getBattleSize(x) === 1);
const details = import.meta.glob<PokemonDetails>('../public/data/pokemon/*.json', { eager: true, import: 'default' });
const TEAM = [6, 130, 65, 445, 212, 26];

const plansFor = (trainer: (typeof singles)[number], normal = false) => {
  const foes = getFoes(trainer, normal ? trainer.team.map(() => NORMAL_FORM) : []);
  const level = Math.max(...trainer.team.map((m) => m.level));
  const team = TEAM.map((dexId) => {
    const pokemon = (spawns as unknown as SpawnEntry[]).find((s) => s.dexId === dexId)!;
    const { chosen, input } = evaluateMember({ dexId }, pokemon, details[`../public/data/pokemon/${dexId}.json`], { level, foes, battle, builds });
    return { name: pokemon.name, matchups: chosen!.matchups, build: chosen!.build, input };
  });
  return { foes, team, plans: team.map((_, member) => foes.map((foe) => getSwitchPlan(team, member, foe, foes)!)) };
};

test('every trainer has the battle size of the modpack', () => {
  const sizes = (mode: keyof typeof sets) => [1, 2, 3].map((n) => sets[mode].filter((x) => getBattleSize(x) === n).length);
  expect(sizes('default')).toEqual([49, 3, 0]);
  expect(sizes('tough-gyms')).toEqual([52, 0, 0]);
  expect(sizes('hell-mode')).toEqual([0, 52, 0]);
  expect(sizes('tough-triples')).toEqual([0, 0, 52]);
  expect(sizes('hell-mode-triples')).toEqual([0, 0, 52]);
});

test('every trainer tells how many items can be used', () => {
  for (const { id, itemUses, fullRestores } of Object.values(sets).flat()) {
    expect([id, itemUses >= 1 && itemUses <= 7, fullRestores >= 1 && fullRestores <= itemUses]).toEqual([id, true, true]);
  }
  const uses = (id: string) => Object.values(sets).flat().find((x) => x.id === id)?.itemUses;
  expect([uses('default-hoenn-rudi'), uses('hell-mode-kanto-brock')]).toEqual([1, 2]);
});

test('warns when the recommended move does nothing to the one likely to come in', () => {
  const { team, foes, plans } = plansFor(singles.find((t) => t.id === 'default-johto-valerio')!);
  const raichu = team.findIndex((m) => m.name === 'Raichu');
  const slot = foes.findIndex((f) => f.mon.species === 'Corvisquire');
  expect(team[raichu].matchups[slot].best?.id).toBe('thunderbolt');
  const { next, safe } = plans[raichu][slot];
  expect([next[0].foe.mon.species, next[0].hit, safe]).toEqual(['Gligar', 'none', 'surf']);
});

test('a plan names up to two teammates, and only moves of the set', () => {
  let willing = 0, risky = 0, safe = 0;
  for (const trainer of singles) {
    const { team, foes, plans } = plansFor(trainer);
    plans.forEach((own, member) => own.forEach((plan, i) => {
      if (plan.willing) willing++;
      if (plan.next.some((n) => n.hit !== 'fine')) risky++;
      if (plan.safe) safe++;
      expect(plan.next.length).toBeGreaterThan(0);
      expect(plan.next.length).toBeLessThanOrEqual(2);
      const moves = team[member].build.moves.map((m) => m.id);
      if (plan.safe) expect(moves).toContain(plan.safe);
      for (const n of plan.next) {
        expect(n.foe.slot).not.toBe(foes[i].slot);
        if (n.move) expect(team[n.member].build.moves.map((m) => m.id)).toContain(n.move);
        if (!plan.willing) expect(n.hit).toBe('fine');
      }
    }));
  }
  expect(risky).toBeGreaterThan(0);
  expect(safe).toBeGreaterThan(0);
  expect(willing).toBeGreaterThan(risky);
});

test('a Dynamaxed Pokémon is not expected to switch', () => {
  // Few trainers of these battles Dynamax, so one is given to a Pokémon that would switch.
  const trainer = singles.find((t) => t.id === 'default-kanto-brock') ?? singles[0];
  const { foes, team } = plansFor(trainer, true);
  const giant = { kind: 'dynamax', hp: { normal: 100, boosted: 200, multiplier: 2 } } as unknown as BattleForm;
  const switching = foes.flatMap((foe) => team.flatMap((_, member) => (getSwitchPlan(team, member, foe, foes)!.willing ? [{ foe, member }] : [])));
  expect(switching.length).toBeGreaterThan(0);
  for (const { foe, member } of switching) expect(getSwitchPlan(team, member, { ...foe, form: giant }, foes)!.willing).toBe(false);
});
