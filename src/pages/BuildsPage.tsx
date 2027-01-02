import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Egg } from 'lucide-react';
import type { BaseStats, BattleData, BreedingSelection, BuildsData, Language, SpawnEntry, TrainerEntry } from '../types';
import { BigSprite } from '../components/BigSprite';
import { ExampleCards } from '../components/pokemon/ExampleCards';
import type { Translations } from '../i18n/translations';
import { BuildCard } from '../components/builds/BuildCard';
import { OpponentPanel } from '../components/builds/OpponentPanel';
import { MatchSet } from '../components/builds/MatchSet';
import { FormChoices, getFinalName, SetButtons } from '../components/builds/SetChoices';
import { MatchupList } from '../components/builds/MatchupList';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { SignaturePowers } from '../components/builds/SignaturePowers';
import { Suggestions } from '../components/builds/Suggestions';
import { SwapWindow } from '../components/builds/SwapWindow';
import { TeamBar } from '../components/builds/TeamBar';
import { TeamTypesCard } from '../components/builds/TeamTypesCard';
import { WeakLinks } from '../components/builds/WeakLinks';
import { PlanBar } from '../components/plans/PlanBar';
import { TYPE_LOOKS } from '../components/cardLooks';
import { TypeBadge } from '../components/TypeBadge';
import type { Build, Matchup } from '../utils/buildAdvisor';
import { useBattleData, useBuilds, useTeamDetails } from '../utils/pokemonDetails';
import { evaluateMember, getUsualLevel, toKeptSet, type Evaluated } from '../utils/evaluateMember';
import { formatDelta, getFoes, type Foe } from '../utils/battleForms';
import { getSpecialForms, getTransforms } from '../utils/specialForms';
import { hasLegendaryGuide } from '../utils/legendary';
import type { UpgradeChoice, UpgradeSource } from '../utils/upgrade';
import { getSetGoals } from '../utils/breeding';
import { getBaseStatTotal } from '../utils/statSummary';
import { getBattleSize } from '../utils/trainers';
import type { Ally } from '../utils/switchIns';
import type { HuntWish } from '../utils/hunt';
import { useLevelCap, useNextTrainer } from '../utils/nextTrainer';
import { useOrigin } from '../utils/pageHistory';
import type { JourneySelection } from '../utils/journey';
import { useLevelMovesOnly } from '../utils/moveChoice';
import { loadTeam, placeMember, readPlanLink, TEAM_SIZE, type BuildsSelection, type TeamMember } from '../utils/team';
import { getPlanName } from '../utils/plans';
import { assignFoes, getSwaps, getTeamTypes, getWeakLinks } from '../utils/teamAdvisor';
import { LoadError } from '../components/LoadError';
import { getFormPower } from '../utils/powers';
import { HowToButton } from '../components/powers/HowToButton';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { getTeamLink } from '../utils/shareLink';
import { findTrainer, readTrainerId, useTrainers } from '../utils/trainerTeams';
import { useByDex } from '../utils/byDex';
import { SetTabs } from '../components/builds/SetTabs';
import { useWin, WonBar } from '../components/trainer/WinButton';
import { FusionNote } from '../components/builds/FusionNote';
import { TickedBar } from '../components/dex/TickedBar';
import { EmptyBox } from '../components/EmptyBox';

interface BuildsPageProps {
  spawns: SpawnEntry[];
  selection: BuildsSelection;
  onChange: (selection: BuildsSelection) => void;
  journey: JourneySelection;
  onJourney: (journey: JourneySelection) => void;
  onOpenBreeding: (selection: BreedingSelection) => void;
  onOpenTraining: (evs: Partial<BaseStats>, dexId: number) => void;
  onOpenUpgrade: (choice: Partial<UpgradeChoice>, source: UpgradeSource) => void;
  onOpenHunt: (team: HuntWish[]) => void;
  onOpenPlans: () => void;
  lang: Language;
  t: Translations;
}

const EXAMPLES = [445, 448, 94, 6, 658, 149];
const PICKER_ID = 'builds-pokemon';

export const BuildsPage: React.FC<BuildsPageProps> = ({ spawns, selection, onChange, journey, onJourney, onOpenBreeding, onOpenTraining, onOpenUpgrade, onOpenHunt, onOpenPlans, lang, t }) => {
  const { data: trainersData, waiting, failed: noTrainer } = useTrainers([readTrainerId(selection.trainerId)?.mode]);
  const trainer = findTrainer(trainersData, selection.trainerId);
  const foes = useMemo(() => trainer && getFoes(trainer, selection.foeForms), [trainer, selection.foeForms]);
  const levelMovesOnly = useLevelMovesOnly();
  const { team, guest } = selection;

  const ownCap = useLevelCap(journey);
  const autoLevel = getUsualLevel(selection, trainer?.team, ownCap.cap);
  const level = selection.level ?? autoLevel;
  const levelWaiting = ownCap.loading && !selection.level && !selection.trainerId && !selection.shared;

  // Which set is best depends on the opponent, its forms and the level, so picked sets are dropped when those change.
  const withBestSets = team.map(({ dexId, form }) => ({ dexId, form }));
  const win = useWin(journey, onJourney);
  const { next: nextTrainer } = useNextTrainer(journey);
  /** The sets that were dropped last, to take them back while the team is still as it was left then. */
  const [dropped, setDropped] = useState<{ before: BuildsSelection; team: TeamMember[] } | null>(null);
  const undoable = dropped?.team === team ? dropped.before : null;
  const changeFight = (change: Pick<BuildsSelection, 'trainerId' | 'level' | 'foeForms'>) => {
    // Typing a level changes it digit by digit, so the first one counts.
    const before = undoable ?? (team.some(({ set }) => set !== undefined) ? selection : null);
    win.forget();
    setDropped(before && { before, team: withBestSets });
    onChange({ ...selection, ...change, team: withBestSets });
  };
  const undoFight = ({ team, trainerId, level, foeForms }: BuildsSelection) => onChange({ ...selection, team, trainerId, level, foeForms });
  const changeFoeForms = (foeForms: BuildsSelection['foeForms']) => changeFight({ foeForms });

  const byDex = useByDex(spawns);
  const [suggesting, setSuggesting] = useState(false);
  /** Suggested for a full team; the page stays as it is until someone makes room. */
  const [pending, setPending] = useState<TeamMember | null>(null);
  /** The guest's set is being looked at, so the question who to replace waits. */
  const [looking, setLooking] = useState(false);
  const newcomer = pending ?? guest;
  const asking = pending ?? (looking ? undefined : guest);
  const members = useMemo(() => (newcomer ? [...team, newcomer] : team), [team, newcomer]);
  const needsData = members.length > 0 || suggesting;
  const details = useTeamDetails(members.map((m) => m.dexId));
  const battle = useBattleData(needsData);
  const builds = useBuilds(needsData);

  // Null while a member or the opponent is still loading.
  const evaluated = useMemo(
    () =>
      members.map((member): Evaluated | null => {
        const data = details.found.get(member.dexId);
        const pokemon = byDex.get(member.dexId);
        if (waiting || levelWaiting || !data || !pokemon || !battle.data || !builds.data) return null;
        return evaluateMember(member, pokemon, data, { level, levelMovesOnly, foes, battle: battle.data, builds: builds.data });
      }),
    [members, details.found, battle.data, builds.data, byDex, level, levelMovesOnly, foes, waiting, levelWaiting],
  );
  /** Members that have a set, once all are loaded. */
  const fielded = useMemo(() => {
    const own = evaluated.slice(0, team.length);
    if (own.some((e) => !e)) return null;
    return own.flatMap((e) =>
      e?.chosen ? [{ ...e, dexId: e.member.dexId, types: e.form.types, build: e.chosen.build, matchups: e.chosen.matchups }] : [],
    );
  }, [evaluated, team.length]);

  /** The member a replacement is looked for. */
  const [leaving, setLeaving] = useState<Pick<TeamMember, 'dexId' | 'form'> | null>(null);
  const leavingIndex = leaving ? team.findIndex((m) => m.dexId === leaving.dexId && m.form === leaving.form) : -1;
  const staying = useMemo(() => fielded?.filter((f) => f.member !== team[leavingIndex]) ?? [], [fielded, team, leavingIndex]);
  const weak = useMemo(() => (trainer && fielded ? getWeakLinks(fielded).map((i) => fielded[i]) : []), [trainer, fielded]);

  const swaps = useMemo(() => {
    if (!newcomer || !builds.data || evaluated.some((e) => !e)) return null;
    const all = evaluated.map((e) => (e?.chosen ? { types: e.form.types, build: e.chosen.build, matchups: e.chosen.matchups } : null));
    const added = all[team.length];
    return added && getSwaps(all.slice(0, team.length), added, builds.data);
  }, [newcomer, evaluated, team.length, builds.data]);

  const slot = guest ? undefined : selection.slot !== null && selection.slot > team.length ? null : selection.slot;
  const memberIndex = guest ? team.length : slot !== null && slot !== undefined && slot < team.length ? slot : null;
  const shown = memberIndex === null ? undefined : members[memberIndex];
  const nameOf = (m: TeamMember) => {
    const name = byDex.get(m.dexId)?.name ?? '';
    return m.form ? `${name} (${m.form.replace(/-/g, ' ')})` : name;
  };
  const spriteOf = (m: TeamMember) =>
    getTransforms(getSpecialForms(m.dexId)).find((f) => f.label === m.form)?.sprite ??
    details.found.get(m.dexId)?.forms.find((f) => f.label === m.form)?.sprite ?? byDex.get(m.dexId)?.sprite ?? '';
  const sending = useMemo(
    () => (trainer && fielded?.length ? sendList(fielded.map((f) => ({ name: nameOf(f.member), sprite: spriteOf(f.member), matchups: f.matchups }))) : null),
    [trainer, fielded, byDex],
  );
  const allies = useMemo(
    () => (trainer && getBattleSize(trainer) === 1 ? fielded?.map((f): Ally => ({ name: nameOf(f.member), matchups: f.matchups, build: f.build, input: f.input })) : undefined),
    [trainer, fielded, byDex],
  );

  const slotOf = (m: TeamMember) => ({ name: nameOf(m), sprite: spriteOf(m), type: byDex.get(m.dexId)?.types[0] });
  const dropNewcomer = () => {
    setPending(null);
    if (guest) onChange({ ...selection, slot: null, guest: undefined });
  };

  const replaceAt = (index: number, member: TeamMember) =>
    join({ ...selection, team: team.map((m, i) => (i === index ? member : m)), slot: index, guest: undefined }, member);
  /** Changes the open slot's Pokémon, or adds one when none is open. */
  const pick = (dexId: number) => {
    setLooking(false);
    if (shown && !guest && shown.dexId === dexId) showResult();
    else if (shown && !guest && memberIndex !== null) replaceAt(memberIndex, { dexId });
    else {
      const member = { dexId };
      const next = placeMember(selection, member);
      join(next, member);
      // It is in the team already.
      if (next.team === team && !next.guest) showResult();
    }
  };
  const updateShown = (change: Partial<TeamMember>) => {
    if (!shown || memberIndex === null) return;
    const next = { ...shown, ...change };
    onChange(guest ? { ...selection, guest: next } : { ...selection, team: team.map((m, i) => (i === memberIndex ? next : m)) });
  };
  const resultRef = useRef<HTMLDivElement>(null);
  /** Goes down to the sets or the overview once drawn, also when they were open already. They start far below the team on phones. */
  const [resultAsked, setResultAsked] = useState(0);
  const showResult = () => setResultAsked((n) => n + 1);
  useEffect(() => {
    if (resultAsked) resultRef.current?.scrollIntoView();
  }, [resultAsked]);
  // The same for a Pokémon opened from another page; from the menu the page starts at the top.
  const arrived = useRef({ origin: useOrigin(), open: selection.slot !== null && selection.slot < team.length });
  arrived.current.origin = useOrigin();
  useEffect(() => {
    const timer = window.setTimeout(() => arrived.current.origin && arrived.current.open && resultRef.current?.scrollIntoView());
    return () => window.clearTimeout(timer);
  }, []);
  const openSlot = (next: number | null) => {
    setLeaving(null);
    onChange({ ...selection, slot: next, guest: undefined });
    if (next === team.length) document.getElementById(PICKER_ID)?.focus();
  };
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const [replaceAsked, setReplaceAsked] = useState(0);
  useEffect(() => {
    if (replaceAsked) suggestionsRef.current?.scrollIntoView();
  }, [replaceAsked]);
  /** Opens the suggestions, which are part of the overview. */
  const findReplacement = ({ dexId, form }: TeamMember) => {
    openSlot(null);
    setLeaving({ dexId, form });
    setReplaceAsked((n) => n + 1);
  };
  const openSet = (next: number | null) => {
    openSlot(next);
    showResult();
  };
  /** Who just joined, until the team changes again: says where the moves are. */
  const [joined, setJoined] = useState<{ team: TeamMember[]; member: TeamMember; replaced?: { member: TeamMember; before: TeamMember[] } } | null>(null);
  const join = (next: BuildsSelection, member: TeamMember, replaced?: TeamMember) => {
    win.forget();
    setJoined(next.team === team ? null : { team: next.team, member, replaced: replaced && { member: replaced, before: team } });
    onChange(next);
  };
  const newest = joined?.team === team ? joined.member : null;
  const replaced = newest && joined?.replaced;
  /** Keeps showing the same Pokémon, unless it is the one removed. A waiting guest takes the free place. */
  const removeAt = (index: number) => {
    const { slot: open } = selection;
    const next: BuildsSelection = {
      ...selection,
      team: team.filter((_, i) => i !== index),
      slot: open === null || open === index ? null : open - Number(open > index),
    };
    onChange(guest ? placeMember(next, guest) : next);
  };

  const [cleared, setCleared] = useState<TeamMember[]>([]);
  const setTeam = (next: TeamMember[]) => onChange({ ...selection, team: next, slot: null, guest: undefined });

  const failed = noTrainer || (needsData && (battle.failed || builds.failed || details.failed.size > 0));
  const retry = () => noTrainer ? window.location.reload() : [battle, builds, details].forEach((x) => x.retry());

  const replacing = leavingIndex >= 0 ? { ...slotOf(team[leavingIndex]), dexId: team[leavingIndex].dexId } : undefined;
  /** Next to who leaves while a replacement is looked for, at the end otherwise. */
  const suggestions = (
    <div ref={suggestionsRef} className="scroll-mt-36 lg:scroll-mt-24">
      <Suggestions
        team={staying}
        replacing={replacing}
        onCancelReplace={() => setLeaving(null)}
        trainer={trainer}
        foes={foes}
        level={level}
        levelMovesOnly={levelMovesOnly}
        spawns={spawns}
        battle={fielded ? battle.data : null}
        builds={fielded ? builds.data : null}
        wanted={suggesting || Boolean(replacing)}
        onWanted={() => setSuggesting(true)}
        onAdd={(dexId, form) => {
          const member = { dexId, form };
          if (leavingIndex >= 0) {
            join({ ...selection, team: team.map((m, i) => (i === leavingIndex ? member : m)), slot: null, guest: undefined }, member, team[leavingIndex]);
            setLeaving(null);
            showResult();
            return;
          }
          const next = placeMember(selection, member);
          if (next.guest) setPending(next.guest);
          else join({ ...next, slot: null }, member);
        }}
        t={t}
      />
    </div>
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={t.builds.title} subtitle={t.builds.subtitle} />

      <TeamBar
        team={team.map(slotOf)}
        slot={slot}
        onSlot={(next) => (next < team.length ? openSet(next) : openSlot(next))}
        onOverview={() => openSet(null)}
        onRemove={removeAt}
        // Without an opponent the level is the sender's own.
        link={getTeamLink(trainer ? selection : { ...selection, level })}
        onClear={() => {
          setCleared(team);
          setTeam([]);
        }}
        onUndoClear={team.length === 0 && cleared.length > 0 ? () => setTeam(cleared) : undefined}
        shared={Boolean(selection.shared)}
        onBackToMine={() => onChange({ ...selection, team: loadTeam(), level: selection.trainerId ? selection.level : undefined, slot: null, guest: undefined, shared: false })}
        onKeepShared={() => onChange({ ...selection, shared: false })}
        onHunt={() => onOpenHunt(team.map(({ dexId, form }) => ({ dexId, form })))}
        t={t}
      >
        <PokemonPicker
          spawns={spawns}
          label={shown && !guest ? t.builds.pickForSlot(memberIndex! + 1) : t.builds.pickForTeam}
          selected={shown && !guest ? byDex.get(shown.dexId) : undefined}
          onSelect={pick}
          t={t}
        />
      </TeamBar>

      {guest && !asking && (
        <div className="mb-4 flex flex-col gap-3 rounded-2xl border-2 border-amber-300/70 bg-amber-300/10 p-4 sm:flex-row sm:items-center">
          <p className="min-w-0 flex-1 text-base font-bold text-amber-50">{t.builds.notInTeam(nameOf(guest))}</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setLooking(false)} className="min-h-11 flex-1 rounded-xl bg-amber-300 px-4 text-sm font-bold text-slate-950 hover:bg-amber-200 cursor-pointer">
              {t.builds.chooseSwap}
            </button>
            <button type="button" onClick={dropNewcomer} className="min-h-11 rounded-xl border-2 border-slate-600 bg-slate-800 px-4 text-sm font-bold text-white hover:border-slate-400 cursor-pointer">
              {t.builds.cancel}
            </button>
          </div>
        </div>
      )}
      {asking && (
        <SwapWindow
          newcomer={slotOf(asking)}
          team={team.map(slotOf)}
          swaps={swaps}
          foes={foes?.length ?? 0}
          onSwap={(index) => {
            // From the suggestions the overview stays open, so more can be added.
            if (pending) join({ ...selection, team: team.map((m, i) => (i === index ? pending : m)), slot: null, guest: undefined }, pending);
            else replaceAt(index, asking);
            setPending(null);
          }}
          onLook={() => {
            setLooking(true);
            setPending(null);
            if (pending) onChange({ ...selection, guest: pending });
            window.scrollTo({ top: 0 });
          }}
          onCancel={dropNewcomer}
          onClose={() => (pending ? setPending(null) : setLooking(true))}
          t={t}
        />
      )}

      <OpponentPanel
        trainer={trainer}
        waiting={waiting}
        onTrainer={(trainerId) => changeFight({ trainerId, foeForms: undefined, level: undefined })}
        journey={journey}
        onWin={(name) => {
          setDropped(null);
          setJoined(null);
          win.win(name);
        }}
        level={level}
        autoLevel={autoLevel}
        ownCap={ownCap.cap}
        levelWaiting={levelWaiting}
        onLevel={(next) => changeFight({ level: next })}
        lang={lang}
        t={t}
      />

      {team.length > 0 && !waiting && (
        <PlanBar
          selection={selection}
          onKept={(planId) => onChange({ ...selection, planId })}
          onOpenPlans={onOpenPlans}
          nameOf={(plan) => getPlanName(plan, findTrainer(trainersData, readPlanLink(plan.link).trainerId), t)}
          t={t}
        />
      )}

      <WonBar win={win} next={nextTrainer?.name} t={t} />
      {undoable && !waiting && (
        <TickedBar text={t.builds.setsReplaced(trainer?.name)} line={[]} onLine={() => undefined} onUndo={() => undoFight(undoable)} onClose={() => setDropped(null)} t={t} />
      )}

      {newest && !asking && (
        <TickedBar
          text={replaced ? t.builds.replaced(nameOf(newest), nameOf(replaced.member)) : t.builds.joined(nameOf(newest))}
          line={[]}
          onLine={() => undefined}
          onUndo={replaced ? () => onChange({ ...selection, team: replaced.before }) : undefined}
          action={replaced ? undefined : {
            label: t.builds.seeMoves,
            onClick: () => {
              setJoined(null);
              openSet(team.indexOf(newest));
            },
          }}
          onClose={() => setJoined(null)}
          t={t}
        />
      )}

      <div ref={resultRef} className="scroll-mt-36 lg:scroll-mt-24">
      {team.length > 0 && <SetTabs team={team.map(slotOf)} open={slot} onOpen={openSlot} t={t} />}
      {failed ? (
        <LoadError onRetry={retry} t={t} />
      ) : shown && memberIndex !== null ? (
        evaluated[memberIndex] && battle.data && builds.data ? (
          <BuildResult
            key={`${memberIndex}-${shown.dexId}`}
            evaluated={evaluated[memberIndex]!}
            onOpenBreeding={onOpenBreeding}
            onOpenTraining={onOpenTraining}
            onOpenUpgrade={onOpenUpgrade}
            onReplace={guest ? undefined : () => findReplacement(shown)}
            onFormChange={(form) => updateShown({ form, set: undefined })}
            onSetChange={(set) => updateShown({ set: toKeptSet(evaluated[memberIndex]!.options, set) })}
            level={level}
            trainer={trainer}
            foes={foes}
            onFoeForms={changeFoeForms}
            spawns={spawns}
            battle={battle.data}
            builds={builds.data}
            lang={lang}
            t={t}
          />
        ) : (
          <div role="status" aria-label={t.detailsLoading} className="h-96 animate-pulse rounded-2xl bg-slate-800/60" />
        )
      ) : (
        <div className="flex flex-col gap-4">
          {team.length < TEAM_SIZE && (slot !== null || team.length === 0) && (
            <ExampleCards
              title={team.length ? t.builds.pickForSlot(team.length + 1) : t.builds.pickHint}
              ids={EXAMPLES.filter((id) => !team.some((m) => m.dexId === id))}
              byDex={byDex}
              className="mt-2"
              onSelect={pick}
              t={t}
            />
          )}
          {slot === null && trainer && Boolean(fielded?.length) && (
            <WeakLinks
              weak={weak.map((f) => ({ ...slotOf(f.member), matchups: f.matchups }))}
              leaving={weak.findIndex((f) => f.member === team[leavingIndex])}
              trainerName={trainer.name}
              onReplace={(i) => findReplacement(weak[i].member)}
              t={t}
            />
          )}
          {slot === null && replacing && suggestions}
          {slot === null && team.length > 0 && (
            fielded && battle.data && builds.data ? (
              fielded.length > 0 && (
                trainer ? (
                  <MatchupList
                    key={trainer.id}
                    {...sending!}
                    team={allies}
                    trainerId={trainer.id}
                    trainerName={trainer.name}
                    size={getBattleSize(trainer)}
                    foes={foes!}
                    onFoeForms={changeFoeForms}
                    battle={battle.data}
                    t={t}
                  />
                ) : (
                  <TeamTypesCard types={getTeamTypes(fielded, builds.data)} teamSize={fielded.length} t={t} />
                )
              )
            ) : (
              <div role="status" aria-label={t.detailsLoading} className="h-64 animate-pulse rounded-2xl bg-slate-800/60" />
            )
          )}
          {slot === null && !replacing && (team.length > 0 || trainer) && suggestions}
          {slot === null && team.length > 0 && <p className="text-xs leading-relaxed text-slate-500">{t.builds.limits}</p>}
        </div>
      )}
      </div>
    </section>
  );
};

/** Who to send against each foe, in the shape MatchupList takes. */
function sendList(team: { name: string; sprite: string; matchups: Matchup[] }[]) {
  const assigned = assignFoes(team.map((m) => m.matchups));
  return {
    matchups: assigned.map((a) => a.matchup),
    senders: assigned.map((a) => ({
      member: a.member,
      name: team[a.member].name,
      sprite: team[a.member].sprite,
      others: a.others.map((i) => team[i].name),
    })),
  };
}

interface BuildResultProps {
  evaluated: Evaluated;
  onOpenBreeding: (selection: BreedingSelection) => void;
  onOpenTraining: (evs: Partial<BaseStats>, dexId: number) => void;
  onOpenUpgrade: (choice: Partial<UpgradeChoice>, source: UpgradeSource) => void;
  /** Left out for a Pokémon outside the team. */
  onReplace?: () => void;
  onFormChange: (form: string | undefined) => void;
  onSetChange: (index: number) => void;
  level: number;
  trainer?: TrainerEntry;
  foes?: Foe[];
  onFoeForms: (forms: BuildsSelection['foeForms']) => void;
  spawns: SpawnEntry[];
  battle: BattleData;
  builds: BuildsData;
  lang: Language;
  t: Translations;
}

const BuildResult: React.FC<BuildResultProps> = ({
  evaluated,
  onOpenBreeding,
  onOpenTraining,
  onOpenUpgrade,
  onReplace,
  onFormChange,
  onSetChange,
  level,
  trainer,
  foes,
  onFoeForms,
  spawns,
  battle,
  builds,
  lang,
  t,
}) => {
  const { pokemon, details, variant, transform, form, options, chosen: current } = evaluated;
  const self = useMemo(
    () => (trainer && current && getBattleSize(trainer) === 1 ? [{ name: pokemon.name, matchups: current.matchups, build: current.build, input: evaluated.input }] : undefined),
    [trainer, current, pokemon.name, evaluated.input],
  );
  const special = getSpecialForms(pokemon.dexId);
  const transformFrom = transform?.base?.baseStats ?? variant.baseStats;
  const look = TYPE_LOOKS[form.types[0] ?? 'normal'];
  const Mark = look.icon;
  const finalName = (id: string) => getFinalName(spawns, id);

  const breed = (build: Build) => {
    const goals = getSetGoals(build, battle);
    onOpenBreeding({ dexId: pokemon.dexId!, form: variant.label, ...goals, hidden: transform ? undefined : goals.hidden });
  };

  let tailoredNote: string | null = null;
  if (current && current.build !== current.base) {
    const before = current.base.moves.map((m) => m.id);
    const after = current.build.moves.map((m) => m.id);
    const names = (ids: string[]) => ids.map((id) => battle.moves[id].name).join(', ');
    const added = after.filter((id) => !before.includes(id));
    const removed = before.filter((id) => !after.includes(id));
    if (added.length && removed.length) tailoredNote = t.builds.tailored(names(added), names(removed));
  }

  return (
    <div className="flex flex-col gap-4">
      <Panel as="article" raised border={`border-2 ${look.frame}`} className="overflow-hidden sm:p-5">
        <div className={`relative -mx-4 -mt-4 mb-4 flex flex-wrap items-center gap-4 overflow-hidden bg-gradient-to-r p-3 sm:-mx-5 sm:-mt-5 sm:p-4 ${look.band}`}>
          <Mark aria-hidden className={`pointer-events-none absolute -bottom-8 -right-6 h-36 w-36 opacity-15 ${look.mark}`} />
          <div className="relative shrink-0 rounded-xl bg-slate-950/50 p-1.5">
            <BigSprite src={form.sprite ?? pokemon.sprite} className="h-24 w-24 sm:h-28 sm:w-28" />
          </div>
          <div className="relative min-w-0 flex-1 basis-36">
            <h2 className="text-xl font-extrabold text-white sm:text-2xl">
              {pokemon.name} <span className="text-sm font-semibold text-slate-100">Lv. {level}</span>
            </h2>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {form.types.map((type) => (
                <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                  <TypeBadge type={type} label={t.typeNames[type]} />
                </span>
              ))}
            </div>
          </div>
          {onReplace && (
            <button
              type="button"
              onClick={onReplace}
              className="relative inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-teal-300 px-3 text-sm font-bold text-slate-950 hover:bg-teal-200 cursor-pointer"
            >
              <ArrowLeftRight aria-hidden className="h-4 w-4 shrink-0" />
              {t.builds.replace}
            </button>
          )}
          {current && !hasLegendaryGuide(pokemon) && (
            <button
              type="button"
              onClick={() => breed(current.build)}
              className="relative inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-orange-300/60 bg-slate-950/70 px-3 text-xs font-semibold text-orange-100 hover:bg-slate-950 cursor-pointer"
            >
              <Egg className="h-3.5 w-3.5" />
              {t.breeding.openSet}
            </button>
          )}
        </div>

        <FormChoices evaluated={evaluated} onChange={onFormChange} t={t} />
        <FusionNote evaluated={evaluated} t={t} />
        {transform?.baseStats && transformFrom && (
          <div className="mb-4 flex flex-col gap-2.5 rounded-2xl border-2 border-violet-400/50 bg-violet-500/15 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4">
            <p className="text-sm leading-relaxed text-violet-50">
              {t.builds.transformNote(
                transform.label,
                transform.item ?? t.requiresMove(transform.move ?? ''),
                formatDelta(getBaseStatTotal(transform.baseStats) - getBaseStatTotal(transformFrom)),
              )}
            </p>
            <HowToButton power={getFormPower(transform)} strong className="shrink-0" t={t} />
          </div>
        )}

        {!current ? (
          <EmptyBox title={t.builds.none} hint={t.builds.noneHint} />
        ) : (
          <>
            <SetButtons options={options} current={current} onChange={(o) => onSetChange(o.index)} spawns={spawns} wins={Boolean(trainer)} t={t} />
            {[
              current.build.borrowedFrom && t.builds.borrowed(finalName(current.build.borrowedFrom)),
              !current.build.borrowedFrom && current.build.adapted && t.builds.adapted,
              tailoredNote,
            ].map(
              (note) =>
                note && (
                  <p key={note} className="mb-2 text-xs leading-relaxed text-amber-200">
                    {note}
                  </p>
                ),
            )}
            <div className="mt-4">
              <BuildCard build={current.build} level={level} battle={battle} data={builds} explained={transform ? getFormPower(transform) : undefined} lang={lang} t={t}>
                <MatchSet
                  build={current.build}
                  dexId={pokemon.dexId!}
                  form={transform ? null : variant}
                  battle={battle}
                  onUpgrade={(choice) => onOpenUpgrade(choice, { dexId: pokemon.dexId!, form: evaluated.member.form, set: current.index, build: current.build })}
                  onTrain={() => onOpenTraining(current.build.evs, pokemon.dexId!)}
                  t={t}
                />
              </BuildCard>
            </div>
            {special && !transform && (
              <SignaturePowers
                special={special}
                form={variant}
                forms={details.forms}
                learnset={details.learnsets[variant.learnset]}
                build={current.build}
                moveNames={battle.moves}
                t={t}
              />
            )}
          </>
        )}
      </Panel>

      {trainer && foes && current && (
        <MatchupList
          key={trainer.id}
          matchups={current.matchups}
          team={self}
          trainerId={trainer.id}
          trainerName={trainer.name}
          size={getBattleSize(trainer)}
          foes={foes}
          onFoeForms={onFoeForms}
          battle={battle}
          t={t}
        />
      )}
      <p className="text-xs leading-relaxed text-slate-500">{t.builds.limits}</p>
    </div>
  );
};
