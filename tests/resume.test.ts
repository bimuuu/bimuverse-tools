// @ts-expect-error The site itself has no types for Node.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import trainers from '../src/data/trainers.json';
import type { JourneyData } from '../src/types';
import { MODES, REGIONS, type JourneySelection } from '../src/utils/journey';
import { beatNext, findNextTrainer, getResume, REGION_TRAINERS } from '../src/utils/resume';

const data: JourneyData = JSON.parse(readFileSync('public/data/journey.json', 'utf8'));
const nextOf = (journey: Partial<JourneySelection>) => {
  const all = { region: 'kanto', mode: 'default', beaten: {}, ...journey } as JourneySelection;
  return findNextTrainer(data, all.mode, getResume(all, []));
};

test('the next opponent follows the progress and the mode', () => {
  expect(nextOf({ mode: 'tough-gyms', beaten: { kanto: 1 } })).toEqual({ id: 'tough-gyms-kanto-misty', name: 'Misty', region: 'kanto', order: 2, mode: 'tough-gyms', level: 44 });
  expect(nextOf({ beaten: { kanto: REGION_TRAINERS } })).toMatchObject({ region: 'johto', order: 1 });
});

test('no one is offered without progress, or once all are beaten', () => {
  expect(nextOf({})).toBeNull();
  expect(nextOf({ beaten: Object.fromEntries(REGIONS.map((r) => [r, REGION_TRAINERS])) })).toBeNull();
});

test('every trainer that can be offered has a team, at the level that is shown', () => {
  for (const mode of MODES)
    for (const region of REGIONS)
      for (let done = 0; done < REGION_TRAINERS; done++) {
        const next = findNextTrainer(data, mode, { kind: 'trainer', region, done })!;
        const trainer = trainers[mode].find(({ id }) => id === next.id);
        expect(Math.max(...trainer!.team.map(({ level }) => level)), next.id).toBe(next.level);
        expect(trainer!.order).toBe(next.order);
      }
});

test('a trainer has the same id in every mode, apart from the mode', () => {
  const names = (mode: (typeof MODES)[number]) => trainers[mode].map(({ id }) => id.slice(mode.length)).sort();
  for (const mode of MODES) expect(names(mode), mode).toEqual(names('default'));
});

test('winning goes on through every region, one trainer at a time', () => {
  let journey: JourneySelection = { region: 'kanto', mode: 'default', beaten: { kanto: 1 } };
  const met: string[] = [];
  for (let resume = getResume(journey, []); resume?.kind === 'trainer'; resume = getResume(journey, [])) {
    met.push(findNextTrainer(data, journey.mode, resume)!.id);
    journey = beatNext(journey, resume);
  }
  expect(new Set(met).size).toBe(REGIONS.length * REGION_TRAINERS - 1);
  expect(journey.beaten).toEqual(Object.fromEntries(REGIONS.map((r) => [r, REGION_TRAINERS])));
});
