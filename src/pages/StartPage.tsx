import React, { useEffect, useRef } from 'react';
import { ArrowRight, Backpack, BookOpen, Check, Flag, Keyboard, IdCard, Map as MapIcon, Moon, Sun, type LucideIcon } from 'lucide-react';
import type { PageTab, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { useFilter } from '../utils/pageFilters';
import { useStart } from '../utils/pokemonDetails';
import { getStarters, saveSteps, START_STEPS, useSteps, type StartPart, type StartStep } from '../utils/start';
import { AreaCard } from '../components/AreaCard';
import { BigSprite } from '../components/BigSprite';
import { TYPE_LOOKS } from '../components/cardLooks';
import { ClearButton } from '../components/ClearButton';
import { ItemIcon } from '../components/items/ItemIcon';
import { LoadError } from '../components/LoadError';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { PageNotes } from '../components/PageNotes';
import { Panel } from '../components/Panel';
import { EaseBar } from '../components/start/EaseBar';
import { GymResults } from '../components/start/GymResults';
import { StarterDetail } from '../components/start/StarterDetail';
import { TrainerEmblem } from '../components/trainer/TrainerEmblem';
import { useByDex } from '../utils/byDex';

interface StartPageProps {
  spawns: SpawnEntry[];
  /** Starter whose window is open. */
  selectedDexId: number | null;
  onSelect: (dexId: number | null) => void;
  /** Part of the page to go to once it is there. */
  goTo: StartPart | null;
  onArrive: () => void;
  onOpenStep: (step: StartStep) => void;
  /** Opens what to read first. */
  onOpenGuide: () => void;
  onOpenPage: (tab: PageTab) => void;
  onOpenSpawn: (name: string) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenEvolution: (dexId: number) => void;
  t: Translations;
}

/** Kit items without a picture we may use. */
const KIT_SYMBOLS: Record<string, LucideIcon> = { iron_backpack: Backpack, trainer_card: IdCard, written_book: BookOpen, map: MapIcon };

const SectionTitle: React.FC<{ title: string; hint: string }> = ({ title, hint }) => (
  <div className="mb-3">
    <h2 className="text-xl font-extrabold text-white">{title}</h2>
    <p className="mt-0.5 text-sm text-slate-300">{hint}</p>
  </div>
);

export const StartPage: React.FC<StartPageProps> = ({ spawns, selectedDexId, onSelect, goTo, onArrive, onOpenStep, onOpenGuide, onOpenPage, onOpenSpawn, onOpenBuilds, onOpenEvolution, t }) => {
  const x = t.start;
  const { data, failed, retry } = useStart();
  const byDex = useByDex(spawns);
  const pokemonOf = (dex: number) => byDex.get(dex)!;
  const [group, setGroup] = useFilter('start', 'group');
  const done = useSteps();
  const startersRef = useRef<HTMLElement>(null);
  const stepsRef = useRef<HTMLElement>(null);
  const earlyRef = useRef<HTMLElement>(null);
  const ready = Boolean(data);
  useEffect(() => {
    if (!ready || !goTo) return;
    const target = { pick: startersRef, steps: stepsRef, early: earlyRef }[goTo];
    target.current?.scrollIntoView({ block: 'start' });
    onArrive();
  }, [ready, goTo, onArrive]);

  const toggle = (step: StartStep) => saveSteps(done.includes(step) ? done.filter((s) => s !== step) : [...done, step]);
  const next = START_STEPS.find((step) => !done.includes(step));

  const shown = data ? getStarters(data, group) : [];
  const selected = data && selectedDexId ? (shown.find((s) => s.starter.dex === selectedDexId) ?? getStarters(data, '', 99).find((s) => s.starter.dex === selectedDexId)) : undefined;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} className="mb-4 sm:mb-6" />
      {failed ? (
        <LoadError onRetry={retry} t={t} />
      ) : !data ? (
        <div role="status" aria-label={t.detailsLoading} className="h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <div className="flex flex-col gap-8">
          <Panel as="section" raised>
            <SectionTitle title={x.kitTitle} hint={x.kitHint} />
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {data.kit.map(([id, count]) => {
                const short = id.split(':')[1];
                const [name, use] = x.kit[short] ?? [short, ''];
                const Symbol = KIT_SYMBOLS[short];
                return (
                  <li key={id} className="flex min-w-0 flex-col items-center rounded-xl bg-slate-800/80 px-2 pb-3 pt-3 text-center last:odd:col-span-2 lg:last:odd:col-span-1">
                    <span className="relative">
                      {Symbol ? (
                        <span aria-hidden className="flex h-16 w-16 items-center justify-center rounded-2xl bg-lime-300 text-slate-950">
                          <Symbol className="h-10 w-10" />
                        </span>
                      ) : (
                        <ItemIcon id={id} className="h-16 w-16" />
                      )}
                      {count > 1 && <span className="absolute -bottom-1 -right-4 rounded-lg bg-amber-300 px-1.5 text-sm font-extrabold text-slate-950">×{count}</span>}
                    </span>
                    <span className="mt-2.5 text-sm font-bold leading-tight text-white">{name}</span>
                    <span className="mt-1 text-xs leading-snug text-slate-300">{use}</span>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <section ref={startersRef} className="scroll-mt-36">
            <SectionTitle title={x.pickTitle} hint={x.pickHint} />
            <div role="group" aria-label={x.pickTitle} className="mb-4 flex flex-wrap gap-2">
              {[{ id: '', name: x.easiest }, ...data.groups].map(({ id, name }) => {
                const active = data.groups.some((g) => g.id === group) ? group === id : !id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGroup(id)}
                    className={`min-h-11 rounded-xl border-2 px-3.5 text-sm font-semibold cursor-pointer ${
                      active ? 'border-lime-300 bg-lime-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-lime-300/70'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map(({ starter, group: from }) => {
                const mon = pokemonOf(starter.dex);
                const look = TYPE_LOOKS[mon.types[0]];
                return (
                  <AreaCard
                    key={`${from}/${starter.dex}`}
                    look={look}
                    icon={look.icon}
                    picture={
                      <span className="card-picture relative flex shrink-0">
                        <BigSprite src={mon.sprite} className="h-24 w-24" />
                      </span>
                    }
                    title={mon.name}
                    subtitle={[mon.types.map((type) => t.typeNames[type]).join(' / '), x.region(data.groups.find((g) => g.id === from)!.name)].join(' · ')}
                    star={{ id: starter.dex, t }}
                    onClick={() => onSelect(starter.dex)}
                  >
                    <EaseBar gyms={starter.gyms} data={data} t={t} />
                    <span className="sr-only">{x.gymsLabel}</span>
                    <GymResults gyms={starter.gyms} data={data} t={t} />
                  </AreaCard>
                );
              })}
            </div>
          </section>

          <section ref={stepsRef} className="scroll-mt-36">
            <Panel raised>
              <div className="mb-3 flex min-h-10 flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-extrabold text-white">{x.stepsTitle}</h2>
                  <p role="status" className="mt-0.5 text-sm text-slate-300">
                    {x.stepsDone(done.length, START_STEPS.length)} <span className="text-slate-400">· {x.saved}</span>
                  </p>
                </div>
                {done.length > 0 && <ClearButton onClick={() => saveSteps([])}>{x.reset}</ClearButton>}
              </div>
              <ol className="grid gap-2.5 lg:grid-cols-2">
                {START_STEPS.map((step, i) => {
                  const [title, text, button] = x.steps[step];
                  const isDone = done.includes(step);
                  return (
                    <li
                      key={step}
                      className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border-2 p-3 sm:flex-nowrap ${step === next ? 'border-lime-300 bg-lime-300/10' : 'border-transparent bg-slate-800/80'}`}
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isDone}
                        aria-label={title}
                        onClick={() => toggle(step)}
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-lg font-extrabold cursor-pointer ${
                          isDone ? 'border-emerald-400 bg-emerald-400 text-slate-950' : step === next ? 'border-lime-300 bg-lime-300 text-slate-950' : 'border-slate-500 text-slate-200 hover:border-lime-300'
                        }`}
                      >
                        {isDone ? <Check className="h-6 w-6" /> : i + 1}
                      </button>
                      <div className="min-w-0 flex-1 basis-52 sm:basis-auto">
                        <h3 className={`text-base font-extrabold leading-tight ${isDone ? 'text-slate-400' : 'text-white'}`}>{title}</h3>
                        <p className={`mt-0.5 text-sm leading-snug ${isDone ? 'text-slate-400' : 'text-slate-200'}`}>{text}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenStep(step)}
                        className="ml-14 flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-600 bg-slate-900 px-3 text-sm font-semibold text-white hover:border-lime-300/70 cursor-pointer sm:ml-0 sm:w-40 sm:flex-none"
                      >
                        {button}
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    </li>
                  );
                })}
              </ol>
            </Panel>
          </section>

          <section ref={earlyRef} className="scroll-mt-36">
            <SectionTitle title={x.earlyTitle} hint={x.earlyHint} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {data.early.map(({ dex, level, time, gyms }) => {
                const mon = pokemonOf(dex);
                const look = TYPE_LOOKS[mon.types[0]];
                const Time = time === 'night' ? Moon : Sun;
                const rest = mon.biomes.length - 3;
                return (
                  <AreaCard
                    key={dex}
                    look={look}
                    icon={look.icon}
                    picture={
                      <span className="card-picture relative flex shrink-0">
                        <BigSprite src={mon.sprite} className="h-20 w-20" />
                      </span>
                    }
                    title={mon.name}
                    subtitle={x.levels(...level)}
                    star={{ id: dex, t }}
                    onClick={() => onOpenSpawn(mon.name)}
                  >
                    <span className="text-xs font-bold text-amber-200">{x.helps}</span>
                    <span className="-mt-1 flex flex-wrap gap-x-4 gap-y-2">
                      {gyms.map(
                        ([, beaten], i) =>
                          beaten >= 3 && (
                            <span key={i} className="flex items-center gap-1.5 text-sm font-bold text-white">
                              <TrainerEmblem spot={{ region: 'kanto', order: i + 1 }} className="h-8 w-8" />
                              {data.gyms[i].name}
                            </span>
                          ),
                      )}
                    </span>
                    <span className="mt-auto w-full rounded-xl bg-slate-800/80 px-3 py-2 text-sm leading-snug text-slate-200">
                      <span className="flex items-center justify-between gap-2 text-xs font-bold text-amber-200">
                        {t.labelBiome}
                        {time && (
                          <span className="flex items-center gap-1">
                            <Time className="h-3.5 w-3.5" />
                            {x.times[time]}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block min-h-10">
                        {mon.biomes.slice(0, 3).join(', ')} {rest > 0 && <span className="text-slate-400">{x.moreBiomes(rest)}</span>}
                      </span>
                    </span>
                  </AreaCard>
                );
              })}
            </div>
          </section>

          <button
            type="button"
            onClick={() => onOpenPage('journey')}
            className="flex w-full items-center gap-4 rounded-2xl bg-lime-300 p-4 text-left text-slate-950 shadow-lg hover:bg-lime-200 cursor-pointer"
          >
            <Flag className="h-9 w-9 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-extrabold leading-tight">{x.journeyTitle}</span>
              <span className="mt-0.5 block text-sm font-medium">{x.journeyText}</span>
            </span>
            <ArrowRight className="h-6 w-6 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenGuide}
            className="-mt-4 flex min-h-16 w-full items-center gap-4 rounded-2xl border-2 border-yellow-300/70 bg-slate-900 p-4 text-left text-white shadow-lg hover:border-yellow-300 cursor-pointer"
          >
            <BookOpen className="h-8 w-8 shrink-0 text-yellow-300" />
            <span className="min-w-0 flex-1">
              <span className="block text-base font-extrabold leading-tight">{t.guide.title}</span>
              <span className="mt-0.5 block text-sm text-slate-300">{t.guide.subtitle}</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => onOpenPage('tools')}
            className="-mt-4 flex min-h-16 w-full items-center gap-4 rounded-2xl border-2 border-fuchsia-300/70 bg-slate-900 p-4 text-left text-white shadow-lg hover:border-fuchsia-300 cursor-pointer"
          >
            <Keyboard className="h-8 w-8 shrink-0 text-fuchsia-300" />
            <span className="min-w-0 flex-1">
              <span className="block text-base font-extrabold leading-tight">{t.tools.title}</span>
              <span className="mt-0.5 block text-sm text-slate-300">{t.tools.subtitle}</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0 text-slate-400" />
          </button>

          <PageNotes notes={x.notes} t={t} />

          {selected && (
            <Modal key={selected.starter.dex} label={pokemonOf(selected.starter.dex).name} closeLabel={t.closeModal} onClose={() => onSelect(null)}>
              <StarterDetail entry={selected} data={data} pokemonOf={pokemonOf} onOpenSpawn={onOpenSpawn} onOpenBuilds={onOpenBuilds} onOpenEvolution={onOpenEvolution} t={t} />
            </Modal>
          )}
        </div>
      )}
    </section>
  );
};
