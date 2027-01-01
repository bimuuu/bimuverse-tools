import type { Translations } from '../i18n/translations';
import { createSavedList } from './savedList';
import { decodeTeam, encodeTeam, writeSelection, type BuildsSelection } from './team';

/** A team kept together with the trainer it is meant for. */
export interface BattlePlan {
  id: string;
  /** Given by the player; left out: named after the trainer. */
  name?: string;
  /** What the Builds page shows, as in its address. The match-ups are worked out again on opening. */
  link: string;
}

export const PLANS_SIZE = 30;
export const NAME_SIZE = 40;

const isPlan = (x: unknown): x is BattlePlan => {
  const { id, name, link } = (x ?? {}) as Partial<BattlePlan>;
  return typeof id === 'string' && typeof link === 'string' && decodeTeam(new URLSearchParams(link).get('team')).length > 0 && (name === undefined || typeof name === 'string');
};

const plans = createSavedList('bimuverse-plans', isPlan, PLANS_SIZE);
export const usePlans = plans.use;
export const readPlans = plans.get;
export const parsePlans = plans.parse;
/** Also puts back what was deleted. */
export const savePlans = plans.set;

export function getPlanLink({ team, level, trainerId, foeForms }: BuildsSelection): string {
  const params = new URLSearchParams();
  writeSelection(params, { team, slot: null, level, trainerId, foeForms });
  return params.toString();
}

export const getPlanName = ({ name }: BattlePlan, trainer: { name: string } | undefined, t: Translations): string =>
  name ?? (trainer ? t.plans.against(trainer.name) : t.plans.anyone);

export const newPlanId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/** Newest first. Null when there is no room. */
export function addPlan(selection: BuildsSelection): string | null {
  const list = plans.get();
  if (list.length >= PLANS_SIZE) return null;
  const id = newPlanId();
  savePlans([{ id, link: getPlanLink(selection) }, ...list]);
  return id;
}

export const changePlan = (id: string, change: Partial<Pick<BattlePlan, 'name' | 'link'>>): void =>
  savePlans(plans.get().map((plan) => (plan.id === id ? { ...plan, ...change } : plan)));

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
