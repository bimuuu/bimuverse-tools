import React, { useContext } from 'react';
import { Backpack, ChevronRight, Clock, Egg, Gem, Heart, MapPin, ScrollText, Star, type LucideIcon } from 'lucide-react';
import type { BattleData, BreedingData, BreedingSelection, CandidateEntry, CandidatesData, Language, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getDonors, MIRROR_HERB, VOLT_TACKLE, type BreedingPlan, type GoalChances } from '../../utils/breeding';
import { NATURES } from '../../utils/damage';
import { getGemName } from '../../utils/moves';
import { formatShare } from '../../utils/spawnFood';
import { OpenItemContext } from '../../utils/openItem';
import { BigSprite } from '../BigSprite';
import { ItemIcon } from '../items/ItemIcon';

interface PlanStepsProps {
  data: BreedingData;
  candidates: CandidatesData;
  battle: BattleData;
  plan: BreedingPlan;
  goals: BreedingSelection;
  chances: GoalChances;
  byDex: Map<number, SpawnEntry>;
  nameOf: (dexId: number, form?: string) => string;
  onOpenSpawn: (name: string) => void;
  onOpenRaid: (dexId: number) => void;
  onOpenShiny: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const DONORS = 3;

const Step: React.FC<{ n: number; icon: LucideIcon; title: string; children: React.ReactNode }> = ({ n, icon: Icon, title, children }) => (
  <li className="flex flex-col rounded-2xl border-2 border-slate-700 bg-slate-900 p-3 sm:p-4 md:last:odd:col-span-2">
    <h3 className="flex items-center gap-2.5 text-base font-bold leading-tight text-white">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-300 text-lg font-extrabold text-slate-950">{n}</span>
      <span className="min-w-0 flex-1">{title}</span>
      <Icon aria-hidden className="h-6 w-6 shrink-0 text-orange-300" />
    </h3>
    <div className="mt-3 flex flex-1 flex-col gap-2.5 text-sm leading-relaxed text-slate-200">{children}</div>
  </li>
);

const LinkButton: React.FC<{ icon: LucideIcon; onClick: () => void; children: React.ReactNode }> = ({ icon: Icon, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-slate-700 bg-slate-800/80 px-3 text-left text-sm font-bold text-white hover:border-orange-300 cursor-pointer"
  >
    <Icon aria-hidden className="h-4.5 w-4.5 shrink-0 text-orange-300" />
    {children}
  </button>
);

export const PlanSteps: React.FC<PlanStepsProps> = ({ data, candidates, battle, plan, goals, chances, byDex, nameOf, onOpenSpawn, onOpenRaid, onOpenShiny, lang, t }) => {
  const b = t.breeding;
  const openItem = useContext(OpenItemContext);
  const { entry, baby, parents } = plan;
  const nameOfEntry = (e: CandidateEntry) => nameOf(e.dex, e.form.label);
  const spriteOf = (e: CandidateEntry) => e.form.sprite ?? byDex.get(e.dex)?.sprite ?? '';
  const ditto = byDex.get(data.ditto.dex)!;
  const babyName = nameOf(baby.dex, baby.form);
  const evolves = baby.dex !== entry.dex;
  const copied = (goals.moves ?? []).filter((m) => m !== VOLT_TACKLE);
  const hidden = goals.hidden && plan.hidden;
  let step = 0;

  const item = (id: string, text?: string) => (
    <button
      key={id}
      type="button"
      onClick={() => openItem(id)}
      title={t.items.open}
      className="flex w-full items-center gap-3 rounded-xl border-2 border-slate-700 bg-slate-800/80 p-2.5 text-left hover:border-amber-300 cursor-pointer"
    >
      <ItemIcon id={id} className="h-10 w-10" />
      <span className="min-w-0 flex-1">
        <span className="block font-bold leading-tight text-white">{data.items[id].name}</span>
        {lang === 'th' && data.items[id].th && <span className="block text-xs text-slate-300">{data.items[id].th}</span>}
        {text && <span className="mt-0.5 block text-[13px] leading-snug text-slate-200">{text}</span>}
      </span>
      <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-slate-400" />
    </button>
  );

  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-white">{b.planTitle}</h2>
      <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        <Step n={++step} icon={Heart} title={b.findPair}>
          <p>{(parents.length > 1 ? b.pairAny : b.pairOne)(parents.map(nameOfEntry).join(' / '))}</p>
          {plan.dittoOnly && <p>{b.dittoOnly}</p>}
          <p>{b.dittoHint(data.ditto.raid)}</p>
          <div className="flex flex-wrap gap-2">
            <LinkButton icon={MapPin} onClick={() => onOpenSpawn(ditto.name)}>
              {b.dittoSpawn}
            </LinkButton>
            {data.ditto.raid && (
              <LinkButton icon={Gem} onClick={() => onOpenRaid(data.ditto.dex)}>
                {b.dittoRaid(data.ditto.raid[0])}
              </LinkButton>
            )}
          </div>
        </Step>

        {(chances.held.length > 0 || hidden || goals.shiny) && (
          <Step n={++step} icon={Backpack} title={b.prepareTitle}>
            {chances.held.map((h) =>
              item(h.item, h.reason === 'nature' ? b.held.nature(NATURES[goals.nature!].name) : h.reason === 'power' ? b.held.power(t.training.stats[h.stat as keyof typeof t.training.stats]) : b.held[h.reason]),
            )}
            {goals.ivs?.length ? <p>{b.needIvs}</p> : null}
            {hidden && <p>{b.needHidden(battle.abilities[hidden.id]?.name ?? hidden.id, formatShare(hidden.fromHidden), formatShare(hidden.fromNormal))}</p>}
            {goals.shiny && (
              <>
                <p>{goals.foreign ? b.needForeign : b.needShiny}</p>
                <div>
                  <LinkButton icon={Star} onClick={() => onOpenShiny(entry.dex)}>
                    {b.shinyPage}
                  </LinkButton>
                </div>
              </>
            )}
          </Step>
        )}

        <Step n={++step} icon={Egg} title={b.eggTitle}>
          {item('cobblemon:pasture', b.eggStart)}
          <p>{b.eggTime(...data.minutes, data.eggs)}</p>
          {plan.otherEgg && <p>{b.eggOther(nameOf(plan.otherEgg))}</p>}
        </Step>

        <Step n={++step} icon={Clock} title={b.hatchTitle(plan.hatchMinutes)}>
          <p>{b.hatchTime}</p>
          <p>{b.hatchFast}</p>
          {evolves && <p>{b.hatchEvolve(babyName, nameOfEntry(entry))}</p>}
        </Step>

        {copied.length > 0 && (
          <Step n={++step} icon={ScrollText} title={b.moveTitle}>
            {item(MIRROR_HERB, b.held.mirror)}
            <p>{b.moveHow(babyName, data.mirrorSeconds)}</p>
            <ul className="flex flex-col gap-2">
              {copied.map((id) => {
                const donors = getDonors(candidates, id, DONORS);
                return (
                  <li key={id} className="rounded-xl bg-slate-800/80 p-2.5">
                    <p className="font-bold text-white">{b.moveFrom(battle.moves[id]?.name ?? id)}</p>
                    {donors.length ? (
                      <ul className="mt-1.5 grid grid-cols-1 gap-1.5 min-[480px]:grid-cols-3 md:grid-cols-1 xl:grid-cols-3">
                        {donors.map((d) => (
                          <li key={d.entry.dex}>
                            <button
                              type="button"
                              title={b.seeSpawn}
                              onClick={() => onOpenSpawn(byDex.get(d.entry.source)!.name)}
                              className="flex h-full w-full items-center gap-2 rounded-lg bg-slate-950/60 p-1.5 text-left hover:bg-slate-950 cursor-pointer"
                            >
                              <BigSprite src={spriteOf(d.entry)} className="h-10 w-10 shrink-0" />
                              <span className="min-w-0 leading-tight">
                                <span className="block break-words text-[13px] font-bold text-white">{nameOfEntry(d.entry)}</span>
                                <span className="text-xs text-slate-300">{d.way.source === 'level' ? t.moveLevel(d.way.level!) : t.moveSources[d.way.source]}</span>
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-0.5 text-[13px] text-slate-200">{b.moveFromNone}</p>
                    )}
                    {data.breeder[id] && <p className="mt-1.5 text-[13px] text-orange-200">{b.moveBuy(...data.breeder[id], getGemName(battle.moves[id].type))}</p>}
                  </li>
                );
              })}
            </ul>
            {!plan.dittoOnly && <p>{b.moveOr}</p>}
          </Step>
        )}
      </ol>
    </section>
  );
};
