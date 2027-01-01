import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, CircleCheck, CircleHelp, Compass, Flag, PackageSearch, Rocket, Swords, Wand2, X, type LucideIcon } from 'lucide-react';
import type { Region } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { WelcomeAnswer } from '../../utils/welcome';
import { BeatenPicker } from './BeatenPicker';

interface WelcomeCardProps {
  onAnswer: (answer: WelcomeAnswer) => void;
  /** Given for those without progress on the Journey page, who are asked for it. */
  onProgress?: (region: Region, count: number) => void;
  onSkip: () => void;
  t: Translations;
}

type Level = 'new' | 'playing';
const LEVELS: [Level, LucideIcon][] = [
  ['new', Rocket],
  ['playing', Swords],
];
const ANSWERS: Record<Level, [WelcomeAnswer, LucideIcon][]> = {
  new: [
    ['choose', CircleHelp],
    ['chosen', CircleCheck],
    ['guide', BookOpen],
  ],
  playing: [
    ['journey', Flag],
    ['builds', Wand2],
    ['spawns', Compass],
    ['items', PackageSearch],
  ],
};
const SMALL = 'flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-slate-200 hover:bg-slate-800 hover:text-white cursor-pointer';

/** Two short questions that lead to the right page. */
export const WelcomeCard: React.FC<WelcomeCardProps> = ({ onAnswer, onProgress, onSkip, t }) => {
  const w = t.welcome;
  const [level, setLevel] = useState<Level | 'beaten' | null>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  // The buttons change with the question, so the keyboard and screen readers go on from there.
  useEffect(() => {
    if (moved.current) questionRef.current?.focus({ preventScroll: true });
  }, [level]);
  const show = (next: Level | 'beaten' | null) => {
    moved.current = true;
    setLevel(next);
  };

  const answer = (id: WelcomeAnswer) => (id === 'journey' && onProgress ? show('beaten') : onAnswer(id));
  const asksBeaten = level === 'beaten';
  const options = asksBeaten
    ? []
    : level
      ? ANSWERS[level].map(([id, icon]) => ({ id, icon, text: w.answers[id], choose: () => answer(id) }))
      : LEVELS.map(([id, icon]) => ({ id, icon, text: w.levels[id], choose: () => show(id) }));

  return (
    <section aria-label={w.label} className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <div className="rounded-2xl border-2 border-lime-300 bg-slate-900 p-4 shadow-lg sm:p-5">
        <div className="flex min-h-11 items-center justify-between gap-2">
          <p className="text-sm font-bold text-lime-200">{asksBeaten ? w.step(3, 3) : w.step(level ? 2 : 1, 2)}</p>
          <div className="flex">
            {level && (
              <button type="button" onClick={() => show(asksBeaten ? 'playing' : null)} className={SMALL}>
                <ArrowLeft className="h-4 w-4" />
                {w.back}
              </button>
            )}
            <button type="button" onClick={() => (asksBeaten ? onAnswer('journey') : onSkip())} className={SMALL}>
              {w.skip}
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <h2 ref={questionRef} tabIndex={-1} className="text-xl font-extrabold leading-tight text-white outline-none sm:text-2xl">
          {level ? w.questions[level] : w.questions.first}
        </h2>
        {asksBeaten && onProgress ? (
          <BeatenPicker onPick={onProgress} t={t} />
        ) : (
          <div className={`mt-4 grid gap-3 sm:grid-cols-2 ${options.length === 3 ? 'lg:grid-cols-3' : options.length > 3 ? 'lg:grid-cols-4' : ''}`}>
            {options.map(({ id, icon: Icon, text: [title, hint], choose }) => (
              <button
                key={id}
                type="button"
                onClick={choose}
                className="flex min-h-20 items-center gap-3 rounded-xl border-2 border-slate-700 bg-slate-800 p-3 text-left hover:border-lime-300 cursor-pointer"
              >
                <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl bg-lime-300 text-slate-950">
                  <Icon className="h-7 w-7" />
                </span>
                <span className="min-w-0">
                  <span className="block text-base font-extrabold leading-tight text-white">{title}</span>
                  <span className="mt-1 block text-sm leading-snug text-slate-300">{hint}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
