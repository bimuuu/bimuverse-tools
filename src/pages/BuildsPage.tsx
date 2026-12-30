import React, { useEffect, useMemo, useState } from 'react';
import type { Language, SpawnEntry, TrainerEntry, TrainerMode, TrainersDataset } from '../types';
import type { Translations } from '../i18n/translations';
import { BuildCard } from '../components/builds/BuildCard';
import { MatchupList } from '../components/builds/MatchupList';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { FilterSelect } from '../components/FilterSelect';
import { PokemonSprite, TypeBadge } from '../components/TypeBadge';
import { getBuilds, getMatchups, tailorBuild, toSetId, type BuildInput } from '../utils/buildAdvisor';
import { useBattleData, useBuilds, usePokemonDetails } from '../utils/pokemonDetails';
import { getSpecialForms } from '../utils/specialForms';

export interface BuildsSelection {
  dexId: number | null;
  /** Variant label, e.g. "Alola". */
  form?: string;
  /** Left out: the opponent's highest level, or 50. */
  level?: number;
  trainerId?: string;
}

interface BuildsPageProps {
  spawns: SpawnEntry[];
  trainersData: TrainersDataset;
  selection: BuildsSelection;
  onChange: (selection: BuildsSelection) => void;
  lang: Language;
  t: Translations;
}

const DEFAULT_LEVEL = 50;
const EXAMPLES = [445, 448, 94, 6, 658, 149];
const REGIONS = ['kanto', 'johto', 'hoenn', 'sinnoh'];

export const BuildsPage: React.FC<BuildsPageProps> = ({ spawns, trainersData, selection, onChange, lang, t }) => {
  const trainer: TrainerEntry | undefined = useMemo(
    () => Object.values(trainersData).flat().find((tr) => tr.id === selection.trainerId),
    [trainersData, selection.trainerId],
  );
  const [chosenMode, setMode] = useState<TrainerMode>('default');
  const mode = trainer?.mode ?? chosenMode;
  const [levelMovesOnly, setLevelMovesOnly] = useState(false);
  const pokemon = selection.dexId ? spawns.find((s) => s.dexId === selection.dexId) : undefined;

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
  const changeMode = (next: TrainerMode) => {
    setMode(next);
    if (!trainer) return;
    // Same trainer in the other mode, if there is one.
    const same = (trainersData[next] ?? []).find((tr) => tr.region === trainer.region && tr.order === trainer.order);
    onChange({ ...selection, trainerId: same?.id, level: undefined });
  };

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
            selected={pokemon}
            onSelect={(dexId) => onChange({ ...selection, dexId, form: undefined })}
            t={t}
          />
          <div>
            <label htmlFor="builds-level" className="mb-1 block text-[11px] font-medium text-slate-400">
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
                if (e.target.value && value >= 1 && value <= 100) onChange({ ...selection, level: value });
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
              onChange({ ...selection, trainerId: id || undefined, level: undefined });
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

      {pokemon ? (
        <BuildResult
          key={pokemon.id}
          pokemon={pokemon}
          formLabel={selection.form}
          onFormChange={(form) => onChange({ ...selection, form })}
          level={level}
          levelMovesOnly={levelMovesOnly}
          trainer={trainer}
          spawns={spawns}
          lang={lang}
          t={t}
        />
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-12 text-center">
          <p className="text-base font-bold text-slate-200">{t.builds.pickHint}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {EXAMPLES.map((id) => spawns.find((s) => s.dexId === id)).map(
              (s) =>
                s && (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onChange({ ...selection, dexId: s.dexId, form: undefined })}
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
    </section>
  );
};

interface BuildResultProps {
  pokemon: SpawnEntry;
  formLabel?: string;
  onFormChange: (form: string | undefined) => void;
  level: number;
  levelMovesOnly: boolean;
  trainer?: TrainerEntry;
  spawns: SpawnEntry[];
  lang: Language;
  t: Translations;
}

const BuildResult: React.FC<BuildResultProps> = ({
  pokemon,
  formLabel,
  onFormChange,
  level,
  levelMovesOnly,
  trainer,
  spawns,
  lang,
  t,
}) => {
  const details = usePokemonDetails(pokemon.dexId ?? 0);
  const battle = useBattleData();
  const builds = useBuilds();
  const [setIndex, setSetIndex] = useState(0);

  const forms = details.data?.forms ?? [];
  const form = forms.find((f) => f.label === formLabel) ?? forms[0];

  const options = useMemo(() => {
    if (!details.data || !battle.data || !builds.data || !form) return null;
    const input: BuildInput = {
      id: toSetId(pokemon.name, form.label),
      form,
      details: details.data,
      special: getSpecialForms(pokemon.dexId),
      level,
      levelMovesOnly,
      battle: battle.data,
      builds: builds.data,
    };
    const list = getBuilds(input).map((base) => {
      const build = trainer ? tailorBuild(base, trainer.team, input) : base;
      const matchups = trainer ? getMatchups(build, trainer.team, input) : [];
      const count = (v: string) => matchups.filter((m) => m.verdict === v).length;
      return { base, build, matchups, wins: count('good'), score: count('good') - count('avoid') };
    });
    // The set that does best against the opponent comes first.
    return trainer ? list.sort((a, b) => b.score - a.score) : list;
  }, [details.data, battle.data, builds.data, form, pokemon, level, levelMovesOnly, trainer]);

  useEffect(() => setSetIndex(0), [form, trainer, level, levelMovesOnly]);

  const failed = [details, battle, builds].filter((x) => x.failed);
  if (failed.length) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
        {t.detailsFailed}
        <button
          type="button"
          onClick={() => failed.forEach((x) => x.retry())}
          className="rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer"
        >
          {t.retry}
        </button>
      </div>
    );
  }
  if (!options || !battle.data || !builds.data || !form) {
    return <div role="status" aria-label={t.detailsLoading} className="h-96 animate-pulse rounded-2xl bg-slate-800/60" />;
  }

  const current = options[setIndex] ?? options[0];
  const roleName = (role: string | null) => (role ? t.builds.roles[role] ?? role : t.builds.customRole);
  // Eevee can become several Pokémon, so its buttons name the evolution too.
  const finalName = (id: string) =>
    spawns
      .filter((s) => id.startsWith(toSetId(s.name))) // ids of regional forms end with the region
      .sort((x, y) => y.name.length - x.name.length)[0]?.name ?? id;
  const severalFinals = new Set(options.map((o) => o.build.borrowedFrom)).size > 1;

  let tailoredNote: string | null = null;
  if (current && current.build !== current.base) {
    const before = current.base.moves.map((m) => m.id);
    const after = current.build.moves.map((m) => m.id);
    const names = (ids: string[]) => ids.map((id) => battle.data!.moves[id].name).join(', ');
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
          {forms.length > 1 && (
            <div className="w-full sm:w-52">
              <FilterSelect
                id="builds-form"
                label={t.builds.form}
                value={form.label ?? ''}
                onChange={(v) => onFormChange(v || undefined)}
                options={forms.filter((f) => f.label).map((f) => ({ value: f.label!, label: f.label!.replace(/-/g, ' ') }))}
                allLabel={forms.some((f) => !f.label) ? t.normalForm : undefined}
                accent="teal"
              />
            </div>
          )}
        </div>

        {!current ? (
          <div className="rounded-xl border border-dashed border-slate-800 px-6 py-10 text-center">
            <p className="font-bold text-slate-200">{t.builds.none}</p>
            <p className="mt-1 text-sm text-slate-400">{t.builds.noneHint}</p>
          </div>
        ) : (
          <>
            <div role="group" aria-label={t.builds.setLabel} className="mb-3 flex flex-wrap gap-2">
              {options.map((o, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-pressed={o === current}
                  onClick={() => setSetIndex(idx)}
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
              <BuildCard build={current.build} level={level} battle={battle.data} data={builds.data} lang={lang} t={t} />
            </div>
          </>
        )}
      </article>

      {trainer && current && (
        <MatchupList key={trainer.id} matchups={current.matchups} trainerName={trainer.name} battle={battle.data} t={t} />
      )}
      <p className="text-xs leading-relaxed text-slate-500">{t.builds.limits}</p>
    </div>
  );
};
