import { beforeEach, expect, test, vi } from 'vitest';
import { getLevelCap, leaveLink, pickJourney, readJourney, saveJourney, syncJourney, withProgress, type JourneySelection } from '../src/utils/journey';
import { loadHunt, readHunt, saveHunt, syncHunt } from '../src/utils/hunt';
import { readLanguage, saveLanguage } from '../src/utils/language';
import { listenToOtherTabs } from '../src/utils/otherTabs';
import { getUsualLevel } from '../src/utils/evaluateMember';
import { loadTeam, readSelection, saveTeam, syncTeam } from '../src/utils/team';
import type { JourneyData } from '../src/types';
import { Browser } from './browser';

// A list is listened to as soon as a part of the page uses it.
vi.mock('react', () => ({ useSyncExternalStore: <T>(subscribe: (tell: () => void) => void, get: () => T) => (subscribe(() => undefined), get()) }));

const query = (text: string) => new URLSearchParams(text);
const KEY = 'bimuverse-journey';
const mine: JourneySelection = { region: 'kanto', mode: 'default', beaten: { kanto: 5 } };

let browser: Browser;
beforeEach(() => {
  browser = new Browser();
  browser.saved.set(KEY, JSON.stringify(mine));
});
const savedJourney = () => JSON.parse(browser.saved.get(KEY)!);

test('progress is there on the next visit', () => {
  browser.open().run(() => saveJourney({ ...mine, beaten: { kanto: 6 } }));
  expect(browser.open().run(() => readJourney(query('tab=journey')))).toEqual({ ...mine, beaten: { kanto: 6 } });
});

test.each(['{', 'null', '[]', '{"region":"mars","mode":"easy","beaten":{"kanto":-3,"johto":"x"}}'])('unreadable progress starts over: %s', (text) => {
  browser.saved.set(KEY, text);
  expect(browser.open().run(() => readJourney(query('')))).toEqual({ region: 'kanto', mode: 'default', beaten: {} });
});

test('no more than all 13 trainers of a region are beaten', () => {
  browser.saved.set(KEY, '{"beaten":{"kanto":99}}');
  expect(browser.open().run(() => readJourney(query(''))).beaten).toEqual({ kanto: 13 });
});

test('the site works with storage blocked', () => {
  browser.blocked = true;
  browser.open().run(() => {
    expect(readLanguage()).toBe('en');
    expect(readJourney(query('')).beaten).toEqual({});
    expect(loadTeam()).toEqual([]);
    expect(loadHunt().list).toEqual([]);
    saveLanguage('th');
    saveJourney(mine);
    saveTeam([{ dexId: 1 }]);
    saveHunt({ list: [{ dexId: 1 }], got: [], skip: [] });
  });
});

// ---- Two tabs ----------------------------------------------------------------------------------

/** The journey in a tab, held and saved the way App.tsx does. */
function openJourney() {
  const tab = browser.open();
  let journey = tab.run(() => readJourney(query('')));
  const change = (next: JourneySelection) => {
    if (next === journey) return;
    journey = next;
    tab.run(() => saveJourney(journey));
  };
  tab.run(() => listenToOtherTabs(() => change(syncJourney(journey))));
  return { read: () => journey, change, win: () => change({ ...journey, beaten: { ...journey.beaten, [journey.region]: (journey.beaten[journey.region] ?? 0) + 1 } }) };
}

test('wins in two open tabs add up', () => {
  const [a, b] = [openJourney(), openJourney()];
  a.win();
  a.win();
  b.win();
  a.win();
  expect(savedJourney().beaten).toEqual({ kanto: 9 });
  expect(a.read()).toEqual(b.read());
});

test('another tab brings its mode, not its region', () => {
  const [a, b] = [openJourney(), openJourney()];
  a.change({ ...a.read(), region: 'hoenn', mode: 'hell-mode' });
  expect(b.read()).toMatchObject({ region: 'kanto', mode: 'hell-mode' });
});

test('the same journey is left alone, so tabs do not answer each other forever', () => {
  browser.open().run(() => {
    const journey = readJourney(query(''));
    expect(syncJourney(journey)).toBe(journey);
  });
});

test('team and hunt list come over from another tab, but not over shared ones', () => {
  const [a, b] = [browser.open(), browser.open()];
  a.run(() => {
    saveTeam([{ dexId: 445 }]);
    saveHunt({ list: [{ dexId: 25 }], got: ['25'], skip: [] });
  });
  b.run(() => {
    const team = { team: [], slot: null };
    expect(syncTeam(team).team).toEqual([{ dexId: 445, form: undefined, set: undefined }]);
    const shared = { ...team, shared: true };
    expect(syncTeam(shared)).toBe(shared);
    const hunt = { list: [], got: [], skip: [] };
    expect(syncHunt(hunt)).toMatchObject({ list: [{ dexId: 25 }], got: ['25'] });
    const sharedHunt = { ...hunt, shared: true };
    expect(syncHunt(sharedHunt)).toBe(sharedHunt);
  });
});

test('first-day ticks of two tabs add up', async () => {
  const [a, b] = [browser.open(), browser.open()];
  const open = (tab: typeof a) => tab.load(() => import('../src/utils/start'));
  const [inA, inB] = [await open(a), await open(b)];
  a.run(() => inA.useSteps());
  b.run(() => inB.useSteps());
  a.run(() => inA.saveSteps([...inA.readSteps(), 'train']));
  b.run(() => inB.saveSteps([...inB.readSteps(), 'pick']));
  expect(a.run(() => inA.readSteps())).toEqual(['pick', 'train']);
  expect(JSON.parse(browser.saved.get('bimuverse-start')!)).toEqual(['pick', 'train']);
});

// ---- Links from others ---------------------------------------------------------------------------

const LINK = query('tab=journey&region=sinnoh&mode=hell-mode');

test('a shared journey shows its region and mode with the own progress', () => {
  expect(browser.open().run(() => readJourney(LINK))).toMatchObject({ region: 'sinnoh', mode: 'hell-mode', beaten: { kanto: 5 } });
});

test('looking at a shared journey keeps the own region and mode, and still saves progress', () => {
  browser.open().run(() => {
    const shared = readJourney(LINK);
    saveJourney(pickJourney(shared, { ...shared, beaten: { ...shared.beaten, sinnoh: 1 } }));
    expect(savedJourney()).toEqual({ ...mine, beaten: { kanto: 5, sinnoh: 1 } });
    expect(leaveLink(shared)).toEqual(mine);
  });
});

test('what is picked on a shared journey is kept, and nothing else', () => {
  browser.open().run(() => {
    const shared = readJourney(LINK);
    saveJourney(pickJourney(shared, { ...shared, region: 'johto' }));
    expect(savedJourney()).toMatchObject({ region: 'johto', mode: 'default' });
    saveJourney(pickJourney(shared, { ...shared, mode: 'tough-gyms' }));
    expect(savedJourney()).toMatchObject({ region: 'kanto', mode: 'tough-gyms' });
  });
});

test('a team or hunt list from a link is marked as shared when there is an own one', () => {
  browser.open().run(() => {
    expect(readSelection(query('tab=builds&team=1')).shared).toBe(false);
    saveTeam([{ dexId: 445 }]);
    saveHunt({ list: [{ dexId: 25 }], got: [], skip: [] });
    expect(readSelection(query('tab=builds&team=1')).shared).toBe(true);
    expect(readSelection(query('tab=builds&team=445')).shared).toBe(false);
    expect(readHunt(query('tab=hunt&list=7')).shared).toBe(true);
  });
});

// ---- Counting ------------------------------------------------------------------------------------

test('progress in a later region means the earlier ones are done', () => {
  expect(withProgress({ ...mine, beaten: {} }, 'hoenn', 4, 13)).toMatchObject({ region: 'hoenn', beaten: { kanto: 13, johto: 13, hoenn: 4 } });
  expect(withProgress(mine, 'kanto', 13, 13).region).toBe('johto');
  expect(withProgress(mine, 'sinnoh', 13, 13).region).toBe('sinnoh');
});

test('the level cap is that of the next trainer', () => {
  const data = { regions: [{ id: 'kanto', caps: { default: [20, 30, 40] } }] } as unknown as JourneyData;
  const cap = (beaten: JourneySelection['beaten']) => getLevelCap(data, { ...mine, beaten });
  expect([cap({}), cap({ kanto: 1 }), cap({ kanto: 3 })]).toEqual([null, 30, 100]);
});

test('the usual level is that of the opponent, then the own cap, but never the cap for a team from a link', () => {
  const foes = [{ level: 21 }, { level: 25 }];
  expect(getUsualLevel({}, foes, 40)).toBe(25);
  expect(getUsualLevel({}, [{ level: 120 }], 40)).toBe(100);
  expect(getUsualLevel({}, undefined, 40)).toBe(40);
  expect(getUsualLevel({}, [], undefined)).toBe(50);
  expect(getUsualLevel({ shared: true }, undefined, 40)).toBe(50);
});
