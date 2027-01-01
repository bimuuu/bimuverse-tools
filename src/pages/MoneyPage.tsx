import React, { useMemo, useState } from 'react';
import { Calculator, Map } from 'lucide-react';
import type { Language, MoneyData, MoneySelection, MoneyView, PageTab, TrainerEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { MONEY_GUIDES } from '../i18n/moneyGuides';
import { PageNotes } from '../components/PageNotes';
import { MoneyCalculator } from '../components/money/MoneyCalculator';
import { MoneyGoal } from '../components/money/MoneyGoal';
import { MoneyWayModal } from '../components/money/MoneyWayModal';
import { formatMoney, getMoneyView, getMoneyWays, type MoneyStage, type MoneyWay, type MoneyWayId } from '../utils/money';
import { useMoney } from '../utils/pokemonDetails';
import { useTrainers } from '../utils/trainerTeams';
import { BackToClose } from '../utils/pageHistory';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { AreaCard } from '../components/AreaCard';
import { MONEY_LOOKS } from '../components/cardLooks';

interface MoneyPageProps {
  selection: MoneySelection;
  onChange: (selection: MoneySelection) => void;
  onOpenPage: (page: PageTab) => void;
  lang: Language;
  t: Translations;
}

const VIEWS: [MoneyView, typeof Calculator][] = [
  ['ways', Map],
  ['calc', Calculator],
];
const STAGES: MoneyStage[] = ['early', 'middle', 'late'];

export const MoneyPage: React.FC<MoneyPageProps> = (props) => {
  const { t } = props;
  const m = t.money;
  const { data, failed, retry } = useMoney();
  // What the gyms pay is told for the modpack as it comes.
  const { data: { default: trainers }, failed: noTrainers } = useTrainers(['default']);
  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={m.title} subtitle={m.subtitle} />
      {failed || noTrainers ? (
        <LoadError onRetry={noTrainers ? () => window.location.reload() : retry} t={t} />
      ) : data && trainers ? (
        <Content data={data} trainers={trainers} {...props} />
      ) : (
        <div role="status" aria-label={t.detailsLoading} className="grid animate-pulse grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }, (_, n) => (
            <div key={n} className="h-36 rounded-2xl bg-slate-800/60" />
          ))}
        </div>
      )}
    </section>
  );
};

const Content: React.FC<MoneyPageProps & { data: MoneyData; trainers: TrainerEntry[] }> = ({ data, trainers, selection, onChange, onOpenPage, lang, t }) => {
  const m = t.money;
  const [open, setOpen] = useState<MoneyWayId | null>(null);
  const ways = useMemo(() => getMoneyWays(data, trainers), [data, trainers]);
  const { goal } = selection;
  /** Counts up so that the goal box starts anew with the amount sent there. */
  const [sent, setSent] = useState(0);
  const earn = (total: number) => {
    onChange({ ...selection, goal: total, item: undefined, view: 'ways' });
    setSent(sent + 1);
    window.scrollTo({ top: 0 });
  };
  const view = getMoneyView(selection);

  const card = ({ id, unit, min, max }: MoneyWay) => (
    <AreaCard key={id} look={MONEY_LOOKS[id]} icon={MONEY_LOOKS[id].icon} title={MONEY_GUIDES[lang][id].name} onClick={() => setOpen(id)}>
      <span className="w-full rounded-xl bg-slate-800/80 px-3 py-2 text-emerald-300">
        <span className="text-2xl font-extrabold tabular-nums">{min === max ? formatMoney(min) : `${formatMoney(min)}–${formatMoney(max)}`}</span>{' '}
        <span className="whitespace-nowrap text-xs font-semibold">{m.units[unit]}</span>
      </span>
      <span className="px-1 text-sm text-slate-200">{MONEY_GUIDES[lang][id].need}</span>
      {goal && <span className="mt-auto w-full border-t border-slate-800 px-1 pt-2.5 text-sm font-bold text-amber-200">{m.needed[unit](Math.ceil(goal / max), min !== max)}</span>}
    </AreaCard>
  );
  const grid = 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="flex flex-col gap-6">
      <div role="group" aria-label={m.title} className="-mb-2 grid grid-cols-2 gap-2 sm:gap-4">
        {VIEWS.map(([id, Icon]) => {
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ ...selection, view: id })}
              className={`flex min-h-14 items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 max-[359px]:gap-1.5 max-[359px]:px-2 text-left transition-colors cursor-pointer sm:gap-3 sm:px-4 sm:py-3.5 ${
                active ? 'border-emerald-400 bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20' : 'border-slate-600 bg-slate-800/80 text-white hover:border-emerald-400 hover:bg-slate-800'
              }`}
            >
              <Icon className={`h-6 w-6 shrink-0 sm:h-7 sm:w-7 ${active ? '' : 'text-emerald-300'}`} />
              <span className="min-w-0">
                <span className="block text-[15px] font-extrabold leading-tight sm:text-lg">{m.views[id]}</span>
                <span className={`hidden text-sm sm:block ${active ? 'text-slate-900' : 'text-slate-300'}`}>{m.viewHints[id]}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Both stay mounted, so nothing picked is lost on a look at the other one. */}
      <div hidden={view !== 'calc'}>
        <MoneyCalculator data={data} calc={selection.calc ?? 'battle'} onCalcChange={(calc) => onChange({ ...selection, calc, view: 'calc' })} sell={selection.sell} onSellChange={(sell) => onChange({ ...selection, sell })} onEarn={earn} lang={lang} t={t} />
      </div>

      <div className={view === 'ways' ? 'flex flex-col gap-6' : 'hidden'}>
        <MoneyGoal key={sent} selection={selection} onChange={(change) => onChange({ ...selection, ...change, view: 'ways' })} t={t} />

        {STAGES.map((stage) => (
          <section key={stage} aria-labelledby={`money-${stage}`}>
            <h2 id={`money-${stage}`} className="mb-3 text-lg font-bold text-white">
              {m.stages[stage]}
            </h2>
            <div className={grid}>{ways[stage].map(card)}</div>
          </section>
        ))}
        <details className="rounded-2xl border border-slate-800 p-4">
          <summary className="cursor-pointer text-sm font-semibold text-slate-200">{m.stages.added}</summary>
          <div className={`mt-3 ${grid}`}>{ways.added.map(card)}</div>
        </details>
      </div>

      <PageNotes notes={m.rules(data.multiplier)} t={t} />

      {open && <BackToClose onClose={() => setOpen(null)} />}
      {open && <MoneyWayModal way={Object.values(ways).flat().find((way) => way.id === open)!} data={data} trainers={trainers} onClose={() => setOpen(null)} onOpenPage={onOpenPage} lang={lang} t={t} />}
    </div>
  );
};
