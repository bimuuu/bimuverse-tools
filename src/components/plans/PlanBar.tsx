import React, { useState } from 'react';
import { ArrowRight, Check, ClipboardList } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { addPlan, changePlan, findPlan, getPlanLink, PLANS_SIZE, usePlans, type BattlePlan } from '../../utils/plans';
import type { BuildsSelection } from '../../utils/team';

interface PlanBarProps {
  selection: BuildsSelection;
  /** Ties the page to the plan it was kept as, so that later changes can go into it. */
  onKept: (planId: string) => void;
  onOpenPlans: () => void;
  nameOf: (plan: BattlePlan) => string;
  t: Translations;
}

const BUTTON = 'inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm cursor-pointer sm:flex-none';
const MAIN = `${BUTTON} bg-violet-300 font-extrabold text-slate-950 hover:bg-violet-200`;
const PLAIN = `${BUTTON} border border-slate-600 bg-slate-800 font-semibold text-white hover:border-violet-300`;

/** Keeps the team and the trainer on the Builds page as a plan. */
export const PlanBar: React.FC<PlanBarProps> = ({ selection, onKept, onOpenPlans, nameOf, t }) => {
  const p = t.plans;
  const plans = usePlans();
  const { plan, saved } = findPlan(plans, selection);
  const [full, setFull] = useState(false);
  const keep = () => {
    const id = addPlan(selection);
    setFull(!id);
    if (id) onKept(id);
  };
  const text = saved ? p.kept(nameOf(plan!)) : full && plans.length >= PLANS_SIZE ? p.full(PLANS_SIZE) : plan ? p.changed(nameOf(plan)) : selection.trainerId ? p.keepHint : p.keepTeamHint;
  return (
    <section aria-label={p.title} className="mb-4 flex flex-col gap-3 rounded-2xl border-2 border-violet-300/60 bg-violet-300/10 p-3 sm:flex-row sm:items-center sm:px-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-300 text-slate-950">
          {saved ? <Check className="h-5 w-5" /> : <ClipboardList className="h-5 w-5" />}
        </span>
        <p role="status" className="min-w-0 text-sm font-semibold leading-snug text-violet-50 [overflow-wrap:anywhere]">
          {text}
        </p>
      </div>
      <div className="flex flex-wrap gap-2 sm:shrink-0">
        {saved ? (
          <button type="button" onClick={onOpenPlans} className={PLAIN}>
            {p.see}
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        ) : (
          <>
            {plan && (
              <button type="button" onClick={() => changePlan(plan.id, { link: getPlanLink(selection) })} className={MAIN}>
                {p.keepChanges}
              </button>
            )}
            <button type="button" onClick={keep} className={plan ? PLAIN : MAIN}>
              {plan ? p.keepNew : p.keep}
            </button>
          </>
        )}
      </div>
    </section>
  );
};
