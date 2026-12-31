import React, { useContext } from 'react';
import { ArrowRight, ChevronDown, Dumbbell } from 'lucide-react';
import type { BaseStats, BattleData, BuildsData, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { Build, PlannedMove } from '../../utils/buildAdvisor';
import { NATURES } from '../../utils/damage';
import { formatBattleTermName, getThaiEffect } from '../../utils/battleTerms';
import { OpenItemContext } from '../../utils/openItem';
import { getMint } from '../../utils/upgrade';
import { ItemIcon } from '../items/ItemIcon';
import { OpenItemButton } from '../items/OpenItemButton';
import { PriorityBadge } from '../moves/PriorityBadge';
import { TypeBadge } from '../TypeBadge';

interface BuildCardProps {
  build: Build;
  level: number;
  battle: BattleData;
  data: BuildsData;
  onTrain: () => void;
  lang: Language;
  t: Translations;
}

const STAT_ORDER: (keyof BaseStats)[] = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
const MAX_COVERS = 3;

const isZCrystal = (id: string) => id.endsWith('iumz');
const isMegaStone = (id: string) => /ite[xyz]?$/.test(id) && id !== 'eviolite';

const Section: React.FC<{ title: string; note?: string; children: React.ReactNode }> = ({ title, note, children }) => (
  <section>
    <h3 className="mb-2 flex flex-wrap items-baseline gap-x-2 text-sm font-semibold text-slate-200">
      {title}
      {note && <span className="text-xs font-normal text-slate-400">{note}</span>}
    </h3>
    {children}
  </section>
);

export const BuildCard: React.FC<BuildCardProps> = ({ build, level, battle, data, onTrain, lang, t }) => {
  const openItem = useContext(OpenItemContext);
  const nature = NATURES[build.nature.toLowerCase()];
  const [mainItem, ...otherItems] = build.items;

  const moveReason = (move: PlannedMove) => {
    if (move.kind) return t.builds.kinds[move.kind];
    const covers = move.covers.length
      ? t.builds.covers(move.covers.slice(0, MAX_COVERS).map((x) => t.typeNames[x]).join(', '))
      : '';
    return [move.stab ? t.builds.stabMove : '', covers].filter(Boolean).join(' · ') || t.builds.neutralMove;
  };
  const itemNote = (id: string) =>
    isMegaStone(id) ? t.builds.megaNote : isZCrystal(id) ? t.builds.zNote : (lang === 'th' && getThaiEffect('item', id)) || data.items[id]?.desc;

  const itemRow = (id: string, main: boolean) => (
    <li
      key={id}
      className={`rounded-xl border px-3 py-2 ${main ? 'border-teal-500/40 bg-teal-500/5' : 'border-slate-800 bg-slate-950/50'}`}
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <ItemIcon id={id} />
        <span className={`text-sm font-semibold ${main ? 'text-teal-100' : 'text-amber-200'}`}>{data.items[id]?.name ?? id}</span>
        {main && (
          <span className="rounded bg-teal-400 px-1.5 text-[12px] font-bold text-slate-950">{t.builds.mainItem}</span>
        )}
        <span className="text-[12px] text-slate-400">
          {data.items[id]?.sources.map((s) => t.builds.itemSources[s]).join(' · ')}
        </span>
      </div>
      {itemNote(id) && <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{itemNote(id)}</p>}
      {data.items[id] && <OpenItemButton id={id} t={t} />}
    </li>
  );

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Section title={t.builds.moves}>
        <ul className="flex flex-col gap-2">
          {build.moves.map((move) => {
            const info = battle.moves[move.id];
            const { source, level: at } = move.origin;
            return (
              <li key={move.id} className="rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-sm font-semibold text-white">{info.name}</span>
                    <TypeBadge type={move.type} label={t.typeNames[move.type]} />
                    <span className="text-[12px] text-slate-400">{t.moveCategories[info.category]}</span>
                    <PriorityBadge priority={info.priority} t={t} />
                  </span>
                  <span className="shrink-0 rounded border border-slate-700 px-1.5 py-0.5 text-[12px] font-semibold text-slate-300">
                    {source === 'level' ? t.moveLevel(at ?? 1) : t.moveSources[source]}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-300">{moveReason(move)}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                  {info.power ? `${t.movePower} ${info.power} · ` : ''}
                  {(lang === 'th' && getThaiEffect('move', move.id)) || info.desc}
                </p>
              </li>
            );
          })}
        </ul>
      </Section>

      <div className="flex flex-col gap-5">
        {mainItem && (
          <Section title={t.builds.items}>
            <ul className="flex flex-col gap-2">
              {itemRow(mainItem, true)}
            </ul>
            {otherItems.length > 0 && (
              <details className="group mt-2">
                <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-slate-200 hover:text-white [&::-webkit-details-marker]:hidden">
                  {t.builds.otherItems} ({otherItems.length})
                  <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                </summary>
                <ul className="mt-1 flex flex-col gap-2">{otherItems.map((id) => itemRow(id, false))}</ul>
              </details>
            )}
          </Section>
        )}

        <Section title={t.builds.evs} note={t.builds.plans[build.plan]}>
          <dl className="mb-2 grid grid-cols-1 gap-x-4 gap-y-1 text-sm">
            <div className="flex gap-2">
              <dt className="w-20 shrink-0 text-slate-400">{t.builds.nature}</dt>
              <dd className="font-semibold text-white">
                {build.nature}{' '}
                <span className="font-normal">
                  {nature.up && nature.down ? (
                    <>
                      <span className="text-emerald-400">+{t.statLabels[nature.up]}</span>{' '}
                      <span className="text-rose-400">−{t.statLabels[nature.down]}</span>
                    </>
                  ) : (
                    <span className="text-slate-400">{t.builds.natureNeutral}</span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => openItem(getMint(nature))}
                  className="mt-1.5 mb-1 flex min-h-11 items-center gap-2 rounded-xl border border-emerald-400/60 bg-emerald-500/15 px-3 py-1 text-left text-sm font-bold text-white hover:border-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                >
                  <ItemIcon id={getMint(nature)} className="h-7 w-7" />
                  {t.builds.natureMint(nature.up ? nature.name : 'Serious')}
                  <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-emerald-300" />
                </button>
              </dd>
            </div>
            {build.ability && (
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 text-slate-400">{t.builds.ability}</dt>
                <dd className="min-w-0 font-semibold text-sky-200">
                  {battle.abilities[build.ability.id]?.name ?? formatBattleTermName('ability', build.ability.id)}
                  {build.ability.hidden && <span className="ml-1.5 text-[12px] font-normal text-slate-400">({t.hiddenAbility})</span>}
                  <span className="block text-xs font-normal leading-relaxed text-slate-400">
                    {(lang === 'th' && getThaiEffect('ability', build.ability.id)) || battle.abilities[build.ability.id]?.desc}
                  </span>
                </dd>
              </div>
            )}
            {build.tera && (
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 text-slate-400">{t.builds.tera}</dt>
                <dd>
                  <TypeBadge type={build.tera} label={t.typeNames[build.tera]} />
                </dd>
              </div>
            )}
          </dl>
          <p className="mb-1.5 text-xs text-slate-400">{t.builds.statsAt(level)}</p>
          <dl className="grid grid-cols-3 gap-1 sm:grid-cols-6 text-center">
            {STAT_ORDER.map((key) => {
              const ev = build.evs[key];
              return (
                <div key={key} className={`rounded-lg border px-0.5 py-1.5 ${ev ? 'border-teal-500/40 bg-teal-500/5' : 'border-slate-800 bg-slate-950/50'}`}>
                  <dt className="text-[12px] text-slate-400">{t.statLabels[key]}</dt>
                  <dd className="font-mono text-sm font-bold text-white">
                    {build.stats[key]}
                    <span className={`block text-[12px] font-semibold ${ev ? 'text-teal-300' : 'text-slate-500'}`}>{ev ? `+${ev}` : '–'}</span>
                  </dd>
                </div>
              );
            })}
          </dl>
          <button
            type="button"
            onClick={onTrain}
            className="mt-2.5 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/50 px-3 py-1 text-xs font-semibold text-slate-200 hover:border-purple-400/60 hover:text-white cursor-pointer"
          >
            <Dumbbell className="h-3.5 w-3.5 text-purple-300" />
            {t.training.trainThis}
          </button>
        </Section>
      </div>
    </div>
  );
};
