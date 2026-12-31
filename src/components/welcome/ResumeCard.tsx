import React, { useState } from 'react';
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import type { Region } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { JourneySelection } from '../../utils/journey';
import { useJourney } from '../../utils/pokemonDetails';
import { getResume, getResumeKey, getTrainerId, hideResume, readHiddenResume, REGION_TRAINERS, type Resume } from '../../utils/resume';
import { readSteps, saveSteps, START_STEPS, type StartStep } from '../../utils/start';
import { TrainerEmblem } from '../trainer/TrainerEmblem';

interface ResumeCardProps {
  journey: JourneySelection;
  onJourney: (journey: JourneySelection) => void;
  onOpenJourney: (region: Region) => void;
  onOpenBuilds: (trainerId: string) => void;
  onOpenStep: (step: StartStep) => void;
  onOpenSteps: () => void;
  t: Translations;
}

const BUTTON = 'flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold cursor-pointer';
const PLAIN = `${BUTTON} border border-slate-600 bg-slate-800 text-white hover:border-lime-300`;

type TrainerResume = Extract<Resume, { kind: 'trainer' }>;

/** Picks up where a returning visitor left off: the next step of the first day, or the next trainer to beat. */
export const ResumeCard: React.FC<ResumeCardProps> = ({ journey, onJourney, ...props }) => {
  const [steps, setSteps] = useState(readSteps);
  const [hidden, setHidden] = useState(readHiddenResume);
  /** Takes back the last tick, for a slip of the finger. */
  const [undo, setUndo] = useState<(() => void) | null>(null);
  const resume = getResume(journey, steps);
  if (!resume || hidden === getResumeKey(resume)) return null;

  const changeSteps = (next: StartStep[]) => {
    setSteps(next);
    saveSteps(next);
  };
  const finish = () => {
    if (resume.kind === 'step') {
      changeSteps([...steps, resume.step]);
      setUndo(() => () => changeSteps(steps));
    } else {
      const { region, done } = resume;
      onJourney({ ...journey, region, beaten: { ...journey.beaten, [region]: done + 1 } });
      setUndo(() => () => onJourney(journey));
    }
  };
  const shared = {
    ...props,
    onFinish: finish,
    onUndo:
      undo &&
      (() => {
        undo();
        setUndo(null);
      }),
    onHide: () => {
      hideResume(getResumeKey(resume));
      setHidden(getResumeKey(resume));
    },
  };
  return resume.kind === 'step' ? <StepResume resume={resume} {...shared} /> : <TrainerResumeCard resume={resume} mode={journey.mode} {...shared} />;
};

type PartProps = Omit<ResumeCardProps, 'journey' | 'onJourney'> & { onFinish: () => void; onUndo: (() => void) | null; onHide: () => void };

const StepResume: React.FC<PartProps & { resume: Extract<Resume, { kind: 'step' }> }> = ({ resume: { step, done }, onOpenStep, onOpenSteps, t, ...rest }) => {
  const r = t.resume;
  const [title, text, button] = t.start.steps[step];
  const number = START_STEPS.indexOf(step) + 1;
  return (
    <Frame
      {...rest}
      t={t}
      picture={<span aria-hidden className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-lime-300 text-2xl font-extrabold text-slate-950">{number}</span>}
      eyebrow={`${r.title} · ${t.start.title}`}
      title={r.nextStep(title)}
      text={`${t.start.stepsDone(done, START_STEPS.length)} · ${text}`}
      done={r.stepDone}
    >
      <button type="button" onClick={() => onOpenStep(step)} className={PLAIN}>
        {button}
        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
      </button>
      <button type="button" onClick={onOpenSteps} className={PLAIN}>
        {r.allSteps}
      </button>
    </Frame>
  );
};

const TrainerResumeCard: React.FC<PartProps & { resume: TrainerResume; mode: JourneySelection['mode'] }> = ({ resume: { region, done }, mode, onOpenJourney, onOpenBuilds, t, ...rest }) => {
  const r = t.resume;
  const { data, failed } = useJourney();
  if (failed) return null; // an extra: the page works without it
  if (!data)
    return (
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <div role="status" aria-label={t.detailsLoading} className="h-48 animate-pulse rounded-2xl bg-slate-800/60 lg:h-24" />
      </div>
    );
  const { stops, caps } = data.regions.find((x) => x.id === region)!;
  const { name, role } = stops[done];
  return (
    <Frame
      {...rest}
      t={t}
      picture={<TrainerEmblem spot={{ region, order: done + 1 }} className="h-14 w-14" />}
      eyebrow={`${r.title} · ${t.journey.regions[region]}`}
      title={role === 'gym' ? r.nextGym(name) : r.nextTrainer(name, t.journey.roles[role])}
      text={`${t.journey.progress(done, REGION_TRAINERS)} · ${r.cap(caps[mode][done])}`}
      done={r.beaten}
    >
      <button type="button" onClick={() => onOpenJourney(region)} className={PLAIN}>
        {r.way}
        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
      </button>
      <button type="button" onClick={() => onOpenBuilds(getTrainerId(mode, region, name))} className={PLAIN}>
        {r.team}
        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
      </button>
    </Frame>
  );
};

interface FrameProps {
  picture: React.ReactNode;
  eyebrow: string;
  title: string;
  text: string;
  /** Label of the button that ticks it off. */
  done: string;
  onFinish: () => void;
  onUndo: (() => void) | null;
  onHide: () => void;
  children: React.ReactNode;
  t: Translations;
}

const Frame: React.FC<FrameProps> = ({ picture, eyebrow, title, text, done, onFinish, onUndo, onHide, children, t }) => (
  <section aria-label={t.resume.title} className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
    <div className="relative flex flex-col gap-3 rounded-2xl border-2 border-lime-300 bg-slate-900 p-3 shadow-lg sm:p-4 lg:flex-row lg:items-center lg:gap-4 lg:pr-16">
      <div className="flex min-w-0 flex-1 items-center gap-3 pr-11 lg:pr-0">
        {picture}
        <div role="status" className="min-w-0">
          <p className="text-xs font-bold text-lime-200">{eyebrow}</p>
          <h2 className="text-lg font-extrabold leading-tight text-white sm:text-xl">{title}</h2>
          <p className="mt-0.5 text-sm leading-snug text-slate-300">{text}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:shrink-0">
        {children}
        <button type="button" onClick={onFinish} className={`${BUTTON} bg-lime-300 text-slate-950 hover:bg-lime-200 ${onUndo ? '' : 'col-span-2'}`}>
          <Check className="h-4 w-4 shrink-0" />
          {done}
        </button>
        {onUndo && (
          <button type="button" onClick={onUndo} className={`${BUTTON} text-slate-200 hover:bg-slate-800 hover:text-white`}>
            <RotateCcw className="h-4 w-4 shrink-0" />
            {t.resume.undo}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={onHide}
        aria-label={t.resume.hide}
        title={t.resume.hide}
        className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer lg:top-1/2 lg:-translate-y-1/2"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  </section>
);
