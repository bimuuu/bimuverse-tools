import React, { useContext, useEffect, useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { Language, TrainerEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { JourneySelection } from '../../utils/journey';
import { OpenCountersContext } from '../../utils/openItem';
import { useNextTrainer } from '../../utils/nextTrainer';
import { Choice } from '../Choices';
import { MoveChoice } from '../MoveChoice';
import { Panel } from '../Panel';
import { TrainerEmblem } from '../trainer/TrainerEmblem';
import { BOX_BUTTON, TrainerItems } from '../trainer/TrainerItems';
import { WinButton } from '../trainer/WinButton';
import { OpponentPicker } from './OpponentPicker';
import { StepNumber } from './TeamBar';

interface OpponentPanelProps {
  trainer?: TrainerEntry;
  /** One is chosen, but not loaded yet. */
  waiting: boolean;
  onTrainer: (trainerId: string | undefined) => void;
  journey: JourneySelection;
  /** The chosen one is beaten, while they are the next. */
  onWin: (name: string) => void;
  level: number;
  /** See getUsualLevel. */
  autoLevel: number;
  /** The highest level the player can use, if their progress is known. */
  ownCap?: number;
  /** That one is about to come. */
  levelWaiting: boolean;
  /** Undefined: the usual one. */
  onLevel: (level: number | undefined) => void;
  lang: Language;
  t: Translations;
}

const LABEL = 'mb-1.5 text-sm font-bold text-white';

/** Who the team is for, and what it can use by then. The next trainer is offered, never picked by itself: a new opponent drops the sets that were chosen. */
export const OpponentPanel: React.FC<OpponentPanelProps> = ({ trainer, waiting, onTrainer, journey, onWin, level, autoLevel, ownCap, levelWaiting, onLevel, lang, t }) => {
  const b = t.builds;
  const openCounters = useContext(OpenCountersContext);
  const { next, loading, data } = useNextTrainer(journey);
  const cap = trainer ? data?.regions.find(({ id }) => id === trainer.region)?.caps[trainer.mode][trainer.order - 1] : waiting ? undefined : ownCap;
  // Text while typing, so the box can be emptied.
  const [levelText, setLevelText] = useState<string | null>(null);
  // Phones keep the cursor in the box when a button is pressed.
  useEffect(() => setLevelText(null), [level, trainer?.id]);

  return (
    <Panel as="section" aria-labelledby="builds-opponent" raised className="mb-4">
      <h2 id="builds-opponent" className="mb-3 flex items-center gap-2.5 text-base font-extrabold text-white">
        <StepNumber n={2} />
        {b.opponent}
      </h2>
      {!trainer && !waiting && loading ? (
        // The next trainer is about to come, so nothing may move under the finger.
        <div role="status" aria-label={t.detailsLoading} className="h-16 animate-pulse rounded-xl bg-slate-800/60" />
      ) : (
        <OpponentPicker trainer={trainer} waiting={waiting} next={next} journey={journey} onChange={onTrainer} onClear={() => onTrainer(undefined)} t={t} />
      )}
      {trainer && (
        <TrainerItems
          trainer={trainer}
          tip
          action={
            trainer.team.length > 0 && (
              <button
                type="button"
                onClick={() => openCounters({ trainerId: trainer.id })}
                className={`${BOX_BUTTON} border-2 border-pink-300/70 bg-pink-300/10 font-bold text-pink-100 hover:bg-pink-300/25`}
              >
                <ShieldCheck aria-hidden className="h-4.5 w-4.5 shrink-0" />
                {t.counters.openTeam}
              </button>
            )
          }
          className="mt-2"
          lang={lang}
          t={t}
        />
      )}
      {trainer && next && (
        <div className="mt-2 grid">
          {next.id === trainer.id && <WinButton name={trainer.name} onClick={() => onWin(trainer.name)} t={t} />}
          {next.id !== trainer.id && (
            <button
              type="button"
              onClick={() => onTrainer(next.id)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-lime-300/70 bg-lime-300/10 px-4 text-sm font-bold text-lime-100 hover:bg-lime-300/25 cursor-pointer"
            >
              <TrainerEmblem spot={next} className="h-6 w-6" />
              {b.goNext(next.name)}
              <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
            </button>
          )}
        </div>
      )}

      <div className="mt-4 grid gap-4 border-t border-slate-800 pt-4 lg:grid-cols-2">
        <div role="group" aria-labelledby="builds-level-label">
          <label id="builds-level-label" htmlFor="builds-level" className={`block ${LABEL}`}>
            {b.teamLevel}
          </label>
          <div className="flex gap-2">
            {trainer && (
              <Choice accent="teal" active={level === autoLevel} onClick={() => level !== autoLevel && onLevel(undefined)} className="flex-1 px-2 py-1.5">
                {b.sameLevel} <span className="whitespace-nowrap">Lv. {autoLevel}</span>
              </Choice>
            )}
            {cap !== undefined && (!trainer || cap > autoLevel) && (
              <Choice accent="teal" active={level === cap} onClick={() => level !== cap && onLevel(cap === autoLevel ? undefined : cap)} className="flex-1 px-2 py-1.5">
                {b.capLevel} <span className="whitespace-nowrap">Lv. {cap}</span>
              </Choice>
            )}
            <input
              id="builds-level"
              type="number"
              inputMode="numeric"
              min={1}
              max={100}
              value={levelText ?? (levelWaiting ? '' : level)}
              onFocus={(e) => e.target.select()}
              onChange={(e) => {
                setLevelText(e.target.value);
                const value = Math.round(Number(e.target.value));
                if (e.target.value && value >= 1 && value <= 100) onLevel(value);
              }}
              onBlur={() => setLevelText(null)}
              className="min-h-11 w-18 shrink-0 rounded-xl border-2 border-slate-700 bg-slate-950 px-1 text-center text-base font-extrabold text-white outline-none focus:border-teal-300"
            />
          </div>
        </div>
        <MoveChoice accent="teal" t={t} />
      </div>
    </Panel>
  );
};
