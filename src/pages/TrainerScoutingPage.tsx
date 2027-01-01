import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Wand2 } from "lucide-react";
import type {
  EvolutionDataset,
  Language,
  PokemonType,
  Region,
  SpawnEntry,
  TrainerEntry,
  TrainerMode,
  TrainersDataset,
} from "../types";
import type { Translations } from "../i18n/translations";
import { getTeamWeaknessSummary } from "../utils/typeEffectiveness";
import { getEvolutionChain } from "../utils/evolution";
import { applyForm } from "../utils/battleForms";
import { OpenCountersContext } from "../utils/openItem";
import { TeamReady } from "../components/trainer/TeamReady";
import { TeamWeaknessSummary } from "../components/trainer/TeamWeaknessSummary";
import { TrainerPokemonCard } from "../components/trainer/TrainerPokemonCard";
import { TrainerBanner } from "../components/trainer/TrainerBanner";
import { TrainerItems } from "../components/trainer/TrainerItems";
import { TrainerTiles } from "../components/trainer/TrainerTiles";
import { RegionModeBar } from "../components/trainer/RegionModeBar";
import { TrainersLoading } from "../components/trainer/TrainersLoading";
import { useWin, WinButton, WonBar } from "../components/trainer/WinButton";
import { getTrainerLook } from "../components/trainer/trainerLooks";
import { TrainerEmblem } from "../components/trainer/TrainerEmblem";
import type { JourneySelection } from "../utils/journey";
import { getResume } from "../utils/resume";
import { useSteps } from "../utils/start";
import type { TeamMember } from "../utils/team";
import { getTopLevel, getTrainers } from "../utils/trainers";
import { findTrainer, inMode, readTrainerId, useTrainers } from "../utils/trainerTeams";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { EmptyBox } from "../components/EmptyBox";

interface TrainerScoutingPageProps {
  spawns: SpawnEntry[];
  /** The visitor's own team. */
  team: TeamMember[];
  evolutionData: EvolutionDataset;
  /** Empty until one is chosen: the next one of the journey is shown then. */
  selectedTrainerId: string;
  onSelectTrainer: (id: string) => void;
  /** The trainer shown without being chosen, so that the address can name them. */
  onShown: (id: string) => void;
  journey: JourneySelection;
  onJourney: (journey: JourneySelection) => void;
  onJumpToSpawnType: (type: PokemonType) => void;
  onJumpToPokemon: (name: string) => void;
  onOpenBuilds: (trainerId: string) => void;
  onOpenEvolution: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

/** The first trainer in a mode and region. */
function getFirst(
  data: TrainersDataset,
  mode: TrainerMode,
  region: Region,
): TrainerEntry | undefined {
  return getTrainers(data, mode, region)[0];
}

export const TrainerScoutingPage: React.FC<TrainerScoutingPageProps> = ({
  spawns,
  team: ownTeam,
  evolutionData,
  selectedTrainerId,
  onSelectTrainer,
  onShown,
  journey,
  onJourney,
  onJumpToSpawnType,
  onJumpToPokemon,
  onOpenBuilds,
  onOpenEvolution,
  lang,
  t,
}) => {
  const openCounters = useContext(OpenCountersContext);
  // Mode and region follow from the selected trainer, so one id describes the whole view.
  const resume = getResume(journey, useSteps());
  const next = resume?.kind === "trainer" ? resume : null;
  const shownId = selectedTrainerId || `${journey.mode}-${next?.region ?? journey.region}-`;
  const { mode, region } = readTrainerId(shownId) ?? { mode: "default", region: "kanto" };
  const { data: trainersData, waiting, failed } = useTrainers([mode]);
  // Everyone is in every mode, so the teams of the mode on screen are enough to find them.
  const nextTrainer = next ? getTrainers(trainersData, mode, next.region)[next.done] : undefined;
  const nextId = nextTrainer && inMode(nextTrainer.id, mode, journey.mode);
  const activeTrainer = useMemo(
    () => findTrainer(trainersData, shownId) ?? (selectedTrainerId ? undefined : nextTrainer) ?? getFirst(trainersData, mode, region),
    [trainersData, shownId, selectedTrainerId, nextTrainer, mode, region],
  );
  useEffect(() => {
    // The very first trainer is what the bare address shows to anyone without progress.
    const id = activeTrainer?.id ?? "";
    onShown(id === "default-kanto-brock" ? "" : id);
    return () => onShown("");
  }, [activeTrainer?.id, onShown]);

  const regionalTrainers = useMemo(
    () => getTrainers(trainersData, mode, region),
    [trainersData, mode, region],
  );
  const win = useWin(journey, onJourney);
  const articleRef = useRef<HTMLElement>(null);
  /** Stats and evolution lines stay hidden until asked for. */
  const [showDetails, setShowDetails] = useState(false);

  // Selected battle form per team slot (index into mon.forms). Stored with the
  // trainer id so switching trainers always starts from the normal forms.
  const [formSelection, setFormSelection] = useState<{
    trainerId: string;
    slots: Record<number, number>;
  }>({ trainerId: "", slots: {} });
  const activeTrainerId = activeTrainer?.id ?? "";

  const selectedForms = useMemo(
    () =>
      formSelection.trainerId === activeTrainerId ? formSelection.slots : {},
    [formSelection, activeTrainerId],
  );

  // Forget the choice on leaving a trainer, so returning also starts from normal forms.
  useEffect(() => {
    setFormSelection({ trainerId: activeTrainerId, slots: {} });
  }, [activeTrainerId]);

  const selectForm = (slot: number, formIndex: number) =>
    setFormSelection({
      trainerId: activeTrainerId,
      slots: { ...selectedForms, [slot]: formIndex },
    });

  const weaknessSummary = useMemo(
    () =>
      activeTrainer
        ? getTeamWeaknessSummary(
            activeTrainer.team.map((mon, idx) =>
              applyForm(mon, mon.forms?.[selectedForms[idx] ?? -1]),
            ),
          )
        : [],
    [activeTrainer, selectedForms],
  );

  const roles = {
    gym: t.roleGym,
    "elite-four": t.roleEliteFour,
    champion: t.roleChampion,
  };
  const position = regionalTrainers.findIndex((tr) => tr.id === activeTrainerId);
  const team = activeTrainer?.team ?? [];
  const formChosen = team.some((mon, idx) => mon.forms?.[selectedForms[idx] ?? -1]);

  const step = (by: 1 | -1) => {
    const next = regionalTrainers[position + by];
    const Icon = by < 0 ? ChevronLeft : ChevronRight;
    const label = by < 0 ? t.previousTrainer : t.nextTrainer;
    return (
      <button
        type="button"
        disabled={!next}
        onClick={() => onSelectTrainer(next.id)}
        aria-label={next ? `${label}: ${next.name}` : label}
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-white hover:border-amber-400 cursor-pointer disabled:cursor-default disabled:opacity-35 disabled:hover:border-slate-700"
      >
        <Icon className="h-5 w-5" />
      </button>
    );
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={t.trainerTitle} subtitle={t.trainerSubtitle} className="mb-4" />

      <Panel raised className="mb-4">
        <RegionModeBar
          region={region}
          mode={mode}
          // Without a name it stands for the first one, also before the teams are there.
          onRegion={(r) => onSelectTrainer((r === next?.region ? nextTrainer : getFirst(trainersData, mode, r))?.id ?? `${mode}-${r}-`)}
          // Same trainer in the other mode, to compare teams quickly.
          onMode={(m) => onSelectTrainer(inMode(activeTrainer?.id ?? shownId, mode, m))}
          accent="amber"
          t={t}
        />
        {/* Their tile is not in the row below. */}
        {nextTrainer && nextId && (mode !== journey.mode || region !== nextTrainer.region) && (
          <button
            type="button"
            onClick={() => onSelectTrainer(nextId)}
            className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-lime-300/70 bg-lime-300/10 px-4 text-sm font-bold text-lime-100 hover:bg-lime-300/25 cursor-pointer"
          >
            <TrainerEmblem spot={nextTrainer} className="h-6 w-6" />
            {t.builds.goNext(nextTrainer.name)}
            <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
          </button>
        )}
      </Panel>
      <WonBar win={win} next={nextTrainer?.name} t={t} />
      {!waiting && <TrainerTiles trainers={regionalTrainers} selectedId={activeTrainerId} nextId={nextId} onSelect={onSelectTrainer} strip t={t} />}

      {waiting ? (
        <TrainersLoading failed={failed} className="h-screen" t={t} />
      ) : !activeTrainer || team.length === 0 ? (
        <EmptyBox title={t.noTeamData} className="mt-4" />
      ) : (
        <>
          <article ref={articleRef} className={`mt-4 scroll-mt-36 lg:scroll-mt-24 overflow-hidden rounded-2xl border-2 bg-slate-900 shadow-lg ${getTrainerLook(activeTrainer).frame}`}>
            <TrainerBanner
              trainer={activeTrainer}
              facts={`${roles[activeTrainer.role]} · ${t.teamMembers(team.length)} · ${t.upToLevel(getTopLevel(activeTrainer))}`}
              t={t}
            />
            <div className="flex flex-col gap-4 p-3 sm:p-4">
              {activeTrainer.id === nextId && (
                <WinButton
                  name={activeTrainer.name}
                  onClick={() => {
                    // Nobody chosen: the page goes on to whoever is next now. After the last one it stays.
                    onSelectTrainer(win.win(activeTrainer.name) ? "" : activeTrainer.id);
                    articleRef.current?.scrollIntoView();
                  }}
                  t={t}
                />
              )}
              <TrainerItems trainer={activeTrainer} lang={lang} t={t} />
              <TeamWeaknessSummary summary={weaknessSummary} teamSize={team.length} onTypeClick={onJumpToSpawnType} t={t} />
              {ownTeam.length > 0 && <TeamReady trainer={activeTrainer} team={ownTeam} spawns={spawns} t={t} />}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenBuilds(activeTrainer.id)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-300 px-4 text-sm font-extrabold text-slate-950 hover:bg-teal-200 cursor-pointer sm:flex-none"
                >
                  <Wand2 className="h-4 w-4 shrink-0" />
                  {t.builds.openForTrainer}
                </button>
                {activeTrainer.pasteUrl && (
                  <a
                    href={activeTrainer.pasteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 text-sm font-semibold text-slate-200 hover:border-slate-500 hover:text-white"
                  >
                    {t.viewPaste}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <div className="ml-auto flex gap-2">
                  {step(-1)}
                  {step(1)}
                </div>
              </div>
            </div>
          </article>

          <div className="mb-3 mt-6 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-extrabold text-white">{t.teamOf(activeTrainer.name)}</h3>
            <button
              type="button"
              role="switch"
              aria-checked={showDetails}
              onClick={() => setShowDetails(!showDetails)}
              className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-slate-200 hover:text-white cursor-pointer"
            >
              <span className={`flex h-6 w-10 items-center rounded-full p-0.5 transition-colors ${showDetails ? "justify-end bg-amber-400" : "bg-slate-700"}`}>
                <span className="h-5 w-5 rounded-full bg-white" />
              </span>
              {t.showTeamDetails}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {team.map((mon, idx) => (
              <TrainerPokemonCard
                key={`${activeTrainer.id}-${mon.species}-${idx}`}
                mon={mon}
                selectedForm={selectedForms[idx] ?? -1}
                showFormRow={team.some((m) => m.forms?.length)}
                showDetails={showDetails}
                showDetailRow={showDetails || formChosen}
                onSelectForm={(formIndex) => selectForm(idx, formIndex)}
                onOpenCounters={() => openCounters({ trainerId: activeTrainer.id, slot: idx })}
                evolutionChain={getEvolutionChain(evolutionData, mon.species)}
                onJumpToPokemon={onJumpToPokemon}
                onOpenEvolution={onOpenEvolution}
                onWeaknessTypeClick={onJumpToSpawnType}
                lang={lang}
                t={t}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};
