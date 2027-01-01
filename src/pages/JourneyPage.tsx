import React, { useRef, useState } from 'react';
import { Crown, PartyPopper, Undo2 } from 'lucide-react';
import type { Language, Region } from '../types';
import type { Translations } from '../i18n/translations';
import { REGIONS, type JourneySelection } from '../utils/journey';
import { getStructureBiomes } from '../utils/legendary';
import { useJourney } from '../utils/pokemonDetails';
import { useTrainers } from '../utils/trainerTeams';
import { ClearButton } from '../components/ClearButton';
import { PageNotes } from '../components/PageNotes';
import { StopCard } from '../components/journey/StopCard';
import { StopRow } from '../components/journey/StopRow';
import { UnlockGuide } from '../components/journey/UnlockGuide';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { RegionModeBar } from '../components/trainer/RegionModeBar';
import { TrainersLoading } from '../components/trainer/TrainersLoading';

interface JourneyPageProps {
  selection: JourneySelection;
  onChange: (selection: JourneySelection) => void;
  onOpenTrainer: (trainerId: string) => void;
  onOpenBuilds: (trainerId: string) => void;
  onOpenLegendaries: (region: Region) => void;
  lang: Language;
  t: Translations;
}

export const JourneyPage: React.FC<JourneyPageProps> = ({ selection, onChange, onOpenTrainer, onOpenBuilds, onOpenLegendaries, lang, t }) => {
  const j = t.journey;
  const { region, mode, beaten } = selection;
  const { data, failed, retry } = useJourney();
  const trainers = useTrainers([mode]);
  /** Trainer looked at instead of the next one. */
  const [viewed, setViewed] = useState<number | null>(null);
  /** Progress just cleared, to bring it back after a slip of the finger. */
  const [cleared, setCleared] = useState<JourneySelection['beaten'] | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  const current = data?.regions.find((r) => r.id === region);
  const total = current?.stops.length ?? 13;
  const done = beaten[region] ?? 0;
  const index = viewed ?? (done < total ? done : null);
  const nextRegion = REGIONS[REGIONS.indexOf(region) + 1];

  const show = (part: Partial<JourneySelection>) => {
    setViewed(null);
    onChange({ ...selection, ...part });
  };
  /** Beating someone means everyone before them is beaten too; undoing takes back everyone after. */
  const toggle = (i: number) => {
    setCleared(null);
    show({ beaten: { ...beaten, [region]: i < done ? i : i + 1 } });
  };
  const hasProgress = Object.values(beaten).some(Boolean);
  const clear = () => {
    setCleared(beaten);
    show({ beaten: {} });
  };
  const restore = () => {
    if (cleared) show({ beaten: cleared });
    setCleared(null);
  };
  const view = (i: number) => {
    setViewed(i === done ? null : i);
    // On a phone the card is above the list.
    if (detailRef.current && detailRef.current.getBoundingClientRect().top < 0) detailRef.current.scrollIntoView({ block: 'start' });
  };
  const stateOf = (i: number) => (i < done ? 'done' : i === done ? 'next' : 'later');
  const trainer = index === null ? undefined : trainers.data[mode]?.find((x) => x.region === region && x.order === index + 1);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={j.title} subtitle={j.subtitle} />

      <Panel raised>
        <RegionModeBar
          region={region}
          mode={mode}
          onRegion={(r) => show({ region: r })}
          onMode={(m) => onChange({ ...selection, mode: m })}
          count={(r) => `${beaten[r] ?? 0}/${total}`}
          accent="indigo"
          t={t}
        />
      </Panel>
      {mode !== 'default' && (
        <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-sm text-amber-100">{j.addon}</p>
      )}

      {failed ? (
        <LoadError onRetry={retry} className="mt-4" t={t} />
      ) : !data || !current ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 grid animate-pulse gap-4 lg:grid-cols-12">
          <div className="h-96 rounded-2xl bg-slate-800/60 lg:order-2 lg:col-span-8" />
          <div className="h-96 rounded-2xl bg-slate-800/60 lg:col-span-4" />
        </div>
      ) : (
        <div className="mt-4 grid items-start gap-4 lg:grid-cols-12">
          <div ref={detailRef} className="flex min-w-0 scroll-mt-36 flex-col gap-4 lg:order-2 lg:col-span-8">
            {index === null ? (
              <section className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5 text-center">
                <PartyPopper className="mx-auto h-8 w-8 text-emerald-300" />
                <h2 className="mt-2 text-xl font-extrabold text-white">{j.finished(j.regions[region])}</h2>
                <p className="mt-1 text-sm text-slate-300">{nextRegion ? j.finishedNext(j.regions[nextRegion]) : j.finishedAll}</p>
                {nextRegion && (
                  <button
                    type="button"
                    onClick={() => show({ region: nextRegion })}
                    className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-indigo-400 px-5 text-sm font-semibold text-slate-950 hover:bg-indigo-300 cursor-pointer"
                  >
                    {j.goTo(j.regions[nextRegion])}
                  </button>
                )}
              </section>
            ) : !trainer ? (
              <TrainersLoading failed={trainers.failed} className="h-96" t={t} />
            ) : (
              <StopCard
                key={`${region}|${index}`}
                data={data}
                stop={current.stops[index]}
                trainer={trainer}
                order={index + 1}
                cap={current.caps[mode][index]}
                level={current.levels[mode][index]}
                state={stateOf(index)}
                ownRewards={mode === 'default'}
                onBeaten={() => toggle(index)}
                onOpenTeam={() => onOpenTrainer(trainer.id)}
                onOpenBuilds={() => onOpenBuilds(trainer.id)}
                lang={lang}
                t={t}
              />
            )}
            {index === null && nextRegion && (
              <UnlockGuide data={data} region={nextRegion} cap={data.regions[REGIONS.indexOf(nextRegion)].caps[mode][0]} t={t} />
            )}
            {region !== 'kanto' && done === 0 && index === 0 && <UnlockGuide data={data} region={region} cap={current.caps[mode][0]} t={t} />}
          </div>

          <aside className="flex min-w-0 flex-col gap-4 lg:order-1 lg:col-span-4">
            <Panel padding="p-3">
              <div className="flex items-center justify-between gap-2 px-1 pb-2">
                <div>
                  <h2 className="text-base font-bold text-white">{j.list}</h2>
                  <p role="status" className="mt-0.5 text-sm font-semibold text-indigo-200">
                    {j.progress(done, total)}
                  </p>
                </div>
                {hasProgress ? (
                  <ClearButton onClick={clear} className="shrink-0">
                    {j.clear}
                  </ClearButton>
                ) : (
                  cleared && (
                    <button type="button" onClick={restore} className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg bg-indigo-400 px-2.5 text-xs font-semibold text-slate-950 hover:bg-indigo-300 cursor-pointer sm:min-h-9">
                      <Undo2 className="h-3.5 w-3.5" />
                      {j.restore}
                    </button>
                  )
                )}
              </div>
              <div role="progressbar" aria-label={j.progress(done, total)} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className="mx-1 mb-2.5 h-3 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full rounded-full bg-indigo-400" style={{ width: `${(100 * done) / total}%` }} />
              </div>
              <p className="px-1 pb-2.5 text-[13px] leading-snug text-slate-300">{j.saved}</p>
              <ol className="flex flex-col gap-1.5">
                {current.stops.map((stop, i) => (
                  <StopRow
                    key={stop.name}
                    stop={stop}
                    region={region}
                    order={i + 1}
                    note={stop.role === 'gym' ? getStructureBiomes(data, stop.place, lang, t) : j.roles[stop.role]}
                    level={current.levels[mode][i]}
                    state={stateOf(i)}
                    selected={i === index}
                    onToggle={() => toggle(i)}
                    onView={() => view(i)}
                    t={t}
                  />
                ))}
              </ol>
            </Panel>
            <button
              type="button"
              onClick={() => onOpenLegendaries(region)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-fuchsia-300 px-4 py-2 text-[15px] font-bold text-slate-950 hover:bg-fuchsia-200 cursor-pointer"
            >
              <Crown className="h-5 w-5 shrink-0" />
              {j.legendaries(j.regions[region])}
            </button>
          </aside>
        </div>
      )}

      <PageNotes notes={j.notes(data?.above ?? 5)} className="mt-4" t={t} />
    </section>
  );
};
