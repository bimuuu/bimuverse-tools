import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { BattleData, BuildsData, SpawnEntry, TrainerEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { Foe } from '../../utils/battleForms';
import type { Matchup } from '../../utils/buildAdvisor';
import { useCandidates } from '../../utils/pokemonDetails';
import {
  evaluateCandidates,
  rankCandidates,
  RARITY_LIMITS,
  type Candidate,
  type Fielded,
  type RarityLimit,
} from '../../utils/teamAdvisor';
import { LoadError } from '../LoadError';
import { Panel } from '../Panel';
import { SuggestionCard } from './SuggestionCard';

interface SuggestionsProps {
  team: (Fielded & { dexId: number; matchups: Matchup[] })[];
  trainer?: TrainerEntry;
  /** The trainer's team in the chosen forms. */
  foes?: Foe[];
  level: number;
  levelMovesOnly: boolean;
  spawns: SpawnEntry[];
  battle: BattleData | null;
  builds: BuildsData | null;
  /** Nothing is loaded or worked out until the user asks. */
  wanted: boolean;
  onWanted: () => void;
  limit: RarityLimit;
  onLimit: (limit: RarityLimit) => void;
  onAdd: (dexId: number, form?: string) => void;
  t: Translations;
}

// The slow part does not depend on the team, so it is kept while Pokémon are added.
let lastEvaluation: { key: string; list: Candidate[] } | null = null;

export const Suggestions: React.FC<SuggestionsProps> = ({
  team, trainer, foes, level, levelMovesOnly, spawns, battle, builds, wanted, onWanted, limit, onLimit, onAdd, t,
}) => {
  const candidates = useCandidates(wanted);
  const key = `${trainer?.id ?? ''}|${foes?.map((f) => f.form?.kind ?? '').join('.') ?? ''}|${level}|${levelMovesOnly}`;
  const [evaluation, setEvaluation] = useState(lastEvaluation);

  useEffect(() => {
    if (!candidates.data || !battle || !builds) return;
    if (lastEvaluation?.key === key) {
      setEvaluation(lastEvaluation);
      return;
    }
    const abort = new AbortController();
    const names = new Map(spawns.flatMap((s) => (s.dexId ? [[s.dexId, s.name] as const] : [])));
    evaluateCandidates(candidates.data, { names, foes, level, levelMovesOnly, battle, builds }, abort.signal).then(
      (list) => {
        if (!list) return;
        lastEvaluation = { key, list };
        setEvaluation(lastEvaluation);
      },
    );
    return () => abort.abort();
  }, [candidates.data, battle, builds, key, spawns, foes, level, levelMovesOnly]);

  const list = wanted && evaluation?.key === key ? evaluation.list : null;
  const suggestions = useMemo(
    () => (list && builds ? rankCandidates(list, team, limit, builds) : null),
    [list, team, limit, builds],
  );
  const covered =
    trainer && team.length > 0 && trainer.team.every((_, i) => team.some((m) => m.matchups[i]?.verdict === 'good'));

  return (
    <Panel as="section" raised className="sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold text-white">{t.builds.suggestTitle}</h2>
          <p className="mt-0.5 text-sm leading-relaxed text-slate-300">{trainer ? t.builds.suggestHintFoe(trainer.name) : t.builds.suggestHint}</p>
        </div>
        {!wanted && (
          <button
            type="button"
            onClick={onWanted}
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-300 px-5 text-sm font-bold text-slate-950 hover:bg-teal-200 cursor-pointer"
          >
            <Sparkles aria-hidden className="h-4.5 w-4.5 shrink-0" />
            {t.builds.suggestStart}
          </button>
        )}
      </div>
      {wanted && (
        <div className="mt-4">
          <p id="builds-rarity" className="mb-1.5 text-sm font-semibold text-slate-200">
            {t.filterRarity}
          </p>
          <div role="group" aria-labelledby="builds-rarity" className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {RARITY_LIMITS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={limit === value}
                onClick={() => onLimit(value)}
                className={`min-h-12 rounded-xl border-2 px-2 text-sm font-semibold leading-tight cursor-pointer max-sm:last:col-span-2 ${
                  limit === value ? 'border-teal-300 bg-teal-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-teal-300/70'
                }`}
              >
                {t.builds.rarityLimits[value]}
              </button>
            ))}
          </div>
        </div>
      )}

      {wanted && candidates.failed && <LoadError onRetry={candidates.retry} className="mt-4" t={t} />}
      {wanted && !candidates.failed && !suggestions && (
        <div role="status" className="mt-4">
          <p className="mb-2 text-sm text-slate-300">{t.builds.suggestLoading}</p>
          <div className="h-48 animate-pulse rounded-xl bg-slate-800/60" />
        </div>
      )}
      {suggestions && battle && (
        <>
          {covered && suggestions.length > 0 && <p className="mt-4 rounded-xl bg-emerald-400/10 px-3 py-2.5 text-sm font-semibold text-emerald-200">{t.builds.suggestSpare}</p>}
          {suggestions.length === 0 && <p className="mt-4 text-sm text-slate-300">{t.builds.suggestNone}</p>}
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {suggestions.map((s) => {
              const { dex, form, rarity, source } = s.entry;
              const spawn = spawns.find((x) => x.dexId === dex)!;
              const from = source !== dex && spawns.find((x) => x.dexId === source);
              return (
                <li key={`${dex}${form.label ?? ''}`} className="min-w-0">
                  <SuggestionCard
                    suggestion={s}
                    name={spawn.name + (form.label ? ` (${form.label.replace(/-/g, ' ')})` : '')}
                    sprite={form.sprite ?? spawn.sprite}
                    note={from ? t.builds.foundAs(from.name, t.rarityLabel(rarity)) : `${t.filterRarity}: ${t.rarityLabel(rarity)}`}
                    hasTeam={team.length > 0}
                    onAdd={() => onAdd(dex, form.label)}
                    battle={battle!}
                    t={t}
                  />
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Panel>
  );
};
