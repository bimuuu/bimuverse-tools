import React from 'react';
import { Gem, Heart, MapPin, Star } from 'lucide-react';
import type { BattleData, BreedingData, BreedingSelection, CandidateEntry, CandidatesData, Language, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getDonors, MIRROR_HERB, VOLT_TACKLE, type BreedingPlan, type GoalChances } from '../../utils/breeding';
import { NATURES } from '../../utils/damage';
import { getGemName } from '../../utils/moves';
import { formatShare } from '../../utils/spawnFood';
import { PokemonSprite } from '../TypeBadge';
import { BreedingItem } from './BreedingItem';

interface PlanStepsProps {
  data: BreedingData;
  candidates: CandidatesData;
  battle: BattleData;
  plan: BreedingPlan;
  goals: BreedingSelection;
  chances: GoalChances;
  byDex: Map<number | null, SpawnEntry>;
  nameOf: (dexId: number, form?: string) => string;
  onOpenSpawn: (name: string) => void;
  onOpenRaid: (dexId: number) => void;
  onOpenShiny: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const DONORS = 3;

const Step: React.FC<{ n: number; title: string; children: React.ReactNode }> = ({ n, title, children }) => (
  <li className="flex gap-3">
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-400 text-sm font-extrabold text-slate-950">{n}</span>
    <div className="min-w-0 flex-1 pt-0.5">
      <h3 className="text-sm font-bold text-white">{title}</h3>
      <div className="mt-1.5 space-y-2.5 text-sm leading-relaxed text-slate-300">{children}</div>
    </div>
  </li>
);

const LinkButton: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-semibold text-slate-200 hover:border-slate-500 hover:text-white cursor-pointer"
  >
    {children}
  </button>
);

export const PlanSteps: React.FC<PlanStepsProps> = ({ data, candidates, battle, plan, goals, chances, byDex, nameOf, onOpenSpawn, onOpenRaid, onOpenShiny, lang, t }) => {
  const b = t.breeding;
  const { entry, baby, parents } = plan;
  const nameOfEntry = (e: CandidateEntry) => nameOf(e.dex, e.form.label);
  const spriteOf = (e: CandidateEntry) => e.form.sprite ?? byDex.get(e.dex)?.sprite ?? '';
  const main = parents[0];
  const ditto = byDex.get(data.ditto.dex)!;
  const babyName = nameOf(baby.dex, baby.form);
  const evolves = baby.dex !== entry.dex;
  const copied = (goals.moves ?? []).filter((m) => m !== VOLT_TACKLE);
  const hidden = goals.hidden && plan.hidden;
  let step = 0;

  const parentBox = (sprite: string, title: string, note: string) => (
    <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/50 p-2">
      <PokemonSprite src={sprite} alt="" className="h-12 w-12 shrink-0" />
      <span className="min-w-0">
        <span className="block text-sm font-bold leading-tight text-white">{title}</span>
        <span className="mt-0.5 block text-xs leading-snug text-slate-400">{note}</span>
      </span>
    </div>
  );

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
      <h2 className="text-base font-bold text-white">{b.planTitle}</h2>
      <ol className="mt-3 space-y-5">
        <Step n={++step} title={b.pairTitle}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
            {parentBox(
              spriteOf(main),
              nameOfEntry(main),
              parents.length > 1 ? b.orAny(parents.slice(1).map(nameOfEntry).join(', ')) : b.anyGender,
            )}
            <Heart className="mx-auto h-4 w-4 shrink-0 self-center text-orange-300" aria-hidden />
            {parentBox(ditto.sprite, ditto.name, plan.dittoOnly ? b.dittoOnly : b.orPartner)}
          </div>
          <p className="text-xs text-slate-400">{b.dittoHint(data.ditto.raid)}</p>
          <div className="flex flex-wrap gap-2">
            <LinkButton onClick={() => onOpenSpawn(ditto.name)}>
              <MapPin className="h-3.5 w-3.5" />
              {b.dittoSpawn}
            </LinkButton>
            {data.ditto.raid && (
              <LinkButton onClick={() => onOpenRaid(data.ditto.dex)}>
                <Gem className="h-3.5 w-3.5" />
                {b.dittoRaid(data.ditto.raid[0])}
              </LinkButton>
            )}
          </div>
        </Step>

        {(chances.held.length > 0 || hidden || goals.shiny) && (
          <Step n={++step} title={b.prepareTitle}>
            {goals.ivs?.length ? <p>{b.needIvs(goals.ivs.map((k) => t.statLabels[k]).join(', '))}</p> : null}
            {hidden && (
              <div>
                <p>{b.needHidden(battle.abilities[hidden.id]?.name ?? hidden.id, formatShare(hidden.fromHidden))}</p>
                <p className="text-xs text-slate-400">{b.needHiddenElse(formatShare(hidden.fromNormal))}</p>
              </div>
            )}
            {goals.shiny && (
              <>
                <p>{goals.foreign ? b.needForeign : b.needShiny}</p>
                <LinkButton onClick={() => onOpenShiny(entry.dex)}>
                  <Star className="h-3.5 w-3.5" />
                  {b.shinyPage}
                </LinkButton>
              </>
            )}
            {chances.held.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-semibold text-slate-400">{b.heldTitle}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {chances.held.map((h) => (
                    <BreedingItem
                      key={h.item}
                      data={data}
                      id={h.item}
                      text={
                        h.reason === 'nature'
                          ? b.held.nature(NATURES[goals.nature!].name)
                          : h.reason === 'power'
                            ? b.held.power(t.statLabels[h.stat!])
                            : b.held[h.reason]
                      }
                      nameOf={nameOf}
                      lang={lang}
                      t={t}
                    />
                  ))}
                </div>
              </div>
            )}
          </Step>
        )}

        <Step n={++step} title={b.eggTitle}>
          <ul className="list-disc space-y-1 pl-5">
            <li>{b.eggStart}</li>
            <li>{b.eggTime(...data.minutes, data.eggs)}</li>
            {plan.otherEgg && <li>{b.eggOther(nameOf(plan.otherEgg))}</li>}
          </ul>
          <BreedingItem data={data} id="cobblemon:pasture" nameOf={nameOf} lang={lang} t={t} />
        </Step>

        <Step n={++step} title={b.hatchTitle}>
          <ul className="list-disc space-y-1 pl-5">
            <li>{b.hatchTime(plan.hatchMinutes)}</li>
            <li>{b.hatchFast}</li>
            {evolves && <li>{b.hatchEvolve(babyName, nameOfEntry(entry))}</li>}
          </ul>
        </Step>

        {copied.length > 0 && (
          <Step n={++step} title={b.moveTitle}>
            <p>{b.moveHow(babyName, data.mirrorSeconds)}</p>
            <ul className="space-y-1.5">
              {copied.map((id) => {
                const donors = getDonors(candidates, id, DONORS);
                return (
                  <li key={id} className="rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2">
                    <span className="font-semibold text-white">{battle.moves[id]?.name ?? id}</span>
                    <span className="block text-xs text-slate-400">
                      {donors.length
                        ? b.moveFrom(donors.map((d) => `${nameOfEntry(d.entry)} (${d.way.source === 'level' ? t.moveLevel(d.way.level!) : t.moveSources[d.way.source]})`).join(', '))
                        : b.moveFromNone}
                    </span>
                    {data.breeder[id] && <span className="mt-1 block text-xs text-orange-200">{b.moveBuy(...data.breeder[id], getGemName(battle.moves[id].type))}</span>}
                  </li>
                );
              })}
            </ul>
            <BreedingItem data={data} id={MIRROR_HERB} text={b.held.mirror} nameOf={nameOf} lang={lang} t={t} />
            {!plan.dittoOnly && <p className="text-xs text-slate-400">{b.moveOr}</p>}
          </Step>
        )}
      </ol>
    </section>
  );
};
