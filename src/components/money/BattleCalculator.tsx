import React, { useRef, useState } from 'react';
import { ChevronDown, PawPrint, Swords } from 'lucide-react';
import type { MoneyData, Region, TrainerMode, TrainersDataset } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatMoney, getBattlePayout, getTrainerPayout } from '../../utils/money';
import { getAce, getTrainers } from '../../utils/trainers';
import { BigSprite } from '../BigSprite';
import { FILTER_IDLE } from '../FilterParts';
import { CALC_GRID, Choice, PhoneTotal, RESULT_BOX, Stepper, Total } from './MoneyParts';

const REGIONS: Region[] = ['kanto', 'johto', 'hoenn', 'sinnoh'];
const MODES: TrainerMode[] = ['default', 'tough-gyms', 'hell-mode', 'tough-triples', 'hell-mode-triples'];
const LEVELS = [10, 25, 50, 75, 100];

/** What winning pays, against wild Pokémon or a trainer of a region. */
export const BattleCalculator: React.FC<{ data: MoneyData; trainersData: TrainersDataset; t: Translations }> = ({ data, trainersData, t }) => {
  const m = t.money;
  const [mode, setMode] = useState<TrainerMode>('default');
  const [modesOpen, setModesOpen] = useState(false);
  /** Null: wild Pokémon. */
  const [region, setRegion] = useState<Region | null>(null);
  const [order, setOrder] = useState(1);
  const [count, setCount] = useState(1);
  const [level, setLevel] = useState(50);
  const resultRef = useRef<HTMLElement>(null);

  // The place in the region stays when the region or the mode changes.
  const trainers = region ? getTrainers(trainersData, mode, region).filter((tr) => tr.team.length > 0) : [];
  const trainer = trainers.find((tr) => tr.order === order) ?? trainers[0];
  const ace = trainer && getAce(trainer);
  const modeNames: Record<TrainerMode, string> = {
    default: t.modeDefault,
    'tough-gyms': t.modeToughGyms,
    'hell-mode': t.modeHellMode,
    'tough-triples': t.modeToughTriples,
    'hell-mode-triples': t.modeHellModeTriples,
  };
  const payout = trainer ? getTrainerPayout(trainer, data.multiplier) : getBattlePayout(Array(count).fill(level), data.multiplier);

  return (
    <div className={CALC_GRID}>
      <div className="flex min-w-0 flex-col gap-4">
        <section>
          <h3 className="mb-1.5 text-sm font-bold text-white">{m.opponent}</h3>
          <div role="group" aria-label={m.opponent} className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
            <Choice active={!region} onClick={() => setRegion(null)} className="px-2 py-1.5 max-sm:col-span-2">
              {m.wild}
            </Choice>
            {REGIONS.map((r) => (
              <Choice key={r} active={region === r} onClick={() => setRegion(r)}>
                {r[0].toUpperCase() + r.slice(1)}
              </Choice>
            ))}
          </div>
        </section>

        {region ? (
          <>
            <div>
              <button
                type="button"
                aria-expanded={modesOpen}
                onClick={() => setModesOpen(!modesOpen)}
                className="flex min-h-11 w-full items-center justify-between gap-1.5 rounded-xl bg-slate-800/80 px-3 text-left text-sm text-slate-300 hover:text-white cursor-pointer"
              >
                <span>
                  {t.modeLabel}: <span className="font-bold text-white">{modeNames[mode]}</span>
                </span>
                <ChevronDown aria-hidden className={`h-4 w-4 shrink-0 transition-transform ${modesOpen ? 'rotate-180' : ''}`} />
              </button>
              {modesOpen && (
                <div role="group" aria-label={t.modeLabel} className="mt-1.5 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  {MODES.map((id) => (
                    <Choice
                      key={id}
                      active={mode === id}
                      onClick={() => {
                        setMode(id);
                        setModesOpen(false);
                      }}
                    >
                      {modeNames[id]}
                    </Choice>
                  ))}
                </div>
              )}
            </div>
            <div role="group" aria-label={m.opponent} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {trainers.map((tr) => {
                const on = tr === trainer;
                const top = getAce(tr)!;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setOrder(tr.order)}
                    className={`flex min-w-0 items-center gap-2 rounded-xl border-2 p-2 text-left transition-colors cursor-pointer ${on ? 'border-emerald-300 bg-emerald-400/15' : FILTER_IDLE}`}
                  >
                    <BigSprite src={top.sprite} className="h-14 w-14 shrink-0 max-[400px]:h-11 max-[400px]:w-11" />
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-sm font-bold leading-tight text-white">{tr.name}</span>
                      <span className="mt-0.5 block text-xs text-slate-300">Lv. {top.level}</span>
                      <span className="block text-sm font-extrabold tabular-nums text-emerald-300">{formatMoney(getTrainerPayout(tr, data.multiplier).average)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <PhoneTotal icon={Swords} label={trainer.name} amount={payout.average} target={resultRef} />
          </>
        ) : (
          <>
            <section>
              <h3 className="mb-1.5 text-sm font-bold text-white">{m.level}</h3>
              <div role="group" aria-label={m.level} className="mb-2 grid grid-cols-5 gap-1.5">
                {LEVELS.map((n) => (
                  <Choice key={n} active={level === n} onClick={() => setLevel(n)} className="px-1">
                    {n}
                  </Choice>
                ))}
              </div>
              <Stepper name={m.level} value={level} max={100} onChange={setLevel} t={t} />
            </section>
            <section>
              <h3 className="mb-1.5 text-sm font-bold text-white">{m.count}</h3>
              <Stepper name={m.wild} value={count} max={6} onChange={setCount} t={t} />
            </section>
          </>
        )}
      </div>

      <section ref={resultRef} aria-label={m.average} className={`${RESULT_BOX} flex flex-col gap-4`}>
        <div className="flex items-center gap-3">
          <span className="shrink-0 rounded-xl bg-slate-800/80 p-1.5">
            {ace ? <BigSprite key={ace.sprite} src={ace.sprite} className="h-16 w-16" /> : <PawPrint aria-hidden className="m-2 h-12 w-12 text-lime-300" />}
          </span>
          <div className="min-w-0">
            <h3 className="break-words text-lg font-extrabold leading-tight text-white">{trainer ? trainer.name : m.wild}</h3>
            <p className="text-sm text-slate-300">
              Lv. {ace ? ace.level : level}
              {!trainer && count > 1 && ` ×${count}`}
            </p>
          </div>
        </div>
        <Total label={`${m.average} ${m.units.win}`} amount={payout.average}>
          <dl className="mt-2 grid grid-cols-2 gap-2">
            {([[m.min, payout.min], [m.max, payout.max]] as const).map(([label, amount]) => (
              <div key={label} className="rounded-xl bg-slate-800/80 px-3 py-2">
                <dt className="text-xs text-slate-300">{label}</dt>
                <dd className="break-words text-lg font-bold tabular-nums text-white">{formatMoney(amount)}</dd>
              </div>
            ))}
          </dl>
        </Total>
        <p className="border-t border-slate-800 pt-3 text-sm text-slate-300">{m.battleNote}</p>
      </section>
    </div>
  );
};
