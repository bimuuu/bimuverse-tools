import React, { useRef, useState } from 'react';
import { Check, Crown, PartyPopper, Trophy } from 'lucide-react';
import type { Language, Region, TrainerMode, TrainersDataset } from '../types';
import type { Translations } from '../i18n/translations';
import { MODES, REGIONS, type JourneySelection } from '../utils/journey';
import { getStructureBiomes } from '../utils/legendary';
import { useJourney } from '../utils/pokemonDetails';
import { StopCard } from '../components/journey/StopCard';
import { UnlockGuide } from '../components/journey/UnlockGuide';

interface JourneyPageProps {
  trainersData: TrainersDataset;
  selection: JourneySelection;
  onChange: (selection: JourneySelection) => void;
  onOpenTrainer: (trainerId: string) => void;
  onOpenBuilds: (trainerId: string) => void;
  onOpenLegendaries: (region: Region) => void;
  lang: Language;
  t: Translations;
}

export const JourneyPage: React.FC<JourneyPageProps> = ({ trainersData, selection, onChange, onOpenTrainer, onOpenBuilds, onOpenLegendaries, lang, t }) => {
  const j = t.journey;
  const { region, mode, beaten } = selection;
  const { data, failed, retry } = useJourney();
  /** Trainer looked at instead of the next one. */
  const [viewed, setViewed] = useState<number | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  const modeLabels: Record<TrainerMode, string> = {
    default: t.modeDefault,
    'tough-gyms': t.modeToughGyms,
    'hell-mode': t.modeHellMode,
    'tough-triples': t.modeToughTriples,
    'hell-mode-triples': t.modeHellModeTriples,
  };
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
  const toggle = (i: number) => show({ beaten: { ...beaten, [region]: i < done ? i : i + 1 } });
  const view = (i: number) => {
    setViewed(i === done ? null : i);
    // On a phone the card is above the list.
    if (detailRef.current && detailRef.current.getBoundingClientRect().top < 0) detailRef.current.scrollIntoView({ block: 'start' });
  };
  const trainerId = (i: number) => trainersData[mode].find((x) => x.region === region && x.order === i + 1)!.id;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{j.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{j.subtitle}</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg lg:flex-row lg:items-end lg:justify-between">
        <div role="group" aria-label={j.region} className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:w-[36rem]">
          {REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={region === r}
              onClick={() => show({ region: r })}
              className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3.5 text-sm font-bold cursor-pointer ${
                region === r ? 'border-indigo-400 bg-indigo-400 text-slate-950' : 'border-slate-700 bg-slate-950/70 text-slate-200 hover:border-slate-500'
              }`}
            >
              {j.regions[r]}
              <span className={`text-xs font-semibold ${region === r ? 'text-slate-900' : 'text-slate-400'}`}>
                {beaten[r] ?? 0}/{total}
              </span>
            </button>
          ))}
        </div>
        <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-400 lg:w-64">
          {t.modeLabel}
          <select
            value={mode}
            onChange={(e) => onChange({ ...selection, mode: e.target.value as TrainerMode })}
            className="min-h-11 rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 text-sm font-semibold text-white outline-none focus:border-indigo-400"
          >
            {MODES.map((m) => (
              <option key={m} value={m}>
                {modeLabels[m]}
              </option>
            ))}
          </select>
        </label>
      </div>
      {mode !== 'default' && (
        <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-sm text-amber-100">{j.addon}</p>
      )}

      {failed ? (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button type="button" onClick={retry} className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer">
            {t.retry}
          </button>
        </div>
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
            ) : (
              <StopCard
                key={`${region}|${index}`}
                data={data}
                stop={current.stops[index]}
                order={index + 1}
                cap={current.caps[mode][index]}
                level={current.levels[mode][index]}
                state={index < done ? 'done' : index === done ? 'next' : 'later'}
                ownRewards={mode === 'default'}
                onBeaten={() => toggle(index)}
                onOpenTeam={() => onOpenTrainer(trainerId(index))}
                onOpenBuilds={() => onOpenBuilds(trainerId(index))}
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
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3">
              <div className="flex items-center justify-between gap-2 px-1 pb-2">
                <h2 className="text-sm font-bold text-white">{j.list}</h2>
                <span className="text-xs font-semibold text-slate-400">{j.progress(done, total)}</span>
              </div>
              <div role="progressbar" aria-label={j.progress(done, total)} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className="mx-1 mb-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full rounded-full bg-indigo-400" style={{ width: `${(100 * done) / total}%` }} />
              </div>
              <ol className="flex flex-col gap-1">
                {current.stops.map((stop, i) => {
                  const isDone = i < done;
                  return (
                    <li key={stop.name} className={`flex items-center gap-1 rounded-xl ${i === index ? 'bg-indigo-400/15 ring-1 ring-indigo-400/50' : 'hover:bg-slate-800/60'}`}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isDone}
                        aria-label={j.beatName(stop.name)}
                        onClick={() => toggle(i)}
                        className="group flex h-11 w-10 shrink-0 items-center justify-center cursor-pointer"
                      >
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold ${
                            isDone ? 'border-emerald-500 bg-emerald-500 text-slate-950' : 'border-slate-600 text-slate-400 group-hover:border-indigo-300'
                          }`}
                        >
                          {isDone ? <Check className="h-4 w-4" /> : i + 1}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-current={i === index ? 'step' : undefined}
                        onClick={() => view(i)}
                        className="flex min-h-11 min-w-0 flex-1 items-center justify-between gap-2 py-1 pr-3 text-left cursor-pointer"
                      >
                        <span className="min-w-0">
                          <span className={`flex items-center gap-1.5 text-sm font-semibold ${isDone ? 'text-slate-400' : 'text-slate-100'}`}>
                            {stop.name}
                            {stop.role === 'champion' && <Trophy className="h-3.5 w-3.5 shrink-0 text-amber-400" />}
                          </span>
                          <span className="block truncate text-xs text-slate-400">
                            {stop.role === 'gym' ? getStructureBiomes(data, stop.place, lang, t) : j.roles[stop.role]}
                          </span>
                        </span>
                        <span className="shrink-0 text-xs font-semibold text-slate-300">Lv. {current.levels[mode][i]}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="px-1 pt-2 text-xs text-slate-400">{j.saved}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenLegendaries(region)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-fuchsia-400/50 bg-fuchsia-400/15 px-4 text-sm font-semibold text-fuchsia-100 hover:bg-fuchsia-400/25 cursor-pointer"
            >
              <Crown className="h-4 w-4 shrink-0" />
              {j.legendaries(j.regions[region])}
            </button>
          </aside>
        </div>
      )}

      <details className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-sm text-slate-300">
        <summary className="cursor-pointer font-semibold text-slate-200">{j.notesTitle}</summary>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-400">
          {j.notes(data?.above ?? 5).map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </details>
    </section>
  );
};
