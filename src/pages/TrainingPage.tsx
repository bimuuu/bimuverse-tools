import React from 'react';
import { ChevronsUp, Dumbbell } from 'lucide-react';
import type { Language, SpawnEntry, TrainingSelection } from '../types';
import type { Translations } from '../i18n/translations';
import { useTraining } from '../utils/pokemonDetails';
import { PageNotes } from '../components/PageNotes';
import { EvPlanner } from '../components/training/EvPlanner';
import { LevelPlanner } from '../components/training/LevelPlanner';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';

interface TrainingPageProps {
  spawns: SpawnEntry[];
  selection: TrainingSelection;
  onChange: (selection: TrainingSelection) => void;
  onJumpToPokemon: (name: string) => void;
  onOpenMoney: (goal: number) => void;
  lang: Language;
  t: Translations;
}

const VIEWS = [
  ['ev', Dumbbell],
  ['level', ChevronsUp],
] as const;

export const TrainingPage: React.FC<TrainingPageProps> = ({ spawns, selection, onChange, onJumpToPokemon, onOpenMoney, lang, t }) => {
  const x = t.training;
  const { data, failed, retry } = useTraining();
  const view = selection.view ?? 'ev';
  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} />

      <div role="group" aria-label={x.title} className="mb-4 grid grid-cols-2 gap-2 sm:gap-4">
        {VIEWS.map(([id, Icon]) => {
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ ...selection, view: id === 'level' ? id : undefined })}
              className={`flex min-h-14 items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 max-[359px]:gap-1.5 max-[359px]:px-2 text-left transition-colors cursor-pointer sm:gap-3 sm:px-4 sm:py-3.5 ${
                active ? 'border-purple-400 bg-purple-400 text-slate-950 shadow-lg shadow-purple-500/20' : 'border-slate-600 bg-slate-800/80 text-white hover:border-purple-400 hover:bg-slate-800'
              }`}
            >
              <Icon className={`h-6 w-6 shrink-0 sm:h-7 sm:w-7 ${active ? '' : 'text-purple-300'}`} />
              <span className="min-w-0">
                <span className="block text-[15px] font-extrabold leading-tight sm:text-lg">{x.views[id]}</span>
                <span className={`hidden text-sm sm:block ${active ? 'text-slate-900' : 'text-slate-300'}`}>{x.viewHints[id]}</span>
              </span>
            </button>
          );
        })}
      </div>

      {failed ? (
        <LoadError onRetry={retry} t={t} />
      ) : !data ? (
        <div role="status" aria-label={t.detailsLoading} className="h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : view === 'ev' ? (
        <EvPlanner data={data} spawns={spawns} selection={selection} onChange={onChange} onJumpToPokemon={onJumpToPokemon} lang={lang} t={t} />
      ) : (
        <LevelPlanner data={data} spawns={spawns} selection={selection} onChange={onChange} onOpenMoney={onOpenMoney} t={t} />
      )}

      <PageNotes notes={x.rules[view]} className="mt-6" t={t} />
    </section>
  );
};
