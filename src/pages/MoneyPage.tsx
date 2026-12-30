import React, { useMemo, useState } from 'react';
import { Calculator, Map } from 'lucide-react';
import type { Language, MoneyData, MoneySelection, MoneyView, PageTab, TrainersDataset } from '../types';
import type { Translations } from '../i18n/translations';
import { MONEY_GUIDES } from '../i18n/moneyGuides';
import { MoneyCalculator } from '../components/money/MoneyCalculator';
import { MoneyGoal } from '../components/money/MoneyGoal';
import { MoneyWayModal } from '../components/money/MoneyWayModal';
import { formatMoney, getMoneyView, getMoneyWays, type MoneyStage, type MoneyWay, type MoneyWayId } from '../utils/money';
import { useMoney } from '../utils/pokemonDetails';
import { BackToClose } from '../utils/pageHistory';

interface MoneyPageProps {
  trainersData: TrainersDataset;
  selection: MoneySelection;
  onChange: (selection: MoneySelection) => void;
  onOpenPage: (page: PageTab) => void;
  lang: Language;
  t: Translations;
}

const VIEWS: [MoneyView, typeof Calculator][] = [
  ['calc', Calculator],
  ['ways', Map],
];
const STAGES: MoneyStage[] = ['early', 'middle', 'late'];

export const MoneyPage: React.FC<MoneyPageProps> = (props) => {
  const { t } = props;
  const m = t.money;
  const { data, failed, retry } = useMoney();
  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{m.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{m.subtitle}</p>
      </div>
      {failed ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button type="button" onClick={retry} className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer">
            {t.retry}
          </button>
        </div>
      ) : data ? (
        <Content data={data} {...props} />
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

const Content: React.FC<MoneyPageProps & { data: MoneyData }> = ({ data, trainersData, selection, onChange, onOpenPage, lang, t }) => {
  const m = t.money;
  const [open, setOpen] = useState<MoneyWayId | null>(null);
  const trainers = trainersData.default;
  const ways = useMemo(() => getMoneyWays(data, trainers), [data, trainers]);
  const { goal } = selection;
  const view = getMoneyView(selection);

  const card = ({ id, unit, min, max }: MoneyWay) => (
    <button
      key={id}
      type="button"
      onClick={() => setOpen(id)}
      className="flex flex-col gap-2 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-left transition-colors hover:border-slate-700 hover:bg-slate-900 cursor-pointer"
    >
      <span className="text-base font-bold text-white">{MONEY_GUIDES[lang][id].name}</span>
      <span className="text-emerald-300">
        <span className="text-xl font-extrabold tabular-nums">{min === max ? formatMoney(min) : `${formatMoney(min)}–${formatMoney(max)}`}</span>{' '}
        <span className="text-xs font-semibold">{m.units[unit]}</span>
      </span>
      <span className="text-sm text-slate-400">{MONEY_GUIDES[lang][id].need}</span>
      {goal && <span className="mt-auto w-full border-t border-slate-800/70 pt-2.5 text-sm font-semibold text-slate-100">{m.needed[unit](Math.ceil(goal / max), min !== max)}</span>}
    </button>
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
              className={`flex min-h-14 items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-left transition-colors cursor-pointer sm:gap-3 sm:px-4 sm:py-3.5 ${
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
        <MoneyCalculator data={data} trainersData={trainersData} calc={selection.calc ?? 'battle'} onCalcChange={(calc) => onChange({ ...selection, calc })} sell={selection.sell} onSellChange={(sell) => onChange({ ...selection, sell })} lang={lang} t={t} />
      </div>

      <div className={view === 'ways' ? 'flex flex-col gap-6' : 'hidden'}>
        <MoneyGoal selection={selection} onChange={(change) => onChange({ ...selection, ...change, view: 'ways' })} t={t} />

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

      <details className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-sm text-slate-300">
        <summary className="cursor-pointer font-semibold text-slate-200">{t.items.rulesTitle}</summary>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-400">
          {m.rules(data.multiplier).map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </details>

      {open && <BackToClose onClose={() => setOpen(null)} />}
      {open && <MoneyWayModal id={open} data={data} trainers={trainers} onClose={() => setOpen(null)} onOpenPage={onOpenPage} lang={lang} t={t} />}
    </div>
  );
};
