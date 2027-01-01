import React from 'react';
import { ArrowRight, Egg, Info, Route, Utensils, type LucideIcon } from 'lucide-react';
import type { Language, LegendaryData, LegendaryEntry, ShinyData, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { AGAIN_ACCENTS } from '../../utils/legendary';
import { getDish, oneIn, triesFor, type ShinyMethod, type ShinyMethodId } from '../../utils/shiny';
import { formatShare, formatTimes } from '../../utils/spawnFood';
import { ACCENTS } from '../accents';
import { BigSprite } from '../BigSprite';
import { SHINY_LOOKS } from '../cardLooks';
import { IngredientTiles } from '../items/IngredientTiles';
import { ItemIcon } from '../items/ItemIcon';
import { getShinySprite } from '../pokemon/ExampleCards';

interface ShinyMethodCardProps {
  data: ShinyData;
  method: ShinyMethod;
  /** The Pokémon this way gives. */
  gives: SpawnEntry;
  wanted: SpawnEntry;
  guide?: LegendaryEntry;
  legendary: LegendaryData;
  best: boolean;
  onOpenLegendary: (dexId: number) => void;
  onOpenFood: (dexId: number) => void;
  onOpenBreeding: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

type Guide = [steps: string[], tips: string[], parts?: [id: string, count: number][]];

const Heading: React.FC<{ children: React.ReactNode }> = ({ children }) => <h3 className="mb-2 text-base font-bold text-white">{children}</h3>;

const LinkButton: React.FC<{ icon: LucideIcon; onClick: () => void; children: React.ReactNode }> = ({ icon: Icon, onClick, children }) => (
  <button type="button" onClick={onClick} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-yellow-300 px-5 text-sm font-bold text-slate-950 hover:bg-yellow-200 cursor-pointer sm:w-fit">
    <Icon aria-hidden className="h-5 w-5 shrink-0" />
    {children}
  </button>
);

/** One way to a shiny in full: its chance, how often to try, what to do and what raises it further. */
export const ShinyMethodCard: React.FC<ShinyMethodCardProps> = ({ data, method, gives, wanted, guide, legendary, best, onOpenLegendary, onOpenFood, onOpenBreeding, lang, t }) => {
  const s = t.shiny;
  const { id, chance, rows } = method;
  const { meal, snack, egg } = data;
  const name = (item: string) => data.items[item].name;
  const certain = chance === 1;
  const dish = getDish(data, id);
  const seasoning = rows?.find((r) => r.main)?.item;
  const { icon: Icon, band, frame, tile, mark } = SHINY_LOOKS[id];

  const guides: Record<ShinyMethodId, () => Guide> = {
    sure: () => [[guide?.shinyItem ? t.legendary.shinyText(legendary.items[guide.shinyItem[0]].en, legendary.items[guide.shinyItem[1]].en) : s.steps.gift], []],
    altar: () => [guide?.again ? [guide.again[lang]] : [], [s.steps.altar]],
    meal: () => [[s.steps.meal(name(meal.item), name(meal.nugget), meal.slots)], [s.steps.mealTime(meal.seconds / 60, meal.distance), s.steps.mealMix]],
    snack: () => [[s.steps.snack(name(snack.item), snack.slots)], [s.steps.snackSpawns(snack.spawns), s.steps.starf]],
    bait: () => [[s.steps.bait(name(snack.bait), snack.slots)], [s.steps.starf]],
    fossil: () => {
      const fossils = data.fossils[method.dexId];
      return [[s.steps.fossil(fossils.map(name).join(' + ')), s.steps.machine], [], fossils.map((f) => [f, 1])];
    },
    porygon: () => {
      const discs = wanted.dexId === 474 ? data.disc : data.disc.slice(0, 1);
      return [[s.steps.porygon(name(data.disc[0])), ...(discs.length > 1 ? [s.steps.porygonZ(name(data.disc[1]))] : [])], [], discs.map((d) => [d, 1])];
    },
    breed: () => [[s.steps.breed, s.steps.breedForeign], [s.steps.breedTime(...egg.minutes)]],
  };
  const [steps, tips, parts] = guides[id]();

  return (
    <article aria-label={s.methods[id].name} className={`overflow-hidden rounded-2xl border-2 bg-slate-900 shadow-lg ${frame.split(' ')[0]}`}>
      <div className={`relative flex flex-wrap items-center gap-x-4 gap-y-3 overflow-hidden bg-gradient-to-r p-3.5 sm:p-5 ${band}`}>
        <Icon aria-hidden className={`absolute -bottom-8 -right-4 h-36 w-36 opacity-15 ${mark}`} />
        <span className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-950/50 sm:h-20 sm:w-20">
          {dish ? (
            <ItemIcon id={dish} className="h-12 w-12 sm:h-16 sm:w-16" />
          ) : (
            <span className={`flex h-12 w-12 items-center justify-center rounded-lg text-slate-950 ${tile}`}>
              <Icon aria-hidden className="h-7 w-7" />
            </span>
          )}
        </span>
        <div className="relative min-w-0 flex-1 basis-44">
          {best && <span className="mb-1.5 inline-block rounded-md bg-yellow-300 px-2 py-0.5 text-xs font-bold text-slate-950">{s.best}</span>}
          <h2 className="text-lg font-extrabold leading-tight text-white sm:text-xl">{s.methods[id].name}</h2>
          {s.methods[id].per && <p className="mt-1 text-sm text-slate-100">{s.methods[id].per}</p>}
        </div>
        <div className="relative w-full rounded-xl bg-slate-950/85 px-4 py-2.5 text-center sm:w-auto">
          <p className="text-4xl font-extrabold leading-none tabular-nums text-yellow-200 sm:text-5xl">{certain ? s.certain : s.oneIn(oneIn(chance))}</p>
          {!certain && (
            <p className="mt-1.5 text-sm font-semibold text-white">
              {formatShare(chance)} · <span className="text-emerald-300">{s.times(formatTimes(chance * data.rate))}</span>
            </p>
          )}
        </div>
      </div>

      <div className={`grid gap-5 p-3.5 sm:p-5 ${certain ? '' : 'lg:grid-cols-[3fr_2fr] lg:gap-8'}`}>
        <div className="flex min-w-0 flex-col gap-4">
          {gives !== wanted && (
            <div className="flex items-center gap-2 rounded-xl bg-sky-300/15 px-3 py-2">
              <BigSprite src={getShinySprite(gives.dexId!)} className="h-12 w-12 shrink-0" />
              <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-sky-200" />
              <BigSprite src={getShinySprite(wanted.dexId!)} className="h-12 w-12 shrink-0" />
              <p className="ml-1 min-w-0 text-sm font-bold text-sky-100">{s.evolve(gives.name)}</p>
            </div>
          )}
          <div>
            <Heading>{s.how}</Heading>
            {id === 'altar' && guide?.again && (
              <span className={`mb-2 inline-block rounded-md px-2 py-0.5 text-sm font-bold text-slate-950 ${ACCENTS[AGAIN_ACCENTS[guide.again.kind]].active}`}>{s.again[guide.again.kind].label}</span>
            )}
            <ol className="flex flex-col gap-2.5">
              {steps.map((step, i) => (
                <li key={step} className="flex items-start gap-2.5 text-base font-semibold leading-relaxed text-white">
                  {steps.length > 1 && <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-yellow-300 text-sm font-extrabold text-slate-950">{i + 1}</span>}
                  <span className="min-w-0">{step}</span>
                </li>
              ))}
            </ol>
            {tips.length > 0 && (
              <ul className="mt-3 flex flex-col gap-2">
                {tips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2 text-sm leading-relaxed text-slate-200">
                    <Info aria-hidden className="mt-1 h-4 w-4 shrink-0 text-yellow-300" />
                    <span className="min-w-0">{tip}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {parts && <IngredientTiles items={data.items} parts={parts} lang={lang} t={t} />}
          {dish && (
            <>
              <div>
                <Heading>{name(dish)}</Heading>
                <p className="mb-2 text-sm text-slate-300">
                  {t.food.inPot}
                  {data.items[dish].makes && ` · ${t.food.makes(data.items[dish].makes!)}`}
                </p>
                <IngredientTiles items={data.items} parts={data.items[dish].recipe ?? []} lang={lang} t={t} />
              </div>
              {seasoning && (
                <div>
                  <p className="mb-2 text-sm font-bold text-pink-200">{t.food.seasoningSlots}</p>
                  <IngredientTiles items={data.items} parts={[seasoning]} accent lang={lang} t={t} />
                </div>
              )}
            </>
          )}
        </div>

        {!certain && (
          <div className="flex min-w-0 flex-col gap-5">
            <div>
              <Heading>{s.triesTitle}</Heading>
              <dl className="grid grid-cols-2 gap-2">
                {[0.5, 0.9].map((share) => (
                  <div key={share} className="flex flex-col-reverse justify-end rounded-xl bg-slate-800/80 px-2 py-3 text-center">
                    <dt className="mt-1 text-[13px] leading-snug text-slate-200">{s.triesFor(formatShare(share))}</dt>
                    <dd className="text-2xl font-extrabold leading-tight tabular-nums text-white">{s.tries(triesFor(chance, share).toLocaleString('en'))}</dd>
                  </div>
                ))}
              </dl>
            </div>
            {rows && (
              <div>
                <Heading>{s.compare}</Heading>
                <ul className="flex flex-col gap-1.5">
                  {rows.map((row) => (
                    <li key={(row.item?.[0] ?? '') + row.text?.join()} className={`flex min-h-12 items-center gap-2.5 rounded-xl px-3 py-2 ${row.main ? 'bg-yellow-300/20' : 'bg-slate-800/80'}`}>
                      {row.item && <ItemIcon id={row.item[0]} className="h-9 w-9" />}
                      <span className="min-w-0 flex-1 text-sm font-semibold leading-snug text-white">
                        {row.item ? `${name(row.item[0])} ×${row.item[1]}` : row.text!.map((key) => s.rows[key]).join(' + ')}
                        {row.main && <span className="block text-xs font-bold text-yellow-200">{s.shownAbove}</span>}
                      </span>
                      <span className="shrink-0 text-lg font-extrabold tabular-nums text-white">{s.oneIn(oneIn(row.chance))}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {(dish || guide || id === 'breed') && (
        <div className="px-3.5 pb-3.5 sm:px-5 sm:pb-5">
          {id === 'breed' ? (
            <LinkButton icon={Egg} onClick={() => onOpenBreeding(wanted.dexId!)}>
              {t.breeding.open}
            </LinkButton>
          ) : (
            <LinkButton icon={dish ? Utensils : Route} onClick={() => (dish ? onOpenFood : onOpenLegendary)(method.dexId)}>
              {dish ? s.findFood : t.legendary.open}
            </LinkButton>
          )}
        </div>
      )}
    </article>
  );
};
