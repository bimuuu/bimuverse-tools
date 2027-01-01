import React from 'react';
import { Heart } from 'lucide-react';
import type { BreedingData, BreedingSelection, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { BreedingPlan, GoalChances, HeldItem } from '../../utils/breeding';
import { NATURES } from '../../utils/damage';
import { triesFor } from '../../utils/shiny';
import { formatShare } from '../../utils/spawnFood';
import { BigSprite } from '../BigSprite';
import { ItemIcon } from '../items/ItemIcon';

interface BreedingResultProps {
  data: BreedingData;
  plan: BreedingPlan;
  goals: BreedingSelection;
  chances: GoalChances;
  /** Eggs on average. */
  eggs: number;
  byDex: Map<number, SpawnEntry>;
  nameOf: (dexId: number, form?: string) => string;
  t: Translations;
}

const count = (n: number) => n.toLocaleString('en');

/** How many eggs it takes, and the pair with what each holds. */
export const BreedingResult: React.FC<BreedingResultProps> = ({ data, plan, goals, chances, eggs, byDex, nameOf, t }) => {
  const b = t.breeding;
  const { chance, parts, held } = chances;
  const hours = ((eggs * (data.minutes[0] + data.minutes[1])) / 2) / 60;
  const main = plan.parents[0];
  const ditto = byDex.get(data.ditto.dex)!;
  // A goal that needs a parent of a certain kind is kept on the one that is not Ditto.
  const [mainItem, dittoItem] = held;
  const ivs = goals.ivs?.length ?? 0;
  const wishes = (holder: HeldItem | undefined, own: boolean) =>
    [ivs > 0 && b.needsIvs(ivs), holder?.reason === 'nature' && NATURES[goals.nature!].name, own && goals.hidden && plan.hidden && b.parts.hidden].filter((x): x is string => Boolean(x));

  const parent = (sprite: string, name: string, item: HeldItem | undefined, own: boolean) => (
    <div className="flex min-w-0 flex-1 flex-col items-center rounded-xl bg-slate-800/80 px-2 py-3 text-center">
      <BigSprite key={sprite} src={sprite} className="h-16 w-16" />
      <p className="mt-2 max-w-full break-words text-sm font-bold leading-tight text-white">{name}</p>
      {wishes(item, own).map((wish) => (
        <p key={wish} className="mt-0.5 text-[13px] font-semibold leading-tight text-orange-200">
          {wish}
        </p>
      ))}
      {item && (
        <div className="mt-auto w-full pt-2">
          <div className="flex flex-col items-center gap-0.5 rounded-lg bg-slate-950/60 px-1 py-1.5">
            <ItemIcon id={item.item} className="h-8 w-8" />
            <p className="max-w-full break-words text-[13px] font-bold leading-tight text-amber-200">{b.holds(data.items[item.item].name)}</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div aria-live="polite">
        {chance < 1 ? (
          <>
            <p className="text-sm font-semibold text-slate-200">{b.average}</p>
            <p className="text-4xl font-extrabold leading-tight tabular-nums text-orange-200">{b.eggs(count(eggs))}</p>
            <dl className="mt-2 grid grid-cols-2 gap-2">
              {[
                [b.chance, formatShare(chance)],
                [b.most, b.eggs(count(triesFor(chance, 0.9)))],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-slate-800/80 px-3 py-2">
                  <dt className="text-xs text-slate-300">{label}</dt>
                  <dd className="text-lg font-bold tabular-nums text-white">{value}</dd>
                </div>
              ))}
            </dl>
            {parts.length > 1 && (
              <ul className="mt-3 flex flex-col gap-1">
                {parts.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2 text-sm text-slate-200">
                    {b.parts[p.id]}
                    <span className="font-bold tabular-nums">{formatShare(p.chance)}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-sm text-slate-300">{b.waiting(b.time(hours))}</p>
          </>
        ) : (
          <>
            <p className="text-2xl font-extrabold leading-tight text-orange-200">{goals.nature || goals.moves || goals.ivs ? b.everyEggGoal : b.everyEgg}</p>
            {!goals.nature && !goals.moves && <p className="mt-1 text-sm text-slate-300">{b.everyEggHint}</p>}
          </>
        )}
      </div>
      <h3 className="mb-2 mt-4 border-t border-slate-800 pt-3 text-sm font-bold text-white">{b.pairTitle}</h3>
      <div className="flex items-stretch gap-1.5">
        {parent(main.form.sprite ?? byDex.get(main.dex)?.sprite ?? '', nameOf(main.dex, main.form.label), mainItem, true)}
        <Heart aria-hidden className="h-5 w-5 shrink-0 self-center fill-orange-300 text-orange-300" />
        {parent(ditto.sprite, ditto.name, dittoItem, false)}
      </div>
    </>
  );
};
