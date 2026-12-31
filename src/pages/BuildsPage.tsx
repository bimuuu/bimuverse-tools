import React, { useMemo, useState } from 'react';
import { Egg } from 'lucide-react';
import type { BaseStats, BattleData, BreedingSelection, BuildsData, Language, PokemonDetailForm, PokemonDetails, SpawnEntry, SpecialForm, TrainerEntry, TrainerMode, TrainersDataset } from '../types';
import type { Translations } from '../i18n/translations';
import { BuildCard } from '../components/builds/BuildCard';
import { MatchupList } from '../components/builds/MatchupList';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { SignaturePowers } from '../components/builds/SignaturePowers';
import { Suggestions } from '../components/builds/Suggestions';
import { TeamBar } from '../components/builds/TeamBar';
import { TeamTypesCard } from '../components/builds/TeamTypesCard';
import { FilterSelect } from '../components/FilterSelect';
import { PokemonSprite, TypeBadge } from '../components/TypeBadge';
import { toSetId, type Build, type Matchup } from '../utils/buildAdvisor';
import { useBattleData, useBuilds, useTeamDetails } from '../utils/pokemonDetails';
import { formatDelta, getFoes, type Foe } from '../utils/battleForms';
import { getSpecialForms, getTransforms } from '../utils/specialForms';
import { hasLegendaryGuide } from '../utils/legendary';
import { NATURES } from '../utils/damage';
import { STATS } from '../utils/breeding';
import { getBaseStatTotal } from '../utils/statSummary';
import { loadTeam, placeMember, TEAM_SIZE, type BuildsSelection, type TeamMember } from '../utils/team';
import { assignFoes, getOptions, getTeamTypes, type BuildOption, type RarityLimit } from '../utils/teamAdvisor';

interface BuildsPageProps {
  spawns: SpawnEntry[];
  trainersData: TrainersDataset;
  selection: BuildsSelection;
  onChange: (selection: BuildsSelection) => void;
  onOpenBreeding: (selection: BreedingSelection) => void;
  onOpenTraining: (evs: Partial<BaseStats>, dexId: number) => void;
  lang: Language;
  t: Translations;
}

const DEFAULT_LEVEL = 50;
const EXAMPLES = [445, 448, 94, 6, 658, 149];
const REGIONS = ['kanto', 'johto', 'hoenn', 'sinnoh'];
const PICKER_ID = 'builds-pokemon';
/** More forms than this (Arceus, Silvally) go in a dropdown instead of buttons. */
const MAX_FORM_BUTTONS = 8;

/** A member with everything worked out for the current level and opponent. */
interface Evaluated {
  member: TeamMember;
  pokemon: SpawnEntry;
  details: PokemonDetails;
  /** The form outside battle. */
  variant: PokemonDetailForm;
  /** Mega or Primal form it fights in, if chosen. */
  transform?: SpecialForm;
  /** What it fights as: the variant, or the variant with the transformation applied. */
  form: PokemonDetailForm;
  options: BuildOption[];
  /** The set the user picked, or the best one. */
  chosen: BuildOption | undefined;
}

export const BuildsPage: React.FC<BuildsPageProps> = ({ spawns, trainersData, selection, onChange, onOpenBreeding, onOpenTraining, lang, t }) => {
  const trainer: TrainerEntry | undefined = useMemo(
    () => Object.values(trainersData).flat().find((tr) => tr.id === selection.trainerId),
    [trainersData, selection.trainerId],
  );
  const foes = useMemo(() => trainer && getFoes(trainer.team, selection.foeForms), [trainer, selection.foeForms]);
  const [chosenMode, setMode] = useState<TrainerMode>('default');
  const mode = trainer?.mode ?? chosenMode;
  const [levelMovesOnly, setLevelMovesOnly] = useState(false);
  const { team, guest } = selection;

  const autoLevel = trainer?.team.length ? Math.max(...trainer.team.map((m) => m.level)) : DEFAULT_LEVEL;
  const level = selection.level ?? Math.min(100, autoLevel);
  // Text while typing, so the box can be emptied.
  const [levelText, setLevelText] = useState<string | null>(null);

  const modes: { value: TrainerMode; label: string }[] = [
    { value: 'default', label: t.modeDefault },
    { value: 'tough-gyms', label: t.modeToughGyms },
    { value: 'hell-mode', label: t.modeHellMode },
    { value: 'tough-triples', label: t.modeToughTriples },
    { value: 'hell-mode-triples', label: t.modeHellModeTriples },
  ];
  const trainerOptions = REGIONS.flatMap((region) =>
    (trainersData[mode] ?? [])
      .filter((tr) => tr.region === region && tr.team.length > 0)
      .sort((a, b) => a.order - b.order)
      .map((tr) => ({
        value: tr.id,
        label: `${tr.name} (Lv.${Math.max(...tr.team.map((m) => m.level))})`,
        group: region[0].toUpperCase() + region.slice(1),
      })),
  );
  // Which set is best depends on the opponent, its forms and the level, so picked sets are dropped when those change.
  const withBestSets = team.map(({ dexId, form }) => ({ dexId, form }));
  const changeMode = (next: TrainerMode) => {
    setMode(next);
    if (!trainer) return;
    // Same trainer in the other mode, if there is one.
    const same = (trainersData[next] ?? []).find((tr) => tr.region === trainer.region && tr.order === trainer.order);
    onChange({ ...selection, team: withBestSets, trainerId: same?.id, foeForms: undefined, level: undefined });
  };
  const changeFoeForms = (foeForms: BuildsSelection['foeForms']) => onChange({ ...selection, team: withBestSets, foeForms });

  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId, s])), [spawns]);
  const [suggesting, setSuggesting] = useState(false);
  const [rarityLimit, setRarityLimit] = useState<RarityLimit>('Ultra-Rare');
  const members = useMemo(() => (guest ? [...team, guest] : team), [team, guest]);
  const needsData = members.length > 0 || suggesting;
  const details = useTeamDetails(members.map((m) => m.dexId));
  const battle = useBattleData(needsData);
  const builds = useBuilds(needsData);

  // Null while a member is still loading.
  const evaluated = useMemo(
    () =>
      members.map((member): Evaluated | null => {
        const data = details.found.get(member.dexId);
        const pokemon = byDex.get(member.dexId);
        if (!data || !pokemon || !battle.data || !builds.data) return null;
        const special = getSpecialForms(member.dexId);
        const transform = getTransforms(special).find((f) => f.label === member.form);
        const variant = data.forms.find((f) => f.label === (transform ? transform.base?.label : member.form)) ?? data.forms[0];
        const form: PokemonDetailForm = transform
          ? {
              ...variant,
              types: transform.types ?? variant.types,
              baseStats: transform.baseStats ?? variant.baseStats,
              abilities: transform.ability ? [transform.ability] : variant.abilities,
              hidden: transform.ability ? [] : variant.hidden,
              sprite: transform.sprite ?? variant.sprite,
            }
          : variant;
        const options = getOptions(
          {
            id: toSetId(pokemon.name, form.label),
            form,
            details: data,
            special,
            transform,
            level,
            levelMovesOnly,
            battle: battle.data,
            builds: builds.data,
          },
          foes,
        );
        const chosen = options.find((o) => o.index === member.set) ?? options[0];
        return { member, pokemon, details: data, variant, transform, form, options, chosen };
      }),
    [members, details.found, battle.data, builds.data, byDex, level, levelMovesOnly, foes],
  );
  /** Members that have a set, once all are loaded. */
  const fielded = useMemo(() => {
    const own = evaluated.slice(0, team.length);
    if (own.some((e) => !e)) return null;
    return own.flatMap((e) =>
      e?.chosen ? [{ ...e, dexId: e.member.dexId, types: e.form.types, build: e.chosen.build, matchups: e.chosen.matchups }] : [],
    );
  }, [evaluated, team.length]);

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

  const replaceAt = (index: number, member: TeamMember) =>
    onChange({ ...selection, team: team.map((m, i) => (i === index ? member : m)), slot: index, guest: undefined });
  /** Changes the open slot's Pokémon, or adds one when none is open. */
  const pick = (dexId: number) => (shown && !guest && memberIndex !== null ? replaceAt(memberIndex, { dexId }) : onChange(placeMember(selection, { dexId })));
  const updateShown = (change: Partial<TeamMember>) => {
    if (!shown || memberIndex === null) return;
    const next = { ...shown, ...change };
    onChange(guest ? { ...selection, guest: next } : { ...selection, team: team.map((m, i) => (i === memberIndex ? next : m)) });
  };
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

  const failed = needsData && (battle.failed || builds.failed || details.failed.size > 0);
  const retry = () => [battle, builds, details].forEach((x) => x.retry());

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{t.builds.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{t.builds.subtitle}</p>
      </div>

      <div className="mb-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-[minmax(0,2fr)_6rem_minmax(0,1.3fr)_minmax(0,2fr)]">
          <PokemonPicker
            spawns={spawns}
            label={shown && !guest ? t.builds.pickForSlot(memberIndex! + 1) : t.builds.pickForTeam}
            selected={shown && !guest ? byDex.get(shown.dexId) : undefined}
            onSelect={pick}
            t={t}
          />
          <div>
            <label htmlFor="builds-level" className="mb-1 block text-[12px] font-medium text-slate-400">
              {t.builds.level}
            </label>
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
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 py-2 text-sm text-white outline-none focus:border-teal-500"
            />
          </div>
          <FilterSelect
            id="builds-mode"
            label={t.builds.mode}
            value={mode}
            onChange={(v) => changeMode(v as TrainerMode)}
            options={modes}
            accent="teal"
          />
          <FilterSelect
            id="builds-trainer"
            label={t.builds.opponent}
            value={trainer?.id ?? ''}
            onChange={(id) => {
              setMode(mode);
              onChange({ ...selection, team: withBestSets, trainerId: id || undefined, foeForms: undefined, level: undefined });
            }}
            options={trainerOptions}
            allLabel={t.builds.noOpponent}
            accent="teal"
          />
        </div>
        <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={levelMovesOnly}
            onChange={(e) => setLevelMovesOnly(e.target.checked)}
            className="h-4 w-4 accent-teal-500"
          />
          {t.builds.levelMovesOnly}
        </label>
      </div>

      <TeamBar
        team={team.map((m) => ({ name: nameOf(m), sprite: spriteOf(m) }))}
        slot={slot}
        onSlot={openSlot}
        onRemove={removeAt}
        onClear={() => {
          setCleared(team);
          setTeam([]);
        }}
        onUndoClear={team.length === 0 && cleared.length > 0 ? () => setTeam(cleared) : undefined}
        shared={Boolean(selection.shared)}
        onBackToMine={() => onChange({ ...selection, team: loadTeam(), slot: null, guest: undefined, shared: false })}
        onKeepShared={() => onChange({ ...selection, shared: false })}
        t={t}
      />

      {guest && (
        <div className="mb-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
          <p className="mb-2 text-sm font-semibold text-amber-100">{t.builds.teamFull(nameOf(guest))}</p>
          <div className="flex flex-wrap gap-2">
            {team.map((m, i) => (
              <button
                key={i}
                type="button"
                onClick={() => replaceAt(i, guest)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 py-0.5 pl-1 pr-3 text-xs font-semibold text-slate-200 hover:border-teal-500/60 cursor-pointer"
              >
                <PokemonSprite key={spriteOf(m)} src={spriteOf(m)} alt="" className="h-8 w-8" />
                {nameOf(m)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onChange({ ...selection, slot: null, guest: undefined })}
              className="min-h-9 rounded-lg px-3 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
            >
              {t.builds.cancel}
            </button>
          </div>
        </div>
      )}

      {failed ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button
            type="button"
            onClick={retry}
            className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer"
          >
            {t.retry}
          </button>
        </div>
      ) : shown && memberIndex !== null ? (
        evaluated[memberIndex] && battle.data && builds.data ? (
          <BuildResult
            key={`${memberIndex}-${shown.dexId}`}
            evaluated={evaluated[memberIndex]!}
            onOpenBreeding={onOpenBreeding}
            onOpenTraining={onOpenTraining}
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
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-8 text-center">
              <p className="text-base font-bold text-slate-200">
                {team.length ? t.builds.pickForSlot(team.length + 1) : t.builds.pickHint}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {EXAMPLES.filter((id) => !team.some((m) => m.dexId === id)).map((id) => byDex.get(id)).map(
                  (s) =>
                    s && (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => pick(s.dexId!)}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 py-1 pl-1.5 pr-3 text-sm font-semibold text-slate-200 hover:border-teal-500/60 hover:bg-slate-800 cursor-pointer"
                      >
                        <PokemonSprite src={s.sprite} alt="" className="h-9 w-9" />
                        {s.name}
                      </button>
                    ),
                )}
              </div>
            </div>
          )}
          {slot === null && team.length > 0 && (
            fielded && battle.data && builds.data ? (
              fielded.length > 0 && (
                trainer ? (
                  <MatchupList
                    key={trainer.id}
                    {...sendList(fielded.map((f) => ({ name: nameOf(f.member), sprite: spriteOf(f.member), matchups: f.matchups })))}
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
                onChange({ ...next, slot: null });
                if (next.guest) window.scrollTo({ top: 0 }); // the "who to replace" question is up there
              }}
              t={t}
            />
          )}
          {slot === null && team.length > 0 && <p className="text-xs leading-relaxed text-slate-500">{t.builds.limits}</p>}
        </div>
      )}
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
  evaluated: { pokemon, details, variant, transform, form, options, chosen: current },
  onOpenBreeding,
  onOpenTraining,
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
  const special = getSpecialForms(pokemon.dexId);
  const choices = [
    ...details.forms.map((f) => ({
      label: f.label,
      text: f.label ? f.label.replace(/-/g, ' ') : t.normalForm,
      sprite: f.sprite,
      selected: !transform && f === variant,
      needs: undefined as string | undefined,
    })),
    ...getTransforms(special).map((f) => ({
      label: f.label as string | undefined,
      text: f.label,
      sprite: f.sprite,
      selected: f === transform,
      needs: f.item ?? (f.move && t.requiresMove(f.move)),
    })),
  ];
  const transformFrom = transform?.base?.baseStats ?? variant.baseStats;
  const roleName = (role: string | null) => (role ? t.builds.roles[role] ?? role : t.builds.customRole);
  // Eevee can become several Pokémon, so its buttons name the evolution too.
  const finalName = (id: string) =>
    spawns
      .filter((s) => id.startsWith(toSetId(s.name))) // ids of regional forms end with the region
      .sort((x, y) => y.name.length - x.name.length)[0]?.name ?? id;
  const severalFinals = new Set(options.map((o) => o.build.borrowedFrom)).size > 1;

  /** The set as goals: every IV but that of an attack no move uses. */
  const breed = ({ nature, ability, moves }: Build) => {
    const used = new Set(moves.map((m) => battle.moves[m.id].category));
    const eggMoves = moves.filter((m) => m.origin.source === 'egg').map((m) => m.id);
    onOpenBreeding({
      dexId: pokemon.dexId!,
      form: variant.label,
      ivs: STATS.filter((k) => !(k === 'atk' && !used.has('physical')) && !(k === 'spa' && !used.has('special'))),
      nature: NATURES[nature.toLowerCase()]?.up && nature.toLowerCase(),
      hidden: (!transform && ability?.hidden) || undefined,
      moves: eggMoves.length ? eggMoves : undefined,
    });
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
      <article className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg sm:p-5">
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <div className="shrink-0 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
            <PokemonSprite key={form.sprite ?? pokemon.sprite} src={form.sprite ?? pokemon.sprite} alt={pokemon.name} className="h-20 w-20" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-extrabold text-white">
              {pokemon.name} <span className="text-sm font-semibold text-slate-400">Lv.{level}</span>
            </h2>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {form.types.map((type) => (
                <TypeBadge key={type} type={type} label={t.typeNames[type]} />
              ))}
            </div>
          </div>
          {current && !hasLegendaryGuide(pokemon) && (
            <button
              type="button"
              onClick={() => breed(current.build)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-orange-400/50 bg-orange-400/15 px-3 text-xs font-semibold text-orange-100 hover:bg-orange-400/25 cursor-pointer"
            >
              <Egg className="h-3.5 w-3.5" />
              {t.breeding.openSet}
            </button>
          )}
          {choices.length > MAX_FORM_BUTTONS && (
            <div className="w-full sm:w-52">
              <FilterSelect
                id="builds-form"
                label={t.builds.form}
                value={choices.find((c) => c.selected)?.label ?? ''}
                onChange={(v) => onFormChange(v || undefined)}
                options={choices.filter((c) => c.label).map((c) => ({ value: c.label!, label: c.text }))}
                allLabel={choices.some((c) => !c.label) ? t.normalForm : undefined}
                accent="teal"
              />
            </div>
          )}
        </div>

        {choices.length > 1 && choices.length <= MAX_FORM_BUTTONS && (
          <div className="mb-4">
            <p id="builds-forms-label" className="mb-2 text-sm font-semibold text-slate-200">
              {t.builds.form}
            </p>
            <div role="group" aria-labelledby="builds-forms-label" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              {choices.map((c) => (
                <button
                  key={c.label ?? ''}
                  type="button"
                  aria-pressed={c.selected}
                  onClick={() => onFormChange(c.label)}
                  className={`flex min-h-12 items-center gap-2 rounded-xl border py-1 pl-1.5 pr-2 text-left text-xs font-semibold transition-colors sm:pr-3 sm:text-sm cursor-pointer ${
                    c.selected
                      ? 'border-teal-500/70 bg-teal-500/20 text-teal-100'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  <PokemonSprite src={c.sprite ?? pokemon.sprite} alt="" className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
                  <span className="min-w-0 leading-tight [overflow-wrap:anywhere]">
                    {c.text}
                    {c.needs && <span className="mt-0.5 block text-[12px] font-normal text-violet-200">{c.needs}</span>}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
        {transform?.baseStats && transformFrom && (
          <p className="mb-3 text-xs leading-relaxed text-violet-200">
            {t.builds.transformNote(
              transform.label,
              transform.item ?? t.requiresMove(transform.move ?? ''),
              formatDelta(getBaseStatTotal(transform.baseStats) - getBaseStatTotal(transformFrom)),
            )}
          </p>
        )}

        {!current ? (
          <div className="rounded-xl border border-dashed border-slate-800 px-6 py-10 text-center">
            <p className="font-bold text-slate-200">{t.builds.none}</p>
            <p className="mt-1 text-sm text-slate-400">{t.builds.noneHint}</p>
          </div>
        ) : (
          <>
            <div role="group" aria-label={t.builds.setLabel} className="mb-3 flex flex-wrap gap-2">
              {options.map((o) => (
                <button
                  key={o.index}
                  type="button"
                  aria-pressed={o === current}
                  onClick={() => onSetChange(o.index)}
                  className={`min-h-9 rounded-lg border px-3 py-1 text-left text-sm font-semibold cursor-pointer ${
                    o === current
                      ? 'border-teal-500/70 bg-teal-500/20 text-teal-100'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  {roleName(o.build.role)}
                  {severalFinals && o.build.borrowedFrom && <span className="font-normal"> · {finalName(o.build.borrowedFrom)}</span>}
                  {trainer && (
                    <span className="ml-1.5 text-xs font-normal">({t.builds.winsShort(o.wins, o.matchups.length)})</span>
                  )}
                </button>
              ))}
            </div>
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
              <BuildCard build={current.build} level={level} battle={battle} data={builds} onTrain={() => onOpenTraining(current.build.evs, pokemon.dexId!)} lang={lang} t={t} />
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
      </article>

      {trainer && foes && current && (
        <MatchupList
          key={trainer.id}
          matchups={current.matchups}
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
