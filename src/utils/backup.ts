import { getAddress, readAddressLanguage } from './address';
import { parseBasket, readBasket, saveBasket, type Basket } from './basket';
import { decodeCaught, encodeCaught, joinCaught, readCaught, readShinies, saveCaught, saveShinies } from './caught';
import { joinHunts, parseHunt, writeHunt, type HuntSelection } from './hunt';
import { parseJourney, type JourneySelection } from './journey';
import { readLanguage } from './language';
import { newPlanId, parsePlans, PLANS_SIZE, readPlans, savePlans, type BattlePlan } from './plans';
import { parseStars, readStars, saveStars, STARS_SIZE, type Star } from './stars';
import { parseSteps, readSteps, saveSteps, START_STEPS, type StartStep } from './start';
import { decodeTeam, encodeTeam, type TeamMember } from './team';

/** What the app itself holds. The rest is in stores of its own. */
export interface AppProgress {
  team: TeamMember[];
  journey: JourneySelection;
  hunt: HuntSelection;
}
/** Everything a player made on the site, to take to another device. */
export interface Backup extends AppProgress {
  plans: readonly BattlePlan[];
  stars: readonly Star[];
  steps: StartStep[];
  basket: Basket;
  /** Numbers of the Pokémon ticked in the Pokédex. */
  caught: readonly number[];
  /** Those the player has as a shiny. */
  shinies: readonly number[];
}

export const readBackup = (app: AppProgress): Backup => ({ ...app, plans: readPlans(), stars: readStars(), steps: readSteps(), basket: readBasket(), caught: readCaught(), shinies: readShinies() });

/** Nothing but the mode, which is a setting. */
export const emptyBackup = ({ journey }: AppProgress): Backup => ({
  plans: [],
  stars: [],
  team: [],
  steps: [],
  basket: [],
  caught: [],
  shinies: [],
  hunt: { list: [], got: [], skip: [] },
  journey: { region: 'kanto', mode: journey.mode, beaten: {} },
});

/** Leaves what the app holds to the app. */
export function saveBackup({ plans, stars, steps, basket, caught, shinies }: Backup): void {
  savePlans(plans);
  saveStars(stars);
  saveSteps(steps);
  saveBasket(basket);
  saveCaught(caught);
  saveShinies(shinies);
}

export const countBeatenTrainers = ({ beaten }: JourneySelection) => Object.values(beaten).reduce((sum, n) => sum + n, 0);

export const isEmptyBackup = ({ plans, stars, team, journey, steps, hunt, basket, caught, shinies }: Backup): boolean =>
  ![plans, stars, team, steps, hunt.list, basket, caught, shinies].some((list) => list.length) && !countBeatenTrainers(journey);

/** Keeps all that is `here` and adds what is `there`. Also how many did not fit. */
export function joinBackups(here: Backup, there: Backup): { joined: Backup; left: number } {
  const plans = [...here.plans];
  const add = (plan: BattlePlan) => {
    if (plans.some(({ link }) => link === plan.link)) return;
    // The same plan, changed on one of the devices: both stay.
    plans.push(plans.some(({ id }) => id === plan.id) ? { ...plan, id: newPlanId() } : plan);
  };
  there.plans.forEach(add);
  // Only one team can be the current one, so the other becomes a plan unless it is in one.
  const team = encodeTeam(there.team);
  if (here.team.length && team && team !== encodeTeam(here.team) && !plans.some(({ link }) => new URLSearchParams(link).get('team') === team))
    add({ id: newPlanId(), link: new URLSearchParams({ team }).toString() });
  const stars = [...new Set([...here.stars, ...there.stars])];
  const hunt = joinHunts(here.hunt, there.hunt);
  const wishes = new Set([...here.hunt.list, ...there.hunt.list].map(({ dexId, form }) => `${dexId}.${form ?? ''}`)).size;
  const counts = new Map(here.basket);
  for (const [id, n] of there.basket) counts.set(id, Math.max(n, counts.get(id) ?? 0));
  return {
    joined: {
      plans: plans.slice(0, PLANS_SIZE),
      stars: stars.slice(0, STARS_SIZE),
      team: here.team.length ? here.team : there.team,
      // One world or the other: trainers beaten in two of them do not add up.
      journey: countBeatenTrainers(there.journey) > countBeatenTrainers(here.journey) ? there.journey : here.journey,
      steps: START_STEPS.filter((step) => here.steps.includes(step) || there.steps.includes(step)),
      hunt,
      basket: [...counts],
      caught: joinCaught(here.caught, there.caught),
      shinies: joinCaught(here.shinies, there.shinies),
    },
    left: Math.max(0, plans.length - PLANS_SIZE) + Math.max(0, stars.length - STARS_SIZE) + (wishes - hunt.list.length),
  };
}

// ---- As a link ---------------------------------------------------------------------------------

/** Around the data, so that it is found in a chat message and a missing end is noticed. The last letters keep chats from leaving the dot out of the link. */
const START = 'BIMUVERSE1.';
const END = '.';
const LAST = 'end';
const LONGEST = 100_000;

const pipe = (bytes: BlobPart, stream: CompressionStream | DecompressionStream) => new Response(new Blob([bytes]).stream().pipeThrough(stream));

/** The data is behind a "#", which browsers do not send to the server. */
export async function getBackupLink({ team, hunt, caught, shinies, ...rest }: Backup): Promise<string> {
  const params = new URLSearchParams();
  writeHunt(params, hunt);
  const json = JSON.stringify({ ...rest, team: encodeTeam(team), hunt: params.toString(), caught: encodeCaught(caught), shinies: encodeCaught(shinies) });
  const bytes = new Uint8Array(await pipe(json, new CompressionStream('deflate')).arrayBuffer());
  const text = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `${window.location.origin}${getAddress('plans', readAddressLanguage())}#${START}${text}${END}${LAST}`;
}

/** Reads a link, and the bare text that was copied before there were links. 'none': not a backup. 'cut': a part is missing or was changed. */
export async function parseBackup(text: string): Promise<Backup | 'none' | 'cut'> {
  // Chats and mails break long lines.
  const plain = text.replace(/\s+/g, '');
  const from = plain.indexOf(START);
  if (from < 0 || plain.length > LONGEST) return 'none';
  const [body, ...after] = plain.slice(from + START.length).split(END);
  if (!after.length) return 'cut';
  try {
    const bytes = Uint8Array.from(atob(body.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    const saved = JSON.parse(await pipe(bytes, new DecompressionStream('deflate')).text()) as Record<string, unknown>;
    return {
      plans: parsePlans(saved.plans),
      stars: parseStars(saved.stars),
      steps: parseSteps(saved.steps),
      basket: parseBasket(saved.basket),
      caught: decodeCaught(saved.caught),
      shinies: decodeCaught(saved.shinies),
      journey: parseJourney(saved.journey),
      team: decodeTeam(String(saved.team ?? '')),
      hunt: parseHunt(new URLSearchParams(String(saved.hunt ?? ''))),
    };
  } catch {
    return 'cut';
  }
}

// ---- Opened from a link ------------------------------------------------------------------------

const readHash = () => (window.location.hash.startsWith(`#${START}`) ? window.location.hash : null);

/** Shows the My page for a backup link. Stays in the address until it is answered, for a reload or another browser. */
export function openBackupLink(): void {
  if (readHash()) window.history.replaceState(window.history.state, '', getAddress('plans', readLanguage()) + window.location.hash);
  // Put in the address of a page that is open already.
  window.addEventListener('hashchange', () => readHash() && window.location.reload());
}

export const readBackupLink = readHash;

export function closeBackupLink(): void {
  if (readHash()) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
}
