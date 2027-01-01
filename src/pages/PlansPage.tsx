import React, { useContext, useState } from 'react';
import { ArrowRight, ArrowRightLeft, ClipboardList, Compass, PackageSearch, Settings, Star as StarIcon, Wand2 } from 'lucide-react';
import type { Language, PageTab, Region, SpawnEntry, TrainerMode } from '../types';
import type { Translations } from '../i18n/translations';
import { findTrainer, readTrainerId, useTrainers } from '../utils/trainerTeams';
import { TrainersLoading } from '../components/trainer/TrainersLoading';
import { closeBackupLink, emptyBackup, isEmptyBackup, joinBackups, readBackup, readBackupLink, saveBackup, type AppProgress, type Backup } from '../utils/backup';
import { useByDex } from '../utils/byDex';
import type { HuntSelection } from '../utils/hunt';
import type { JourneySelection } from '../utils/journey';
import { OpenCountersContext } from '../utils/openItem';
import { BackToClose } from '../utils/pageHistory';
import { useFilter } from '../utils/pageFilters';
import { addPlan, changePlan, getPlanName, isTeamKept, PLANS_SIZE, savePlans, usePlans, type BattlePlan } from '../utils/plans';
import { useEvolution } from '../utils/pokemonDetails';
import { readRecentPages, saveRecentPages } from '../utils/recentPages';
import { getSpecialForms, getTransforms } from '../utils/specialForms';
import { saveStars, useStars, type Star } from '../utils/stars';
import { encodeTeam, readPlanLink, type BuildsSelection, type TeamMember } from '../utils/team';
import { BigSprite } from '../components/BigSprite';
import { EmptyBox } from '../components/EmptyBox';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { BackupModal } from '../components/plans/BackupModal';
import { MySettings } from '../components/plans/MySettings';
import { OngoingCards } from '../components/plans/OngoingCards';
import { PlanCard } from '../components/plans/PlanCard';
import { RecentPages } from '../components/plans/RecentPages';
import { StarredItems, StarredPokemon } from '../components/plans/StarredLists';
import { WindowTabs, type WindowTab } from '../components/WindowParts';

interface PlansPageProps {
  spawns: SpawnEntry[];
  /** The player's own, as it is on the Builds page now. */
  builds: BuildsSelection;
  journey: JourneySelection;
  hunt: HuntSelection;
  onOpenPlan: (selection: BuildsSelection) => void;
  onOpenBuilds: () => void;
  onOpenJourney: (region: Region) => void;
  onOpenSteps: () => void;
  onOpenHunt: () => void;
  onOpenDex: () => void;
  onOpenBasket: () => void;
  /** A starred Pokémon. */
  onOpenPokemon: (entry: SpawnEntry) => void;
  onBuildPokemon: (dexId: number) => void;
  onOpenSpawns: () => void;
  onOpenItems: () => void;
  /** From a backup; the page saves the rest itself. */
  onRestore: (progress: AppProgress) => void;
  onMode: (mode: TrainerMode) => void;
  onLangChange: (lang: Language) => void;
  onOpenPage: (tab: PageTab) => void;
  lang: Language;
  t: Translations;
}

const SHOWS = ['pokemon', 'items'] as const;
type Show = 'battles' | (typeof SHOWS)[number];

const BUTTON = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm cursor-pointer';
const MAIN = `${BUTTON} bg-violet-300 font-extrabold text-slate-950 hover:bg-violet-200`;
const PLAIN = `${BUTTON} border border-slate-600 bg-slate-800 font-semibold text-white hover:border-violet-300`;

/** Everything of this player in one place: what is under way, the teams kept for each fight, the stars, and the settings. */
export const PlansPage: React.FC<PlansPageProps> = ({ spawns, builds, journey, hunt, onOpenPlan, onOpenBuilds, onOpenJourney, onOpenSteps, onOpenHunt, onOpenDex, onOpenBasket, onOpenPokemon, onBuildPokemon, onOpenSpawns, onOpenItems, onRestore, onMode, onLangChange, onOpenPage, lang, t }) => {
  const p = t.plans;
  const openCounters = useContext(OpenCountersContext);
  const plans = usePlans();
  const byDex = useByDex(spawns);
  const evolution = useEvolution();
  const [deleted, setDeleted] = useState<{ plan: BattlePlan; at: number } | null>(null);
  const stars = useStars();
  const [unstarred, setUnstarred] = useState<{ star: Star; name: string; at: number } | null>(null);
  const [picked, setShow] = useFilter('plans', 'show', SHOWS);
  const show: Show = picked || 'battles';
  const { data: trainersData, waiting, failed: noTrainers } = useTrainers(
    show === 'battles' ? [builds.trainerId, ...plans.map((plan) => readPlanLink(plan.link).trainerId)].map((id) => readTrainerId(id)?.mode) : [],
  );
  /** Waits for an answer, because the team on the Builds page is in no plan. */
  const [opening, setOpening] = useState<BattlePlan | null>(null);

  const [restored, setRestored] = useState<{ before: Backup; pages: readonly PageTab[]; text: (b: Translations) => string } | null>(null);
  const [setting, setSetting] = useState(false);
  const own = () => readBackup({ team: builds.team, journey, hunt });
  const [incoming, setIncoming] = useState(readBackupLink);
  /** The window for taking everything to another device. Holds what is on this one. */
  const [moving, setMoving] = useState<Backup | null>(() => (incoming ? own() : null));
  const stopMoving = () => {
    closeBackupLink();
    setIncoming(null);
    setMoving(null);
  };
  /** With a way back at the top of the page. */
  const change = (before: Backup, next: Backup, text: (b: Translations) => string) => {
    setRestored({ before, pages: readRecentPages(), text });
    restore(next);
    window.scrollTo({ top: 0 });
  };
  const restore = (backup: Backup) => {
    saveBackup(backup);
    onRestore(backup);
    setDeleted(null);
    setUnstarred(null);
  };

  const spriteOf = ({ dexId, form }: TeamMember) =>
    (form && (getTransforms(getSpecialForms(dexId)).find((f) => f.label === form)?.sprite ?? evolution.data?.forms[`${dexId}/${form}`]?.sprite)) || (byDex.get(dexId)?.sprite ?? '');
  const slotOf = (mon: TeamMember) => {
    const entry = byDex.get(mon.dexId);
    return { name: `${entry?.name ?? ''}${mon.form ? ` (${mon.form.replace(/-/g, ' ')})` : ''}`, sprite: spriteOf(mon), type: entry?.types[0] };
  };
  const trainerOf = (selection: BuildsSelection) => findTrainer(trainersData, selection.trainerId);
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

  const starredPokemon = stars.flatMap((star) => (typeof star === 'number' ? (byDex.get(star) ?? []) : []));
  const starredItems = stars.filter((star) => typeof star === 'string');
  const tabs: WindowTab<Show>[] = [
    { id: 'battles', icon: ClipboardList, label: p.battles, count: plans.length },
    { id: 'pokemon', icon: Compass, label: t.stars.pokemon, count: starredPokemon.length },
    { id: 'items', icon: PackageSearch, label: t.stars.items, count: starredItems.length },
  ];
  const unstar = (star: Star, name: string) => {
    setUnstarred({ star, name, at: stars.indexOf(star) });
    saveStars(stars.filter((x) => x !== star));
  };
  const undoBar = (text: string, onUndo: () => void) => (
    <div role="status" className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-slate-700 bg-slate-900 py-1.5 pl-3 pr-1.5 text-sm text-slate-200">
      <span className="min-w-0 [overflow-wrap:anywhere]">{text}</span>
      <button type="button" onClick={onUndo} className={`${PLAIN} shrink-0`}>
        {t.builds.undo}
      </button>
    </div>
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader title={p.title} subtitle={p.subtitle} className="" />
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => setMoving(own())} className={`${PLAIN} flex-1 max-sm:px-2`}>
            <ArrowRightLeft className="h-4 w-4 shrink-0 text-violet-300" />
            {t.backup.open}
          </button>
          <button type="button" onClick={() => setSetting(true)} className={`${PLAIN} max-sm:px-3`}>
            <Settings className="h-4 w-4 shrink-0 text-violet-300" />
            {t.mine.settings}
          </button>
        </div>
      </div>
      {restored &&
        undoBar(restored.text(t), () => {
          saveRecentPages(restored.pages);
          restore(restored.before);
          setRestored(null);
        })}

      <h2 className="mb-3 text-lg font-extrabold text-white">{p.ongoing}</h2>
      <OngoingCards journey={journey} hunt={hunt} team={builds.team} spriteOf={spriteOf} onOpenJourney={onOpenJourney} onOpenSteps={onOpenSteps} onOpenBuilds={onOpenBuilds} onOpenHunt={onOpenHunt} onOpenDex={onOpenDex} onOpenBasket={onOpenBasket} t={t} />
      <RecentPages onOpen={onOpenPage} t={t} />

      <div className="mb-4 mt-8">
        <WindowTabs tabs={tabs} value={show} onChange={(id) => setShow(id === 'battles' ? '' : id)} label={p.keptLabel} />
      </div>

      {waiting ? (
        <TrainersLoading failed={noTrainers} className="h-64" t={t} />
      ) : show === 'battles' ? (
        <>
          {plans.length > 0 && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-slate-300">{p.battlesHint}</p>
              <button type="button" onClick={onOpenBuilds} className={PLAIN}>
                <Wand2 className="h-4 w-4 shrink-0 text-teal-300" />
                {p.build}
              </button>
            </div>
          )}
          {deleted &&
            room &&
            undoBar(p.removed(nameOf(deleted.plan)), () => {
              savePlans([...plans.slice(0, deleted.at), deleted.plan, ...plans.slice(deleted.at)]);
              setDeleted(null);
            })}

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
        </>
      ) : (
        <>
          {unstarred &&
            (typeof unstarred.star === 'number') === (show === 'pokemon') &&
            !stars.includes(unstarred.star) &&
            undoBar(t.stars.removedName(unstarred.name), () => {
              saveStars([...stars.slice(0, unstarred.at), unstarred.star, ...stars.slice(unstarred.at)]);
              setUnstarred(null);
            })}
          {(show === 'pokemon' ? starredPokemon : starredItems).length === 0 ? (
            <EmptyBox title={show === 'pokemon' ? t.stars.noPokemon : t.stars.noItems} hint={t.stars.how}>
              <span aria-hidden className="mx-auto mt-3 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-600 bg-slate-800 text-yellow-300">
                <StarIcon className="h-5 w-5" />
              </span>
              <button type="button" onClick={show === 'pokemon' ? onOpenSpawns : onOpenItems} className={`${MAIN} mt-4`}>
                {show === 'pokemon' ? t.stars.findPokemon : t.stars.findItems}
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </EmptyBox>
          ) : show === 'pokemon' ? (
            <StarredPokemon list={starredPokemon} onOpen={onOpenPokemon} onOpenBuilds={onBuildPokemon} onRemove={unstar} t={t} />
          ) : (
            <StarredItems ids={starredItems} onRemove={unstar} lang={lang} t={t} />
          )}
        </>
      )}

      {setting && <BackToClose onClose={() => setSetting(false)} />}
      {setting && (
        <MySettings
          mode={journey.mode}
          onMode={onMode}
          onLangChange={onLangChange}
          onClear={
            isEmptyBackup(own())
              ? undefined
              : () => {
                  const before = own();
                  change(before, emptyBackup(before), (b) => b.mine.cleared);
                  saveRecentPages([]);
                  setSetting(false);
                }
          }
          onClose={() => setSetting(false)}
          lang={lang}
          t={t}
        />
      )}

      {/* From a link, Back leads to where the link was. */}
      {moving && !incoming && <BackToClose onClose={stopMoving} />}
      {moving && (
        <BackupModal
          own={moving}
          incoming={incoming}
          onClose={stopMoving}
          onRestore={(backup, way) => {
            const { joined, left } = way === 'join' ? joinBackups(moving, backup) : { joined: backup, left: 0 };
            change(moving, joined, (b) => (left ? b.backup.doneLeft(left) : b.backup.done));
            stopMoving();
          }}
          t={t}
        />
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
