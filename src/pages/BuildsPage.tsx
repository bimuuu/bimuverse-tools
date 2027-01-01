import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Egg, ShieldCheck } from 'lucide-react';
import type { BaseStats, BattleData, BreedingSelection, BuildsData, Language, SpawnEntry, TrainerEntry } from '../types';
import { BigSprite } from '../components/BigSprite';
import { ExampleCards } from '../components/pokemon/ExampleCards';
import type { Translations } from '../i18n/translations';
import { BuildCard } from '../components/builds/BuildCard';
import { OpponentPicker } from '../components/builds/OpponentPicker';
import { MatchSet } from '../components/builds/MatchSet';
import { FormChoices, getFinalName, SetButtons } from '../components/builds/SetChoices';
import { MatchupList } from '../components/builds/MatchupList';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { SignaturePowers } from '../components/builds/SignaturePowers';
import { Suggestions } from '../components/builds/Suggestions';
import { SwapWindow } from '../components/builds/SwapWindow';
import { StepNumber, TeamBar } from '../components/builds/TeamBar';
import { TeamTypesCard } from '../components/builds/TeamTypesCard';
import { PlanBar } from '../components/plans/PlanBar';
import { TYPE_LOOKS } from '../components/cardLooks';
import { TypeBadge } from '../components/TypeBadge';
import type { Build, Matchup } from '../utils/buildAdvisor';
import { useBattleData, useBuilds, useTeamDetails } from '../utils/pokemonDetails';
import { DEFAULT_LEVEL, evaluateMember, type Evaluated } from '../utils/evaluateMember';
import { formatDelta, getFoes, type Foe } from '../utils/battleForms';
import { getSpecialForms, getTransforms } from '../utils/specialForms';
import { hasLegendaryGuide } from '../utils/legendary';
import type { UpgradeChoice, UpgradeSource } from '../utils/upgrade';
import { getSetGoals } from '../utils/breeding';
import { getBaseStatTotal } from '../utils/statSummary';
import type { HuntWish } from '../utils/hunt';
import { OpenCountersContext } from '../utils/openItem';
import { loadTeam, placeMember, readPlanLink, TEAM_SIZE, type BuildsSelection, type TeamMember } from '../utils/team';
import { getPlanName } from '../utils/plans';
import { assignFoes, getSwaps, getTeamTypes, type RarityLimit } from '../utils/teamAdvisor';
import { LoadError } from '../components/LoadError';
import { getFormPower } from '../utils/powers';
import { HowToButton } from '../components/powers/HowToButton';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { getTeamLink } from '../utils/shareLink';
import { findTrainer, readTrainerId, useTrainers } from '../utils/trainerTeams';
import { useByDex } from '../utils/byDex';
import { EmptyBox } from '../components/EmptyBox';

interface BuildsPageProps {
  spawns: SpawnEntry[];
  selection: BuildsSelection;
  onChange: (selection: BuildsSelection) => void;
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

export const BuildsPage: React.FC<BuildsPageProps> = ({ spawns, selection, onChange, onOpenBreeding, onOpenTraining, onOpenUpgrade, onOpenHunt, onOpenPlans, lang, t }) => {
  const openCounters = useContext(OpenCountersContext);
  const { data: trainersData, waiting, failed: noTrainer } = useTrainers([readTrainerId(selection.trainerId)?.mode]);
  const trainer = findTrainer(trainersData, selection.trainerId);
  const foes = useMemo(() => trainer && getFoes(trainer.team, selection.foeForms), [trainer, selection.foeForms]);
  const [levelMovesOnly, setLevelMovesOnly] = useState(false);
  const { team, guest } = selection;

  const autoLevel = trainer?.team.length ? Math.max(...trainer.team.map((m) => m.level)) : DEFAULT_LEVEL;
  const level = selection.level ?? Math.min(100, autoLevel);
  // Text while typing, so the box can be emptied.
  const [levelText, setLevelText] = useState<string | null>(null);

  // Which set is best depends on the opponent, its forms and the level, so picked sets are dropped when those change.
  const withBestSets = team.map(({ dexId, form }) => ({ dexId, form }));
  const changeFoeForms = (foeForms: BuildsSelection['foeForms']) => onChange({ ...selection, team: withBestSets, foeForms });

  const byDex = useByDex(spawns);
  const [suggesting, setSuggesting] = useState(false);
  const [rarityLimit, setRarityLimit] = useState<RarityLimit>('Ultra-Rare');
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
        if (waiting || !data || !pokemon || !battle.data || !builds.data) return null;
        return evaluateMember(member, pokemon, data, { level, levelMovesOnly, foes, battle: battle.data, builds: builds.data });
      }),
    [members, details.found, battle.data, builds.data, byDex, level, levelMovesOnly, foes, waiting],
  );
  /** Members that have a set, once all are loaded. */
  const fielded = useMemo(() => {
    const own = evaluated.slice(0, team.length);
    if (own.some((e) => !e)) return null;
    return own.flatMap((e) =>
      e?.chosen ? [{ ...e, dexId: e.member.dexId, types: e.form.types, build: e.chosen.build, matchups: e.chosen.matchups }] : [],
    );
  }, [evaluated, team.length]);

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

  const slotOf = (m: TeamMember) => ({ name: nameOf(m), sprite: spriteOf(m), type: byDex.get(m.dexId)?.types[0] });
  const dropNewcomer = () => {
    setPending(null);
    if (guest) onChange({ ...selection, slot: null, guest: undefined });
  };

  const replaceAt = (index: number, member: TeamMember) =>
    onChange({ ...selection, team: team.map((m, i) => (i === index ? member : m)), slot: index, guest: undefined });
  /** Changes the open slot's Pokémon, or adds one when none is open. */
  const pick = (dexId: number) => {
    setLooking(false);
    if (shown && !guest && memberIndex !== null) replaceAt(memberIndex, { dexId });
    else onChange(placeMember(selection, { dexId }));
  };
  const updateShown = (change: Partial<TeamMember>) => {
    if (!shown || memberIndex === null) return;
    const next = { ...shown, ...change };
    onChange(guest ? { ...selection, guest: next } : { ...selection, team: team.map((m, i) => (i === memberIndex ? next : m)) });
  };
  const resultRef = useRef<HTMLDivElement>(null);
  /** Goes down to the overview once it is drawn, also when it was open already. */
  const [overviewAsked, setOverviewAsked] = useState(0);
  useEffect(() => {
    if (overviewAsked) resultRef.current?.scrollIntoView();
  }, [overviewAsked]);
  const openSlot = (next: number | null) => {
    onChange({ ...selection, slot: next, guest: undefined });
    if (next === team.length) document.getElementById(PICKER_ID)?.focus();
  };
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

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={t.builds.title} subtitle={t.builds.subtitle} />

      <TeamBar
        team={team.map(slotOf)}
        slot={slot}
        onSlot={openSlot}
        onOverview={() => {
          openSlot(null);
          setOverviewAsked((n) => n + 1);
        }}
        onRemove={removeAt}
        link={getTeamLink(selection)}
        onClear={() => {
          setCleared(team);
          setTeam([]);
        }}
        onUndoClear={team.length === 0 && cleared.length > 0 ? () => setTeam(cleared) : undefined}
        shared={Boolean(selection.shared)}
        onBackToMine={() => onChange({ ...selection, team: loadTeam(), slot: null, guest: undefined, shared: false })}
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
            if (pending) onChange({ ...selection, team: team.map((m, i) => (i === index ? pending : m)), slot: null, guest: undefined });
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

      <Panel as="section" aria-labelledby="builds-opponent" raised className="mb-4">
        <h2 id="builds-opponent" className="mb-3 flex items-center gap-2.5 text-base font-extrabold text-white">
          <StepNumber n={2} />
          {t.builds.opponent}
        </h2>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <OpponentPicker
            trainer={trainer}
            waiting={waiting}
            onChange={(trainerId) => onChange({ ...selection, team: withBestSets, trainerId, foeForms: undefined, level: undefined })}
            t={t}
          />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <label htmlFor="builds-level" className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              {t.builds.level}
              <input
                id="builds-level"
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                value={levelText ?? level}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  setLevelText(e.target.value);
                  const value = Math.round(Number(e.target.value));
                  if (e.target.value && value >= 1 && value <= 100) onChange({ ...selection, team: withBestSets, level: value });
                }}
                onBlur={() => setLevelText(null)}
                className="min-h-11 w-20 rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 text-center text-base font-extrabold text-white outline-none focus:border-teal-500"
              />
            </label>
            <label className="inline-flex min-h-11 max-w-64 cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input type="checkbox" checked={levelMovesOnly} onChange={(e) => setLevelMovesOnly(e.target.checked)} className="h-5 w-5 shrink-0 accent-teal-500" />
              {t.builds.levelMovesOnly}
            </label>
          </div>
        </div>
        {trainer && trainer.team.length > 0 && (
          <button
            type="button"
            onClick={() => openCounters({ trainerId: trainer.id })}
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-pink-300/70 bg-pink-300/10 px-4 text-sm font-bold text-pink-100 hover:bg-pink-300/25 cursor-pointer sm:w-auto"
          >
            <ShieldCheck aria-hidden className="h-4.5 w-4.5 shrink-0" />
            {t.counters.openTeam}
          </button>
        )}
      </Panel>

      {team.length > 0 && !waiting && (
        <PlanBar
          selection={selection}
          onKept={(planId) => onChange({ ...selection, planId })}
          onOpenPlans={onOpenPlans}
          nameOf={(plan) => getPlanName(plan, findTrainer(trainersData, readPlanLink(plan.link).trainerId), t)}
          t={t}
        />
      )}

      <div ref={resultRef} className="scroll-mt-36 lg:scroll-mt-24">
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
            onFormChange={(form) => updateShown({ form, set: undefined })}
            onSetChange={(set) => updateShown({ set })}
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
          {slot === null && team.length > 0 && (
            fielded && battle.data && builds.data ? (
              fielded.length > 0 && (
                trainer ? (
                  <MatchupList
                    key={trainer.id}
                    {...sendList(fielded.map((f) => ({ name: nameOf(f.member), sprite: spriteOf(f.member), matchups: f.matchups })))}
                    trainerId={trainer.id}
                    trainerName={trainer.name}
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
          {slot === null && (team.length > 0 || trainer) && (
            <Suggestions
              team={fielded ?? []}
              trainer={trainer}
              foes={foes}
              level={level}
              levelMovesOnly={levelMovesOnly}
              spawns={spawns}
              battle={fielded ? battle.data : null}
              builds={fielded ? builds.data : null}
              wanted={suggesting}
              onWanted={() => setSuggesting(true)}
              limit={rarityLimit}
              onLimit={setRarityLimit}
              onAdd={(dexId, form) => {
                const next = placeMember(selection, { dexId, form });
                if (next.guest) setPending(next.guest);
                else onChange({ ...next, slot: null });
              }}
              t={t}
            />
          )}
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
          trainerId={trainer.id}
          trainerName={trainer.name}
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
