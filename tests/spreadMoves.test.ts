import { expect, test } from 'vitest';
import battleData from '../public/data/battle-data.json';
import buildsData from '../public/data/builds.json';
import spawns from '../src/data/spawns.json';
import trainers from '../src/data/trainers.json';
import type { BattleData, BuildsData, PokemonDetails, SpawnEntry, TrainersDataset } from '../src/types';
import { getFoes } from '../src/utils/battleForms';
import { getAttackValues, getMatchups, type Matchup } from '../src/utils/buildAdvisor';
import { getDamage, type Fighter } from '../src/utils/damage';
import { evaluateMember } from '../src/utils/evaluateMember';
import { hitsPartner } from '../src/utils/spreadMoves';
import { getBattleSize } from '../src/utils/trainers';

const battle = battleData as unknown as BattleData;
const builds = buildsData as unknown as BuildsData;
const all = Object.values(trainers as unknown as Required<TrainersDataset>).flat();
const details = import.meta.glob<PokemonDetails>('../public/data/pokemon/*.json', { eager: true, import: 'default' });
const TEAM = [6, 130, 445, 9, 260, 26];

const fighter: Fighter = { level: 50, types: ['normal'], stats: { hp: 150, atk: 120, def: 100, spa: 120, spd: 100, spe: 100 }, ability: '', item: '' };
const hit = (id: string, crowded: boolean) => getDamage(id, battle.moves[id], builds.traits[id], fighter, fighter, crowded)!.max;

test('only attacks on more than one at once get weaker in a battle with several out', () => {
  for (const id of ['earthquake', 'surf', 'rockslide', 'heatwave']) expect(hit(id, true) / hit(id, false)).toBeCloseTo(0.75, 1);
  for (const id of ['flamethrower', 'closecombat', 'thunderbolt']) expect(hit(id, true)).toBe(hit(id, false));
});

test('only moves that hit the partner are warned about, and only in such battles', () => {
  const foes = (mode: 'default' | 'hell-mode') => getFoes(all.find((x) => x.mode === mode)!);
  expect(hitsPartner('earthquake', foes('hell-mode')[0])).toBe(true);
  expect(hitsPartner('rockslide', foes('hell-mode')[0])).toBe(false);
  expect(hitsPartner('earthquake', foes('default')[0])).toBe(false);
});

test('a move that hurts the partner is advised only if no other wins as fast', () => {
  let warned = 0, before = 0;
  for (const trainer of all.filter((x) => getBattleSize(x) > 1)) {
    const foes = getFoes(trainer);
    const level = Math.max(...trainer.team.map((m) => m.level));
    for (const dexId of TEAM) {
      const pokemon = (spawns as unknown as SpawnEntry[]).find((s) => s.dexId === dexId)!;
      const { chosen, input } = evaluateMember({ dexId }, pokemon, details[`../public/data/pokemon/${dexId}.json`], { level, foes, battle, builds });
      const alone: Matchup[] = getMatchups(chosen!.build, foes.map((f) => ({ ...f, crowded: false })), input);
      chosen!.matchups.forEach(({ foe, best }, i) => {
        const risky = (move?: { id: string } | null) => Boolean(move && hitsPartner(move.id, foe));
        if (risky(alone[i].best)) before++;
        if (!risky(best) || !best!.damage.max) return;
        warned++;
        const values = getAttackValues(chosen!.build, foe, input);
        const turns = (id: string) => Math.ceil(100 / values.get(id)!);
        for (const [id, value] of values) if (value > 0 && !hitsPartner(id, foe)) expect(turns(id)).toBeGreaterThan(turns(best!.id));
      });
    }
  }
  expect(warned).toBeLessThan(before);
}, 30000);
