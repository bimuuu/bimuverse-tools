import { NORMAL_FORM } from './battleForms';

/** One Pokémon of the user's team. */
export interface TeamMember {
  dexId: number;
  /** Variant label, e.g. "Alola". */
  form?: string;
  /** Set the user picked, as an index into getBuilds; left out: the best one. */
  set?: number;
}

export const TEAM_SIZE = 6;
const STORAGE_KEY = 'bimuverse-team';

/** Short text for links and storage, e.g. "445_37.Alola_6..1". */
export const encodeTeam = (team: TeamMember[]) =>
  team
    .map(({ dexId, form, set }) => [dexId, form ?? '', set ?? ''].join('.').replace(/\.+$/, ''))
    .join('_');

export function decodeTeam(text: string | null): TeamMember[] {
  return (text ?? '')
    .split('_')
    .map((part) => {
      const [dexId, form, set] = part.split('.');
      return { dexId: Number(dexId), form: form || undefined, set: /^\d$/.test(set ?? '') ? Number(set) : undefined };
    })
    .filter((m) => Number.isInteger(m.dexId) && m.dexId > 0 && m.dexId <= 1025)
    .slice(0, TEAM_SIZE);
}

/** E.g. ".n.1": the second Pokémon in its normal form, the third in its second one, the rest in their first. */
const encodeFoeForms = (forms: (number | undefined)[]) =>
  Array.from(forms, (form) => (form === NORMAL_FORM ? 'n' : form || '')).join('.').replace(/\.+$/, '');

const decodeFoeForms = (text: string) =>
  text.split('.').slice(0, TEAM_SIZE).map((part) => (part === 'n' ? NORMAL_FORM : /^\d$/.test(part) ? Number(part) : undefined));

/** What the builds page shows. */
export interface BuildsSelection {
  team: TeamMember[];
  /** Position in the team, the next free position to add one, or null for the team overview. */
  slot: number | null;
  /** Shown without being in the team, because the team is full. */
  guest?: TeamMember;
  /** Left out: the opponent's highest level, or 50. */
  level?: number;
  trainerId?: string;
  /** Form picked for each of the opponent's Pokémon; see getFoes. */
  foeForms?: (number | undefined)[];
  /** The team came from someone's link, so it does not replace the saved one. */
  shared?: boolean;
  /** The plan that was opened, so that changes can be kept in it. */
  planId?: string;
}

const findMember = (team: TeamMember[], { dexId, form }: TeamMember) => team.findIndex((m) => m.dexId === dexId && m.form === form);

/** A shared team stays open only for its own Pokémon. */
const teamFor = ({ team, shared }: BuildsSelection, member: TeamMember) => (shared && findMember(team, member) < 0 ? loadTeam() : team);

/** Whether editing the set of this Pokémon puts it in the team first. */
export function joinsTeam(selection: BuildsSelection, member: TeamMember): boolean {
  const team = teamFor(selection, member);
  return findMember(team, member) < 0 && team.length < TEAM_SIZE;
}

/** Shows a Pokémon with the set seen on another page. */
export function editMember(selection: BuildsSelection, member: TeamMember): BuildsSelection {
  const team = teamFor(selection, member);
  const next = { ...selection, team: team.map((m, i) => (i === findMember(team, member) ? member : m)), shared: selection.shared && team === selection.team };
  return placeMember(next, member);
}

/** Shows a Pokémon, adding it to the team when there is room. */
export function placeMember(selection: BuildsSelection, member: TeamMember): BuildsSelection {
  const { team } = selection;
  const known = findMember(team, member);
  if (known >= 0) return { ...selection, slot: known, guest: undefined };
  if (team.length >= TEAM_SIZE) return { ...selection, guest: member };
  return { ...selection, team: [...team, member], slot: team.length, guest: undefined };
}

const readFoe = (params: URLSearchParams): Pick<BuildsSelection, 'level' | 'trainerId' | 'foeForms'> => {
  const level = Math.round(Number(params.get('level')));
  return {
    level: level >= 1 && level <= 100 ? level : undefined,
    trainerId: params.get('trainer') || undefined,
    foeForms: decodeFoeForms(params.get('foes') ?? ''),
  };
};

/** A plan, see getPlanLink. */
export function readPlanLink(link: string): BuildsSelection {
  const params = new URLSearchParams(link);
  return { team: decodeTeam(params.get('team')), slot: null, ...readFoe(params) };
}

export function readSelection(params: URLSearchParams): BuildsSelection {
  const saved = loadTeam();
  if (params.get('tab') !== 'builds') return { team: saved, slot: null };
  // Links from before teams name a single Pokémon.
  const single = Number(params.get('pokemon'));
  const linked = single
    ? decodeTeam(`${single}.${params.get('form') ?? ''}`)
    : decodeTeam(params.get('team'));
  const team = linked.length ? linked : saved;
  const slot = single && linked.length ? 1 : Math.round(Number(params.get('slot')));
  return {
    team,
    slot: slot >= 1 && slot <= team.length ? slot - 1 : null,
    ...readFoe(params),
    planId: params.get('plan') || undefined,
    shared: saved.length > 0 && encodeTeam(team) !== encodeTeam(saved),
  };
}

export function writeSelection(params: URLSearchParams, { team, slot, level, trainerId, foeForms, planId }: BuildsSelection): void {
  if (team.length) params.set('team', encodeTeam(team));
  if (slot !== null && slot < team.length) params.set('slot', String(slot + 1));
  if (level) params.set('level', String(level));
  if (trainerId) params.set('trainer', trainerId);
  const foes = trainerId && encodeFoeForms(foeForms ?? []);
  if (foes) params.set('foes', foes);
  if (planId) params.set('plan', planId);
}

export function loadTeam(): TeamMember[] {
  try {
    return decodeTeam(localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

/** Takes over the team from another tab. */
export function syncTeam(current: BuildsSelection): BuildsSelection {
  const team = loadTeam();
  if (current.shared || encodeTeam(team) === encodeTeam(current.team)) return current;
  return { ...current, team, slot: current.slot !== null && current.slot <= team.length ? current.slot : null, guest: undefined };
}

export function saveTeam(team: TeamMember[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, encodeTeam(team));
  } catch {
    // Storage is blocked or full: the link still holds the team.
  }
}
