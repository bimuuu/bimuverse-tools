import React, { useMemo, useState, useEffect } from "react";
import { ExternalLink, Wand2, Trophy, Shield, Star } from "lucide-react";
import type {
  EvolutionDataset,
  Language,
  PokemonType,
  Region,
  TrainerEntry,
  TrainerMode,
  TrainerRole,
  TrainersDataset,
} from "../types";
import type { Translations } from "../i18n/translations";
import { getTeamWeaknessSummary } from "../utils/typeEffectiveness";
import { getEvolutionChain } from "../utils/evolution";
import { applyForm } from "../utils/battleForms";
import { TeamWeaknessSummary } from "../components/trainer/TeamWeaknessSummary";
import { TrainerPokemonCard } from "../components/trainer/TrainerPokemonCard";

interface TrainerScoutingPageProps {
  trainersData: TrainersDataset;
  evolutionData: EvolutionDataset;
  selectedTrainerId: string;
  onSelectTrainer: (id: string) => void;
  onJumpToSpawnType: (type: PokemonType) => void;
  onJumpToPokemon: (name: string) => void;
  onOpenBuilds: (trainerId: string) => void;
  onOpenEvolution: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const REGIONS: { id: Region; label: string }[] = [
  { id: "kanto", label: "Kanto" },
  { id: "johto", label: "Johto" },
  { id: "hoenn", label: "Hoenn" },
  { id: "sinnoh", label: "Sinnoh" },
];

/** The trainer at `order` in a mode and region, or the first one there. */
function findTrainer(
  data: TrainersDataset,
  mode: TrainerMode,
  region: Region,
  order?: number,
): TrainerEntry | undefined {
  const list = (data[mode] || [])
    .filter((tr) => tr.region === region)
    .sort((a, b) => a.order - b.order);
  return list.find((tr) => tr.order === order) ?? list[0];
}

export const TrainerScoutingPage: React.FC<TrainerScoutingPageProps> = ({
  trainersData,
  evolutionData,
  selectedTrainerId,
  onSelectTrainer,
  onJumpToSpawnType,
  onJumpToPokemon,
  onOpenBuilds,
  onOpenEvolution,
  lang,
  t,
}) => {
  // Mode and region follow from the selected trainer, so one id describes the whole view.
  const activeTrainer: TrainerEntry | undefined = useMemo(
    () =>
      Object.values(trainersData)
        .flat()
        .find((tr) => tr.id === selectedTrainerId) ??
      findTrainer(trainersData, "default", "kanto"),
    [trainersData, selectedTrainerId],
  );
  const mode: TrainerMode = activeTrainer?.mode ?? "default";
  const region: Region = activeTrainer?.region ?? "kanto";

  const selectTrainer = (trainer: TrainerEntry | undefined) => {
    if (trainer) onSelectTrainer(trainer.id);
  };

  const modes: { id: TrainerMode; label: string }[] = [
    { id: "default", label: t.modeDefault },
    { id: "tough-gyms", label: t.modeToughGyms },
    { id: "hell-mode", label: t.modeHellMode },
    { id: "tough-triples", label: t.modeToughTriples },
    { id: "hell-mode-triples", label: t.modeHellModeTriples },
  ];

  const regionalTrainers = useMemo(() => {
    const list = trainersData[mode] || [];
    return list
      .filter((tr) => tr.region === region)
      .sort((a, b) => a.order - b.order);
  }, [trainersData, mode, region]);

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

  const roleLabel = (role: TrainerRole) => {
    if (role === "gym") return t.roleGym;
    if (role === "elite-four") return t.roleEliteFour;
    return t.roleChampion;
  };

  const roleBadgeIcon = (role: TrainerRole) => {
    if (role === "champion")
      return <Trophy className="h-3.5 w-3.5 text-amber-400" />;
    if (role === "elite-four")
      return <Star className="h-3.5 w-3.5 text-violet-400" />;
    return <Shield className="h-3.5 w-3.5 text-sky-400" />;
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Page Title */}
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {t.trainerTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-400">{t.trainerSubtitle}</p>
      </div>

      {/* Mode Switcher */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 mr-1">
          {t.modeLabel}:
        </span>
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={mode === m.id}
            onClick={() =>
              // Same trainer in the other mode, to compare teams quickly.
              selectTrainer(
                findTrainer(trainersData, m.id, region, activeTrainer?.order),
              )
            }
            className={`min-h-10 sm:min-h-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              mode === m.id
                ? "border-amber-500/70 bg-amber-500/20 text-amber-200 shadow-sm"
                : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Region Tabs */}
      <div className="mb-6 flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto">
        {REGIONS.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={region === r.id}
            onClick={() => selectTrainer(findTrainer(trainersData, mode, r.id))}
            className={`shrink-0 rounded-xl px-4 py-2 text-sm font-bold transition-all cursor-pointer ${
              region === r.id
                ? "bg-slate-100 text-slate-950 shadow"
                : "bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Master-Detail Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Master: Trainer List (Desktop) / Dropdown Selector (Mobile) */}
        <aside className="lg:col-span-3">
          {/* Mobile Selector */}
          <div className="lg:hidden">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              {t.selectTrainer}
            </label>
            <select
              value={activeTrainer?.id || ""}
              onChange={(e) => onSelectTrainer(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white outline-none focus:border-amber-500"
            >
              {regionalTrainers.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.order}. {tr.name} — {roleLabel(tr.role)}
                </option>
              ))}
            </select>
          </div>

          {/* Desktop Vertical List */}
          <div className="hidden lg:block rounded-2xl border border-slate-800 bg-slate-900/70 p-2">
            <div className="px-2.5 py-2 text-[12px] font-bold uppercase tracking-wider text-slate-400">
              {t.trainerListTitle}
            </div>
            <ul className="flex flex-col gap-1">
              {regionalTrainers.map((tr) => {
                const isActive = activeTrainer?.id === tr.id;
                return (
                  <li key={tr.id}>
                    <button
                      type="button"
                      onClick={() => onSelectTrainer(tr.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-all cursor-pointer ${
                        isActive
                          ? "bg-amber-500/20 text-amber-100 ring-1 ring-amber-500/50"
                          : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 text-center text-xs font-mono font-bold text-slate-500">
                          {tr.order}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">
                            {tr.name}
                          </div>
                          <div className="text-[12px] text-slate-400">
                            {roleLabel(tr.role)}
                          </div>
                        </div>
                      </div>
                      {roleBadgeIcon(tr.role)}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Right Detail: Team Header + Weakness Summary + 2x3 Grid */}
        <div className="lg:col-span-9 flex flex-col gap-4">
          {activeTrainer ? (
            <>
              {/* Trainer Header Card */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-950">
                    {roleBadgeIcon(activeTrainer.role)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-extrabold text-white">
                        {activeTrainer.name}
                      </h2>
                      <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-[12px] font-semibold text-slate-300">
                        {roleLabel(activeTrainer.role)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      {activeTrainer.region.toUpperCase()} ·{" "}
                      {t.teamMembers(activeTrainer.team.length)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeTrainer.team.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onOpenBuilds(activeTrainer.id)}
                      className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-xl border border-teal-500/50 bg-teal-500/15 px-3 py-1.5 text-xs font-semibold text-teal-100 transition-colors hover:bg-teal-500/25 cursor-pointer"
                    >
                      <Wand2 className="h-3.5 w-3.5" />
                      <span>{t.builds.openForTrainer}</span>
                    </button>
                  )}
                  {activeTrainer.pasteUrl && (
                    <a
                      href={activeTrainer.pasteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-amber-500/50 hover:text-amber-200"
                    >
                      <span>{t.viewPaste}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Team Weakness Summary */}
              <TeamWeaknessSummary
                summary={weaknessSummary}
                onTypeClick={onJumpToSpawnType}
                t={t}
              />

              {/* 2x3 Pokemon Cards Grid */}
              {activeTrainer.team.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {activeTrainer.team.map((mon, idx) => (
                    <TrainerPokemonCard
                      key={`${activeTrainer.id}-${mon.species}-${idx}`}
                      mon={mon}
                      selectedForm={selectedForms[idx] ?? -1}
                      showFormRow={activeTrainer.team.some(
                        (m) => m.forms?.length,
                      )}
                      onSelectForm={(formIndex) => selectForm(idx, formIndex)}
                      evolutionChain={getEvolutionChain(
                        evolutionData,
                        mon.species,
                      )}
                      onJumpToPokemon={onJumpToPokemon}
                      onOpenEvolution={onOpenEvolution}
                      onWeaknessTypeClick={onJumpToSpawnType}
                      lang={lang}
                      t={t}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-12 text-center text-sm text-slate-400">
                  {t.noTeamData}
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-12 text-center text-sm text-slate-400">
              {t.noTeamData}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
