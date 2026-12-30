import React from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import type { BerriesData, Berry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { crossEffort, type Cross } from '../../utils/berries';
import { BerryPicture } from './BerryPicture';

interface CrossStepsProps {
  data: BerriesData;
  steps: Cross[];
  onOpenBerry: (id: string) => void;
  t: Translations;
}

/** Each crossing as "A next to B gives C". Every berry opens its own window. */
export const CrossSteps: React.FC<CrossStepsProps> = ({ data, steps, onOpenBerry, t }) => {
  const b = t.berries;
  const target = steps[steps.length - 1].result;
  const made = new Map(steps.map((s, i) => [s.result.id, i + 1]));
  const source = (berry: Berry) => (made.has(berry.id) ? b.fromStep(made.get(berry.id)!) : berry.wild ? b.fromWild : b.fromShop);

  const tile = (berry: Berry, isResult: boolean) => (
    <button
      type="button"
      onClick={() => onOpenBerry(berry.id)}
      disabled={berry === target}
      className={`flex min-w-0 flex-col items-center gap-0.5 rounded-lg border px-1 py-2 text-center enabled:cursor-pointer enabled:hover:border-blue-300 ${
        isResult ? 'border-blue-400/60 bg-blue-400/15' : 'border-slate-700 bg-slate-900'
      }`}
    >
      <BerryPicture berry={berry} className="h-8 w-8" />
      <span className="w-full truncate text-xs font-semibold text-white">{berry.name.replace(/ Berry$/, '')}</span>
      <span className="text-xs leading-tight text-slate-400">{isResult ? b.newBerry : source(berry)}</span>
    </button>
  );

  return (
    <ol className="flex flex-col gap-2">
      {steps.map((step, i) => {
        const [plain, surprise] = [false, true].map((mulch) => crossEffort(data, step, mulch));
        return (
          <li key={step.result.id} className="rounded-xl border border-slate-700/70 bg-slate-950/60 p-3">
            <p className="mb-2 text-sm font-semibold text-white">
              {steps.length > 1 && <span className="mr-2 rounded bg-blue-400 px-1.5 py-0.5 text-xs font-bold text-slate-950">{i + 1}</span>}
              {b.sideBySide}
            </p>
            <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5">
              {tile(step.a, false)}
              <Plus className="h-4 w-4 text-slate-400" />
              {tile(step.b, false)}
              <ArrowRight className="h-4 w-4 text-blue-300" />
              {tile(step.result, true)}
            </div>
            <dl className="mt-2.5 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
              {([[b.noMulch, plain], [b.withSurprise, surprise]] as const).map(([label, effort]) => (
                <div key={label} className="flex justify-between gap-2 sm:justify-start">
                  <dt className="text-slate-400">{label}</dt>
                  <dd className="font-semibold text-slate-100">{b.about(b.duration(Math.round(effort.minutes / 5) * 5))}</dd>
                </div>
              ))}
            </dl>
          </li>
        );
      })}
    </ol>
  );
};
