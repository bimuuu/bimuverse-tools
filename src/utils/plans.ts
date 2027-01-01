import { useSyncExternalStore } from 'react';
import type { Translations } from '../i18n/translations';
import { decodeTeam, encodeTeam, writeSelection, type BuildsSelection } from './team';

/** A team kept together with the trainer it is meant for. */
export interface BattlePlan {
  id: string;
  /** Given by the player; left out: named after the trainer. */
  name?: string;
  /** What the Builds page shows, as in its address. The match-ups are worked out again on opening. */
  link: string;
}

const KEY = 'bimuverse-plans';
export const PLANS_SIZE = 30;
export const NAME_SIZE = 40;

const isPlan = (x: unknown): x is BattlePlan => {
  const { id, name, link } = (x ?? {}) as Partial<BattlePlan>;
  return typeof id === 'string' && typeof link === 'string' && decodeTeam(new URLSearchParams(link).get('team')).length > 0 && (name === undefined || typeof name === 'string');
};

function read(): readonly BattlePlan[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter(isPlan).slice(0, PLANS_SIZE) : [];
  } catch {
    return []; // unreadable: start over
  }
}

let plans: readonly BattlePlan[] | null = null;
const listeners = new Set<() => void>();
const current = () => (plans ??= read());

/** Also puts back what was deleted. False: the browser did not keep it. */
export function savePlans(next: readonly BattlePlan[]): boolean {
  plans = next;
  let kept = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    kept = false; // storage is unavailable: the plans last for this visit
  }
  listeners.forEach((tell) => tell());
  return kept;
}

const subscribe = (tell: () => void) => {
  // Another tab changed it.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    plans = null;
    tell();
  };
  listeners.add(tell);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(tell);
    window.removeEventListener('storage', onStorage);
  };
};

export const usePlans = () => useSyncExternalStore(subscribe, current);

export function getPlanLink({ team, level, trainerId, foeForms }: BuildsSelection): string {
  const params = new URLSearchParams();
  writeSelection(params, { team, slot: null, level, trainerId, foeForms });
  return params.toString();
}

export const getPlanName = ({ name }: BattlePlan, trainer: { name: string } | undefined, t: Translations): string =>
  name ?? (trainer ? t.plans.against(trainer.name) : t.plans.anyone);

/** Newest first. Null when there is no room. */
export function addPlan(selection: BuildsSelection): string | null {
  const list = current();
  if (list.length >= PLANS_SIZE) return null;
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  savePlans([{ id, link: getPlanLink(selection) }, ...list]);
  return id;
}

export const changePlan = (id: string, change: Partial<Pick<BattlePlan, 'name' | 'link'>>): boolean =>
  savePlans(current().map((plan) => (plan.id === id ? { ...plan, ...change } : plan)));

/** The plan that holds exactly this, and otherwise the opened one it was changed from. Another trainer makes it a new plan. */
export function findPlan(list: readonly BattlePlan[], selection: BuildsSelection): { plan?: BattlePlan; saved: boolean } {
  const link = getPlanLink(selection);
  const same = list.filter((plan) => plan.link === link);
  if (same.length) return { plan: same.find((plan) => plan.id === selection.planId) ?? same[0], saved: true };
  const opened = list.find((plan) => plan.id === selection.planId);
  return { plan: opened && (new URLSearchParams(opened.link).get('trainer') ?? undefined) === selection.trainerId ? opened : undefined, saved: false };
}

/** Whether the team, with its sets, is in any plan. */
export function isTeamKept(list: readonly BattlePlan[], { team }: BuildsSelection): boolean {
  const text = encodeTeam(team);
  return list.some((plan) => new URLSearchParams(plan.link).get('team') === text);
}
