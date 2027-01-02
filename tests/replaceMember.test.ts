import { expect, test } from 'vitest';
import battleData from '../public/data/battle-data.json';
import buildsData from '../public/data/builds.json';
import candidatesData from '../public/data/candidates.json';
import spawnsData from '../src/data/spawns.json';
import trainers from '../src/data/trainers.json';
import type { BattleData, BuildsData, CandidatesData, PokemonDetails, SpawnEntry, TrainersDataset } from '../src/types';
import { getFoes } from '../src/utils/battleForms';
import { evaluateMember } from '../src/utils/evaluateMember';
import { assignFoes, evaluateCandidates, getWeakLinks, rankCandidates } from '../src/utils/teamAdvisor';

const battle = battleData as unknown as BattleData;
const builds = buildsData as unknown as BuildsData;
const candidates = candidatesData as unknown as CandidatesData;
const spawns = spawnsData as unknown as SpawnEntry[];
const sets = trainers as unknown as Required<TrainersDataset>;
const details = import.meta.glob<PokemonDetails>('../public/data/pokemon/{18,20,26,55,78,143}.json', { eager: true, import: 'default' });
const TEAM = [18, 20, 26, 55, 78, 143];

const verdicts = (text: string) => ({ matchups: [...text].map((c) => ({ verdict: ({ g: 'good', e: 'even', a: 'avoid' } as const)[c as 'g' | 'e' | 'a'] })) });
const weakOf = (...team: string[]) => getWeakLinks(team.map(verdicts));

test('a member is worth replacing when it loses to half the foes and nobody needs it', () => {
  expect(weakOf('ggggee', 'aaagee')).toEqual([1]);
  expect(weakOf('ggggee', 'aaggge')).toEqual([]);
  // The only answer to the last foe.
  expect(weakOf('ggggga', 'aaaaag')).toEqual([]);
  // The worst comes first.
  expect(weakOf('gggggg', 'aaagga', 'aaaaaa')).toEqual([2, 1]);
});

test('two that cover for each other are not both taken out', () => {
  expect(weakOf('ggggga', 'aaaaag', 'aaaaag')).toHaveLength(1);
});

test('without an opponent nobody is singled out', () => {
  expect(getWeakLinks([{ matchups: [] }, { matchups: [] }])).toEqual([]);
});

const trainer = sets['tough-gyms'].find((x) => x.name === 'Rudi')!;
const foes = getFoes(trainer);
const level = Math.max(...trainer.team.map((m) => m.level));
const team = TEAM.map((dexId) => {
  const e = evaluateMember({ dexId }, spawns.find((s) => s.dexId === dexId)!, details[`../public/data/pokemon/${dexId}.json`], { level, foes, battle, builds });
  return { dexId, types: e.form.types, build: e.chosen!.build, matchups: e.chosen!.matchups };
});
const names = new Map(spawns.flatMap((s) => (s.dexId ? [[s.dexId, s.name] as const] : [])));
const list = (await evaluateCandidates(candidates, { names, foes, level, levelMovesOnly: false, battle, builds }, new AbortController().signal))!;
const goodFoes = (members: Pick<(typeof team)[number], 'matchups'>[]) => assignFoes(members.map((m) => m.matchups)).filter((a) => a.matchup.verdict === 'good').length;

test('replacing a weak member never leaves a foe worse handled, and the suggested ones do better', () => {
  const weak = getWeakLinks(team);
  expect(weak.length).toBeGreaterThan(0);
  for (const out of weak) {
    const rest = team.filter((_, i) => i !== out);
    expect(goodFoes(rest)).toBe(goodFoes(team));
    const [best] = rankCandidates(list, rest, 'Rare', builds, team[out].dexId);
    for (const s of best) expect(s.matchups.filter((m) => m.verdict === 'good').length).toBeGreaterThan(team[out].matchups.filter((m) => m.verdict === 'good').length);
  }
});

test('asking for others never repeats one, nor the team, nor who leaves', () => {
  const rounds = rankCandidates(list, team.slice(1), 'Rare', builds, team[0].dexId);
  expect(rounds).toHaveLength(5);
  const all = rounds.flat().map((s) => s.entry.root);
  expect(new Set(all).size).toBe(all.length);
  const roots = TEAM.map((dexId) => candidates.list.find((c) => c.dex === dexId)?.root ?? dexId);
  expect(all.filter((root) => roots.includes(root))).toEqual([]);
});
