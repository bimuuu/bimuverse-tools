import React, { useState } from 'react';
import { Bone, ChevronDown, Cpu, Crown, Egg, Route, Star, Utensils, type LucideIcon } from 'lucide-react';
import type { Language, LegendaryData, LegendaryEntry, ShinyData, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { AGAIN_STYLES } from '../../utils/legendary';
import { triesFor, type ShinyMethod, type ShinyMethodId } from '../../utils/shiny';
import { formatShare } from '../../utils/spawnFood';
import { ItemLine } from '../food/FoodCard';
import { ItemIcon } from '../items/ItemIcon';
import { Panel } from '../Panel';

interface ShinyMethodCardProps {
  data: ShinyData;
  method: ShinyMethod;
  /** The Pokémon this way gives. */
  gives: SpawnEntry;
  wanted: SpawnEntry;
  guide?: LegendaryEntry;
  legendary: LegendaryData | null;
  best?: boolean;
  onOpenLegendary: (dexId: number) => void;
  onOpenFood: (dexId: number) => void;
  onOpenBreeding: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

/** For ways without a dish of their own. */
const ICONS: Partial<Record<ShinyMethodId, LucideIcon>> = { sure: Star, altar: Crown, fossil: Bone, porygon: Cpu, breed: Egg };

const oneIn = (chance: number) => Math.round(1 / chance).toLocaleString('en');

export const ShinyMethodCard: React.FC<ShinyMethodCardProps> = ({ data, method, gives, wanted, guide, legendary, best = false, onOpenLegendary, onOpenFood, onOpenBreeding, lang, t }) => {
  const [open, setOpen] = useState(best);
  const s = t.shiny;
  const { id, chance, rows } = method;
  const name = (item: string) => data.items[item].name;
  const { meal, snack, egg } = data;
  const certain = chance === 1;
  const food = id === 'meal' || id === 'snack' || id === 'bait';
  const dish = id === 'meal' ? meal.item : id === 'snack' ? snack.item : id === 'bait' ? snack.bait : undefined;

  const Icon = ICONS[id] ?? Star;

  const steps: string[] = {
    sure: () =>
      guide?.shinyItem && legendary
        ? [t.legendary.shinyText(legendary.items[guide.shinyItem[0]].en, legendary.items[guide.shinyItem[1]].en)]
        : [s.steps.gift],
    altar: () => (guide?.again ? [] : [s.steps.altar]),
    meal: () => [s.steps.meal(name(meal.item), name(meal.nugget), meal.slots), s.steps.mealTime(meal.seconds / 60, meal.distance), s.steps.mealMix],
    snack: () => [s.steps.snack(name(snack.item), snack.slots), s.steps.snackSpawns(snack.spawns), s.steps.starf],
    bait: () => [s.steps.bait(name(snack.bait), snack.slots), s.steps.starf],
    fossil: () => [s.steps.fossil(data.fossils[method.dexId].map(name).join(' + ')), s.steps.machine],
    porygon: () => [s.steps.porygon(name(data.disc[0])), ...(wanted.dexId === 474 ? [s.steps.porygonZ(name(data.disc[1]))] : [])],
    breed: () => [s.steps.breed, s.steps.breedForeign, s.steps.breedTime(...egg.minutes)],
  }[id]();

  return (
    <Panel as="article" border={best ? 'border border-yellow-300/50' : undefined} className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-yellow-300/15">
          {dish ? <ItemIcon id={dish} className="h-11 w-11" /> : <Icon className="h-7 w-7 text-yellow-200" />}
        </span>
        <div className="min-w-0 flex-1">
          {best && <span className="mb-1.5 inline-block rounded-lg bg-yellow-300 px-2 py-0.5 text-xs font-semibold text-slate-950">{s.best}</span>}
          <h3 className="text-base font-bold leading-snug text-white">{s.methods[id].name}</h3>
          {s.methods[id].per && <p className="mt-0.5 text-xs text-slate-400">{s.methods[id].per}</p>}
        </div>
        <div className="shrink-0 text-right">
          <p className="text-2xl font-extrabold leading-none text-yellow-200">{certain ? s.certain : s.oneIn(oneIn(chance))}</p>
          {!certain && <p className="mt-1 text-xs font-semibold text-slate-300">{formatShare(chance)}</p>}
        </div>
      </div>

      {(!certain || gives !== wanted) && (
        <div className="space-y-1 text-xs text-slate-400">
          {!certain && <p>{s.tries(triesFor(chance, 0.5).toLocaleString('en'), triesFor(chance, 0.9).toLocaleString('en'))}</p>}
          {gives !== wanted && <p className="font-medium text-sky-200">{s.evolve(gives.name)}</p>}
        </div>
      )}
      {id === 'altar' && guide?.again && (
        <div className="text-sm text-slate-300">
          <span className={`inline-block rounded-lg border px-2 py-0.5 text-xs font-semibold ${AGAIN_STYLES[guide.again.kind]}`}>{s.again[guide.again.kind].label}</span>
          <p className="mt-1.5">{guide.again[lang]}</p>
        </div>
      )}

      {steps.length > 0 && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex min-h-9 items-center justify-between rounded-xl border border-slate-700/80 bg-slate-800/50 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
        >
          {s.how}
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      )}
      {open && steps.length > 0 && (
        <div className={best && rows ? 'grid gap-3 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-5' : 'flex flex-col gap-3'}>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-300">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
          {dish && (
            <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-3 text-xs leading-relaxed">
              <p className="font-bold text-white">{name(dish)}</p>
              <ul className="mt-1.5">
                {data.items[dish].recipe?.map(([part, n]) => <ItemLine key={part} data={data} id={part} count={n} lang={lang} />)}
              </ul>
              {data.items[dish].makes && <p className="mt-1.5 text-slate-400">{t.food.makes(data.items[dish].makes!)}</p>}
            </div>
          )}
          {rows && (
            <table className="h-fit w-full text-left text-xs">
              <caption className="mb-1 text-left font-semibold text-slate-400">{s.compare}</caption>
              <tbody>
                {rows.map((row) => (
                  <tr key={(row.item?.[0] ?? '') + row.text?.join()} className={`border-t border-slate-800 ${row.main ? 'text-yellow-100' : 'text-slate-300'}`}>
                    <th scope="row" className="py-1.5 pr-2 font-medium">
                      {row.item ? `${name(row.item[0])} ×${row.item[1]}` : row.text!.map((key) => s.rows[key]).join(' + ')}
                    </th>
                    <td className="whitespace-nowrap py-1.5 text-right font-semibold">{s.oneIn(oneIn(row.chance))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
      {(food || guide) && (
        <button
          type="button"
          onClick={() => (food ? onOpenFood(method.dexId) : onOpenLegendary(method.dexId))}
          className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold cursor-pointer ${best ? 'sm:w-fit sm:px-5' : ''} ${
            food ? 'border-pink-400/50 bg-pink-400/15 text-pink-100 hover:bg-pink-400/25' : 'border-fuchsia-400/50 bg-fuchsia-400/15 text-fuchsia-100 hover:bg-fuchsia-400/25'
          }`}
        >
          {food ? <Utensils className="h-3.5 w-3.5" /> : <Route className="h-3.5 w-3.5" />}
          {food ? s.findFood : t.legendary.open}
        </button>
      )}
      {id === 'breed' && (
        <button
          type="button"
          onClick={() => onOpenBreeding(wanted.dexId!)}
          className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-xl border border-orange-400/50 bg-orange-400/15 px-3 text-xs font-semibold text-orange-100 hover:bg-orange-400/25 cursor-pointer ${best ? 'sm:w-fit sm:px-5' : ''}`}
        >
          <Egg className="h-3.5 w-3.5" />
          {t.breeding.open}
        </button>
      )}
    </Panel>
  );
};
