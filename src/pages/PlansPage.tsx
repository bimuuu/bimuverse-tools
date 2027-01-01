import React, { useContext, useMemo, useState } from 'react';
import { ArrowRight, ClipboardList, Wand2 } from 'lucide-react';
import type { Region, SpawnEntry, TrainersDataset } from '../types';
import type { Translations } from '../i18n/translations';
import { useByDex } from '../utils/byDex';
import type { HuntSelection } from '../utils/hunt';
import type { JourneySelection } from '../utils/journey';
import { OpenCountersContext } from '../utils/openItem';
import { addPlan, changePlan, getPlanName, isTeamKept, PLANS_SIZE, savePlans, usePlans, type BattlePlan } from '../utils/plans';
import { useEvolution } from '../utils/pokemonDetails';
import { getSpecialForms, getTransforms } from '../utils/specialForms';
import { encodeTeam, readPlanLink, type BuildsSelection, type TeamMember } from '../utils/team';
import { BigSprite } from '../components/BigSprite';
import { EmptyBox } from '../components/EmptyBox';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { OngoingCards } from '../components/plans/OngoingCards';
import { PlanCard } from '../components/plans/PlanCard';

interface PlansPageProps {
  spawns: SpawnEntry[];
  trainersData: TrainersDataset;
  /** The player's own, as it is on the Builds page now. */
  builds: BuildsSelection;
  journey: JourneySelection;
  hunt: HuntSelection;
  onOpenPlan: (selection: BuildsSelection) => void;
  onOpenBuilds: () => void;
  onOpenJourney: (region: Region) => void;
  onOpenSteps: () => void;
  onOpenHunt: () => void;
  onOpenBasket: () => void;
  t: Translations;
}

const BUTTON = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm cursor-pointer';
const MAIN = `${BUTTON} bg-violet-300 font-extrabold text-slate-950 hover:bg-violet-200`;
const PLAIN = `${BUTTON} border border-slate-600 bg-slate-800 font-semibold text-white hover:border-violet-300`;

/** What the player has under way, and the teams kept for each fight. */
export const PlansPage: React.FC<PlansPageProps> = ({ spawns, trainersData, builds, journey, hunt, onOpenPlan, onOpenBuilds, onOpenJourney, onOpenSteps, onOpenHunt, onOpenBasket, t }) => {
  const p = t.plans;
  const openCounters = useContext(OpenCountersContext);
  const plans = usePlans();
  const byDex = useByDex(spawns);
  const evolution = useEvolution();
  const trainers = useMemo(() => new Map(Object.values(trainersData).flat().map((trainer) => [trainer.id, trainer])), [trainersData]);
  const [deleted, setDeleted] = useState<{ plan: BattlePlan; at: number } | null>(null);
  /** Waits for an answer, because the team on the Builds page is in no plan. */
  const [opening, setOpening] = useState<BattlePlan | null>(null);

  const spriteOf = ({ dexId, form }: TeamMember) =>
    (form && (getTransforms(getSpecialForms(dexId)).find((f) => f.label === form)?.sprite ?? evolution.data?.forms[`${dexId}/${form}`]?.sprite)) || (byDex.get(dexId)?.sprite ?? '');
  const slotOf = (mon: TeamMember) => {
    const entry = byDex.get(mon.dexId);
    return { name: `${entry?.name ?? ''}${mon.form ? ` (${mon.form.replace(/-/g, ' ')})` : ''}`, sprite: spriteOf(mon), type: entry?.types[0] };
  };
  const trainerOf = (selection: BuildsSelection) => (selection.trainerId ? trainers.get(selection.trainerId) : undefined);
  const nameOf = (plan: BattlePlan) => getPlanName(plan, trainerOf(readPlanLink(plan.link)), t);

  const unsaved = builds.team.length > 0 && !isTeamKept(plans, builds);
  const room = plans.length < PLANS_SIZE;
  const openNow = (plan: BattlePlan) => onOpenPlan({ ...readPlanLink(plan.link), planId: plan.id });
  const open = (plan: BattlePlan) => {
    const same = encodeTeam(readPlanLink(plan.link).team) === encodeTeam(builds.team);
    if (unsaved && !same) setOpening(plan);
    else openNow(plan);
  };
  const current = trainerOf(builds);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={p.title} subtitle={p.subtitle} />

      <h2 className="mb-3 text-lg font-extrabold text-white">{p.ongoing}</h2>
      <OngoingCards journey={journey} hunt={hunt} spriteOf={spriteOf} onOpenJourney={onOpenJourney} onOpenSteps={onOpenSteps} onOpenHunt={onOpenHunt} onOpenBasket={onOpenBasket} t={t} />

      <div className="mb-3 mt-8 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-white">
          {p.battles} <span className="text-sm font-semibold text-slate-400">{plans.length}/{PLANS_SIZE}</span>
        </h2>
        {plans.length > 0 && (
          <button type="button" onClick={onOpenBuilds} className={PLAIN}>
            <Wand2 className="h-4 w-4 shrink-0 text-teal-300" />
            {p.build}
          </button>
        )}
      </div>

      {deleted && room && (
        <div role="status" className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-slate-700 bg-slate-900 py-1.5 pl-3 pr-1.5 text-sm text-slate-200">
          <span className="min-w-0 [overflow-wrap:anywhere]">{p.removed(nameOf(deleted.plan))}</span>
          <button
            type="button"
            onClick={() => {
              savePlans([...plans.slice(0, deleted.at), deleted.plan, ...plans.slice(deleted.at)]);
              setDeleted(null);
            }}
            className={`${PLAIN} shrink-0`}
          >
            {t.builds.undo}
          </button>
        </div>
      )}

      {unsaved && (
        <div className="mb-3 flex flex-col gap-3 rounded-2xl border-2 border-violet-300/60 bg-violet-300/10 p-3 sm:flex-row sm:items-center sm:px-4">
          <div className="min-w-0 flex-1">
            <p className="text-base font-extrabold text-white">{p.unsaved}</p>
            <p className="text-sm text-slate-200">{room ? (current ? p.against(current.name) : p.noTrainer) : p.full(PLANS_SIZE)}</p>
          </div>
          <div aria-hidden className="flex gap-1">
            {builds.team.map((mon, i) => (
              <BigSprite key={i} src={spriteOf(mon)} className="h-10 w-10" />
            ))}
          </div>
          {room && (
            <button type="button" onClick={() => addPlan(builds)} className={MAIN}>
              <ClipboardList className="h-4 w-4 shrink-0" />
              {p.keep}
            </button>
          )}
        </div>
      )}

      {plans.length > 0 ? (
        <ul className="grid gap-3 lg:grid-cols-2">
          {plans.map((plan) => {
            const selection = readPlanLink(plan.link);
            const trainer = trainerOf(selection);
            const beaten = trainer?.mode === journey.mode ? (journey.beaten[trainer.region] ?? 0) : -1;
            return (
              <PlanCard
                key={plan.id}
                name={nameOf(plan)}
                team={selection.team.map(slotOf)}
                trainer={trainer}
                level={selection.level}
                state={!trainer || beaten < 0 ? undefined : trainer.order <= beaten ? 'beaten' : trainer.region === journey.region && trainer.order === beaten + 1 ? 'next' : undefined}
                onOpen={() => open(plan)}
                onRename={(name) => changePlan(plan.id, { name: name && name !== nameOf({ ...plan, name: undefined }) ? name : undefined })}
                onDelete={() => {
                  savePlans(plans.filter((x) => x.id !== plan.id));
                  setDeleted({ plan, at: plans.indexOf(plan) });
                }}
                onCounters={() => openCounters({ trainerId: trainer!.id })}
                t={t}
              />
            );
          })}
        </ul>
      ) : (
        !unsaved && (
          <EmptyBox title={p.empty} hint={p.emptyHint}>
            <button type="button" onClick={onOpenBuilds} className={`${MAIN} mt-4`}>
              {p.build}
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </EmptyBox>
        )
      )}

      {opening && (
        <Modal fit label={p.replaceTitle} closeLabel={t.closeModal} onClose={() => setOpening(null)}>
          <h2 className="pr-14 text-xl font-extrabold text-white">{p.replaceTitle}</h2>
          <p className="mt-1 text-sm text-slate-300">{room ? p.replaceHint(nameOf(opening)) : p.full(PLANS_SIZE)}</p>
          <div aria-hidden className="my-4 flex flex-wrap gap-2">
            {builds.team.map((mon, i) => (
              <BigSprite key={i} src={spriteOf(mon)} className="h-14 w-14" />
            ))}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            {room && (
              <button
                type="button"
                onClick={() => {
                  addPlan(builds);
                  openNow(opening);
                }}
                className={MAIN}
              >
                {p.keepFirst}
              </button>
            )}
            <button type="button" onClick={() => openNow(opening)} className={PLAIN}>
              {p.replace}
            </button>
            <button type="button" onClick={() => setOpening(null)} className={PLAIN}>
              {p.cancel}
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
};
