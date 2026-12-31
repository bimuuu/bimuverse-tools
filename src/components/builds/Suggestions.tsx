import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import type { BattleData, BuildsData, SpawnEntry, TrainerEntry } from '../../types';
import { BigSprite } from '../BigSprite';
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
  type Suggestion,
} from '../../utils/teamAdvisor';
import { FilterSelect } from '../FilterSelect';
import { TypeBadge } from '../TypeBadge';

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
const MAX_NAMES = 4;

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

  const some = (names: string[]) => names.slice(0, MAX_NAMES).join(', ') + (names.length > MAX_NAMES ? ` +${names.length - MAX_NAMES}` : '');
  const reasons = (s: Suggestion): string[] => {
    if (trainer) {
      const wins = s.matchups.filter((m) => m.verdict === 'good').length;
      return [
        team.length > 0 && s.beats.length > 0 && t.builds.reasonBeats(some(s.beats.map((m) => m.foe.mon.species))),
        t.builds.reasonWins(wins, s.matchups.length),
      ].filter((x): x is string => Boolean(x));
    }
    const typeList = (types: Suggestion['resists']) => some(types.map((x) => t.typeNames[x]));
    const found = [
      s.resists.length > 0 && t.builds.reasonResists(typeList(s.resists)),
      s.covers.length > 0 && t.builds.reasonCovers(typeList(s.covers)),
    ].filter((x): x is string => Boolean(x));
    return found.length ? found : [t.builds.reasonStats];
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <h2 className="text-base font-bold text-white">{t.builds.suggestTitle}</h2>
          <p className="text-xs leading-relaxed text-slate-400">
            {trainer ? t.builds.suggestHintFoe(trainer.name) : t.builds.suggestHint}
          </p>
        </div>
        {wanted ? (
          <div className="w-full sm:w-60">
            <FilterSelect
              id="builds-rarity"
              label={t.filterRarity}
              value={limit}
              onChange={(v) => onLimit(v as RarityLimit)}
              options={RARITY_LIMITS.map((value) => ({ value, label: t.builds.rarityLimits[value] }))}
              accent="teal"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={onWanted}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-teal-500/60 bg-teal-500/20 px-4 py-2 text-sm font-semibold text-teal-100 hover:bg-teal-500/30 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            {t.builds.suggestStart}
          </button>
        )}
      </div>

      {wanted && candidates.failed && (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 text-sm text-rose-200">
          {t.detailsFailed}
          <button
            type="button"
            onClick={candidates.retry}
            className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer"
          >
            {t.retry}
          </button>
        </div>
      )}
      {wanted && !candidates.failed && !suggestions && (
        <div role="status" className="mt-4">
          <p className="mb-2 text-xs text-slate-400">{t.builds.suggestLoading}</p>
          <div className="h-48 animate-pulse rounded-xl bg-slate-800/60" />
        </div>
      )}
      {suggestions && (
        <>
          {covered && suggestions.length > 0 && <p className="mt-3 text-xs text-emerald-300">{t.builds.suggestSpare}</p>}
          {suggestions.length === 0 && <p className="mt-4 text-sm text-slate-300">{t.builds.suggestNone}</p>}
          <ul className="mt-4 grid grid-cols-1 gap-2 lg:grid-cols-2">
            {suggestions.map((s) => {
              const { dex, form, rarity, source } = s.entry;
              const spawn = spawns.find((x) => x.dexId === dex)!;
              const from = source !== dex && spawns.find((x) => x.dexId === source);
              return (
                <li key={`${dex}${form.label ?? ''}`} className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/50 p-3">
                  <BigSprite src={form.sprite ?? spawn.sprite} className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-bold text-white">
                        {spawn.name}
                        {form.label && ` (${form.label.replace(/-/g, ' ')})`}
                      </span>
                      {form.types.map((type) => (
                        <TypeBadge key={type} type={type} label={t.typeNames[type]} />
                      ))}
                    </div>
                    <ul className="mt-1 text-xs leading-relaxed text-slate-300">
                      {reasons(s).map((reason) => (
                        <li key={reason}>{reason}</li>
                      ))}
                      <li className="text-slate-400">
                        {from ? t.builds.foundAs(from.name, t.rarityLabel(rarity)) : `${t.filterRarity}: ${t.rarityLabel(rarity)}`}
                      </li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAdd(dex, form.label)}
                    aria-label={`${t.builds.addToTeam}: ${spawn.name}`}
                    title={t.builds.addToTeam}
                    className="ml-auto inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border border-teal-500/50 px-3 py-1 text-xs font-semibold text-teal-100 hover:bg-teal-500/20 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">{t.builds.addToTeam}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
};
