import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, RefreshCw, Sparkles } from 'lucide-react';
import type { BattleData, BuildsData, SpawnEntry, TrainerEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { Foe } from '../../utils/battleForms';
import type { Matchup } from '../../utils/buildAdvisor';
import { useCandidates } from '../../utils/pokemonDetails';
import {
  evaluateCandidates,
  rankCandidates,
  type Candidate,
  type Fielded,
} from '../../utils/teamAdvisor';
import { useRarityLimit } from '../../utils/rarityChoice';
import { BigSprite } from '../BigSprite';
import { LoadError } from '../LoadError';
import { Panel } from '../Panel';
import { RarityChoice } from '../RarityChoice';
import { SuggestionCard } from './SuggestionCard';
import type { TeamSlot } from './TeamBar';

interface SuggestionsProps {
  /** Without the member to replace, if there is one. */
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
  onAdd: (dexId: number, form?: string) => void;
  /** The member to find a replacement for. */
  replacing?: TeamSlot & { dexId: number };
  onCancelReplace: () => void;
  t: Translations;
}

// The slow part does not depend on the team, so it is kept while Pokémon are added.
let lastEvaluation: { key: string; list: Candidate[] } | null = null;

export const Suggestions: React.FC<SuggestionsProps> = ({
  team, trainer, foes, level, levelMovesOnly, spawns, battle, builds, wanted, onWanted, onAdd, replacing, onCancelReplace, t,
}) => {
  const candidates = useCandidates(wanted);
  const limit = useRarityLimit();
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
  const leaving = replacing?.dexId;
  const rounds = useMemo(
    () => (list && builds ? rankCandidates(list, team, limit, builds, leaving) : null),
    [list, team, limit, builds, leaving],
  );
  /** Other teams and limits start at the best ones again. */
  const [asked, setAsked] = useState<{ rounds: typeof rounds; n: number }>({ rounds: null, n: 0 });
  const round = asked.rounds === rounds ? asked.n : 0;
  const suggestions = rounds && (rounds[round] ?? []);
  const top = useRef<HTMLDivElement>(null);
  const showRound = (n: number) => {
    setAsked({ rounds, n });
    top.current?.scrollIntoView({ block: 'nearest' });
  };
  const covered =
    trainer && team.length > 0 && trainer.team.every((_, i) => team.some((m) => m.matchups[i]?.verdict === 'good'));

  return (
    <Panel as="section" raised className="sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          {replacing && <BigSprite src={replacing.sprite} className="h-16 w-16 shrink-0" />}
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-white">{replacing ? t.builds.replaceTitle(replacing.name) : t.builds.suggestTitle}</h2>
            <p className="mt-0.5 text-sm leading-relaxed text-slate-300">
              {replacing && team.length > 0 && !trainer ? t.builds.replaceHint(team.length) : trainer ? t.builds.suggestHintFoe(trainer.name) : t.builds.suggestHint}
            </p>
          </div>
        </div>
        {replacing && (
          <button type="button" onClick={onCancelReplace} className="min-h-11 shrink-0 rounded-xl border border-slate-600 bg-slate-800 px-4 text-sm font-bold text-white hover:border-slate-400 cursor-pointer">
            {t.builds.replaceCancel}
          </button>
        )}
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
      {wanted && <RarityChoice accent="teal" limit={limit} className="mt-4" t={t} />}

      {wanted && candidates.failed && <LoadError onRetry={candidates.retry} className="mt-4" t={t} />}
      {wanted && !candidates.failed && !suggestions && (
        <div role="status" className="mt-4">
          <p className="mb-2 text-sm text-slate-300">{t.builds.suggestLoading}</p>
          <div className="h-48 animate-pulse rounded-xl bg-slate-800/60" />
        </div>
      )}
      {suggestions && battle && (
        <>
          {covered && suggestions.length > 0 && <p className="mt-4 rounded-xl bg-emerald-400/10 px-3 py-2.5 text-sm font-semibold text-emerald-200">{replacing ? t.builds.replaceSpare : t.builds.suggestSpare}</p>}
          {suggestions.length === 0 && <p className="mt-4 text-sm text-slate-300">{t.builds.suggestNone}</p>}
          <div ref={top} className="scroll-mt-36 lg:scroll-mt-24" />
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
                    replaces={replacing?.name}
                    onAdd={() => onAdd(dex, form.label)}
                    battle={battle!}
                    t={t}
                  />
                </li>
              );
            })}
          </ul>
          {rounds!.length > 1 && (
            <div className={`mt-4 grid gap-2 sm:gap-3 ${round ? 'grid-cols-[auto_1fr]' : ''}`}>
              {round > 0 && (
                <button type="button" onClick={() => showRound(round - 1)} aria-label={t.builds.previousOnes} title={t.builds.previousOnes} className="flex min-h-12 w-14 items-center justify-center rounded-xl border border-slate-600 bg-slate-800 text-white hover:border-slate-400 cursor-pointer">
                  <ArrowLeft aria-hidden className="h-5 w-5" />
                </button>
              )}
              <button type="button" onClick={() => showRound((round + 1) % rounds!.length)} className="flex min-h-12 items-center justify-center gap-2.5 rounded-xl bg-violet-300 px-4 text-base font-extrabold text-slate-950 hover:bg-violet-200 cursor-pointer">
                <RefreshCw aria-hidden className="h-5 w-5 shrink-0" />
                {round + 1 < rounds!.length ? t.builds.otherOnes : t.builds.bestOnes}
                <span className="rounded-lg bg-slate-950/15 px-2 py-0.5 text-sm tabular-nums">
                  {round + 1}/{rounds!.length}
                </span>
              </button>
            </div>
          )}
        </>
      )}
    </Panel>
  );
};
