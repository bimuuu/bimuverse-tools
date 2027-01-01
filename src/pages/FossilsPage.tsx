import React, { useMemo } from 'react';
import { Bone, FlaskConical, type LucideIcon } from 'lucide-react';
import type { Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { FOSSIL_KINDS, getFossilRows, readOwned, writeOwned } from '../utils/fossils';
import { useFilter } from '../utils/pageFilters';
import { useFossils } from '../utils/pokemonDetails';
import { ClearButton } from '../components/ClearButton';
import { FossilCard } from '../components/fossils/FossilCard';
import { FossilDetail } from '../components/fossils/FossilDetail';
import { FossilPicker } from '../components/fossils/FossilPicker';
import { MachineGuide } from '../components/fossils/MachineGuide';
import { LoadError } from '../components/LoadError';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { PageNotes } from '../components/PageNotes';
import { Panel } from '../components/Panel';

interface FossilsPageProps {
  spawns: SpawnEntry[];
  /** Pokémon whose window is open. */
  selectedDexId: number | null;
  onSelect: (dexId: number | null) => void;
  onOpenSpawn: (name: string) => void;
  onOpenLegendary: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

export const FossilsPage: React.FC<FossilsPageProps> = ({ spawns, selectedDexId, onSelect, onOpenSpawn, onOpenLegendary, lang, t }) => {
  const x = t.fossilsPage;
  const fossils = useFossils();
  const { data } = fossils;
  const [view, setView] = useFilter('fossils', 'view', ['machine']);
  const [have, setHave] = useFilter('fossils', 'have');

  const rows = useMemo(() => (data ? getFossilRows(data, spawns) : []), [data, spawns]);
  const owned = useMemo(() => (data ? readOwned(data, have) : []), [data, have]);
  // Those that can be revived right away come first.
  const missing = (items: string[]) => items.filter((id) => !owned.includes(id)).length;
  const list = owned.length ? rows.filter((row) => row.recipes.some((r) => r.items.some((id) => owned.includes(id)))).sort((a, b) => missing(a.recipes[0].items) - missing(b.recipes[0].items)) : rows;
  const selected = rows.find((row) => row.entry.dexId === selectedDexId);

  const tab = (id: 'machine' | '', Icon: LucideIcon, label: string) => {
    const on = view === id;
    return (
      <button
        type="button"
        aria-pressed={on}
        onClick={() => setView(id)}
        className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 px-2 py-2 text-sm font-extrabold leading-tight sm:text-lg cursor-pointer ${
          on ? 'border-orange-200 bg-orange-200 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-orange-200/70'
        }`}
      >
        <Icon className={`h-6 w-6 shrink-0 ${on ? '' : 'text-orange-200'}`} />
        {label}
      </button>
    );
  };
  const cards = (shown: typeof rows) => (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
      {shown.map((row) => (
        <FossilCard key={row.entry.id} row={row} data={data!} owned={owned} onClick={() => onSelect(row.entry.dexId)} lang={lang} t={t} />
      ))}
    </div>
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} className="mb-4 sm:mb-6" />
      <div role="group" aria-label={x.title} className="mb-4 grid grid-cols-2 gap-2 sm:gap-3">
        {tab('', Bone, x.viewPokemon)}
        {tab('machine', FlaskConical, x.viewMachine)}
      </div>

      {fossils.failed ? (
        <LoadError onRetry={fossils.retry} t={t} />
      ) : !data ? (
        <div role="status" aria-label={t.detailsLoading} className="h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <>
          {view === 'machine' ? (
            <MachineGuide data={data} lang={lang} t={t} />
          ) : (
            <>
              <Panel raised>
                <div className="mb-2.5 flex min-h-10 flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-white sm:text-base">{x.pickTitle}</h2>
                  {have && <ClearButton onClick={() => setHave('')}>{t.clearChoice}</ClearButton>}
                </div>
                <FossilPicker data={data} owned={owned} onChange={(ids) => setHave(writeOwned(ids))} t={t} />
              </Panel>
              {owned.length > 0 ? (
                <section className="mt-5">
                  <h2 role="status" className="mb-3 text-lg font-extrabold text-white">
                    {x.found(list.length)}
                  </h2>
                  {cards(list)}
                </section>
              ) : (
                FOSSIL_KINDS.map((kind) => (
                  <section key={kind} className="mt-6">
                    <h2 className="text-lg font-extrabold text-white">{x.kinds[kind][0]}</h2>
                    <p className="mb-3 mt-0.5 text-sm text-slate-300">{x.kinds[kind][1]}</p>
                    {cards(rows.filter((row) => row.recipes[0].kind === kind))}
                  </section>
                ))
              )}
            </>
          )}
          <PageNotes notes={x.notes} className="mt-6" t={t} />

          {selected && (
            <Modal key={selectedDexId} label={selected.entry.name} closeLabel={t.closeModal} onClose={() => onSelect(null)}>
              <FossilDetail
                row={selected}
                data={data}
                onOpenMachine={() => {
                  onSelect(null);
                  setView('machine');
                  window.scrollTo({ top: 0 });
                }}
                onOpenSpawn={onOpenSpawn}
                onOpenLegendary={onOpenLegendary}
                lang={lang}
                t={t}
              />
            </Modal>
          )}
        </>
      )}
    </section>
  );
};
