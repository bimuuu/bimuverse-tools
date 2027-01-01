import React, { useState } from 'react';
import { Check } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import type { JourneySelection } from '../../utils/journey';
import { beatNext, getResume } from '../../utils/resume';
import { useSteps } from '../../utils/start';
import { TickedBar } from '../dex/TickedBar';

interface Win {
  name: string;
  before: JourneySelection;
}

/** Ticks off the next trainer from a page about them, with a way back. */
export function useWin(journey: JourneySelection, onJourney: (journey: JourneySelection) => void) {
  const resume = getResume(journey, useSteps());
  const [won, setWon] = useState<Win | null>(null);
  return {
    won,
    /** Whether anyone is left to beat. */
    win: (name: string): boolean => {
      if (resume?.kind !== 'trainer') return false;
      const after = beatNext(journey, resume);
      setWon({ name, before: journey });
      onJourney(after);
      return getResume(after, []) !== null;
    },
    undo: () => {
      if (won) onJourney(won.before);
      setWon(null);
    },
    forget: () => setWon(null),
  };
}

/** Only for the trainer who is next. */
export const WinButton: React.FC<{ name: string; onClick: () => void; className?: string; t: Translations }> = ({ name, onClick, className = '', t }) => (
  <button type="button" onClick={onClick} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-lime-300 px-4 text-sm font-extrabold text-slate-950 hover:bg-lime-200 cursor-pointer ${className}`}>
    <Check aria-hidden strokeWidth={3} className="h-4.5 w-4.5 shrink-0" />
    {t.builds.win(name)}
  </button>
);

/** Says who was beaten and who comes next. */
export const WonBar: React.FC<{ win: ReturnType<typeof useWin>; next?: string; t: Translations }> = ({ win: { won, undo, forget }, next, t }) =>
  won && <TickedBar text={t.builds.won(won.name, next)} line={[]} onLine={() => undefined} onUndo={undo} onClose={forget} t={t} />;
