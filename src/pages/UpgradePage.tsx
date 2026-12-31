import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronsUp, Dumbbell, Sparkles, type LucideIcon } from 'lucide-react';
import type { Language, PokemonType, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { STATS } from '../utils/breeding';
import { getItemWays } from '../utils/itemFinder';
import { OpenItemContext } from '../utils/openItem';
import { useFilter } from '../utils/pageFilters';
import { useItems } from '../utils/pokemonDetails';
import { ALL_TYPES } from '../utils/typeEffectiveness';
import { ABILITY_WISHES, getUpgrade, NATURE_STATS, UPGRADE_GOALS, type AbilityWish, type UpgradeGoal } from '../utils/upgrade';
import { ClearButton } from '../components/ClearButton';
import { ItemIcon } from '../components/items/ItemIcon';
import { OpenItemButton } from '../components/items/OpenItemButton';
import { WayDetails, type WayTexts } from '../components/items/WayDetails';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { TypeButtons } from '../components/TypeButtons';
import { GOAL_LOOKS } from '../components/upgrade/goalLooks';

interface UpgradePageProps {
  spawns: SpawnEntry[];
  /** Pokémon whose set led here. */
  setOf: string | null;
  onBackToSet: () => void;
  onOpenDrops: (id: string) => void;
  onOpenTraining: (view?: 'level') => void;
  /** Shows the Pokémon with a Gigantamax form. */
  onOpenGmax: () => void;
  lang: Language;
  t: Translations;
}

interface OptionsProps {
  title: string;
  options: { id: string; label: string; off?: boolean }[];
  value: string;
  onChange: (id: string) => void;
  className: string;
}

const Options: React.FC<OptionsProps> = ({ title, options, value, onChange, className }) => (
  <div>
    <h3 className="mb-2 text-sm font-bold text-white">{title}</h3>
    <div role="group" aria-label={title} className={`grid gap-2 ${className}`}>
      {options.map(({ id, label, off }) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          disabled={off}
          onClick={() => onChange(id)}
          className={`min-h-12 rounded-xl border-2 px-2 py-1.5 text-sm font-bold leading-tight ${
            value === id ? 'border-blue-300 bg-blue-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white enabled:hover:border-blue-300/70'
          } cursor-pointer disabled:cursor-not-allowed disabled:opacity-35`}
        >
          {label}
        </button>
      ))}
    </div>
  </div>
);

export const UpgradePage: React.FC<UpgradePageProps> = ({ spawns, setOf, onBackToSet, onOpenDrops, onOpenTraining, onOpenGmax, lang, t }) => {
  const x = t.upgrade;
  const items = useItems();
  const openItem = useContext(OpenItemContext);
  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId!, s])), [spawns]);
  const planRef = useRef<HTMLDivElement>(null);
  // The choices are made already: go straight to the answer, and show it above them.
  const [prefilled, setPrefilled] = useState(Boolean(setOf));
  useEffect(() => {
    if (prefilled) planRef.current?.scrollIntoView({ block: 'start' });
  }, []);

  const [goal, setGoal] = useFilter<UpgradeGoal>('upgrade', 'goal', UPGRADE_GOALS);
  const [up, setUp] = useFilter('upgrade', 'up', ['none', ...NATURE_STATS]);
  const [down, setDown] = useFilter('upgrade', 'down', NATURE_STATS);
  const [stat, setStat] = useFilter('upgrade', 'stat', STATS);
  const [zero, setZero] = useFilter('upgrade', 'iv', ['0']);
  const [wish, setWish] = useFilter<AbilityWish>('upgrade', 'ability', ABILITY_WISHES);
  const [type, setType] = useFilter<PokemonType | 'stellar'>('upgrade', 'type', [...ALL_TYPES, 'stellar']);
  const [who, setWho] = useFilter('upgrade', 'who', ['urshifu']);

  const choose = (next: UpgradeGoal | '') => {
    for (const reset of [setUp, setDown, setStat, setZero, setWish, setType, setWho]) reset('');
    setGoal(next);
    setPrefilled(false);
    if (next) requestAnimationFrame(() => planRef.current && planRef.current.getBoundingClientRect().top > window.innerHeight / 2 && planRef.current.scrollIntoView({ block: 'start' }));
  };
  const answer = getUpgrade({ goal, up, down, stat, zero: zero === '0', wish, type, urshifu: who === 'urshifu' });
  const texts: WayTexts | null = items.data && { data: items.data, pokemonOf: (dex) => byDex.get(dex), lang, t };
  const statName = (s: string) => t.training.stats[s as keyof typeof t.training.stats];
  const statOptions = NATURE_STATS.map((id) => ({ id: id as string, label: statName(id) }));

  const choices = () => {
    switch (goal) {
      case 'nature':
        return (
          <>
            <Options
              title={x.raise}
              options={[...statOptions, { id: 'none', label: x.neutral }]}
              value={up}
              onChange={(id) => {
                setUp(id as typeof up);
                if (id === down || id === 'none') setDown('');
              }}
              className="grid-cols-2 min-[400px]:grid-cols-3 sm:grid-cols-6"
            />
            {up && up !== 'none' && (
              <Options title={x.lower} options={statOptions.map((o) => ({ ...o, off: o.id === up }))} value={down} onChange={(id) => setDown(id as typeof down)} className="grid-cols-2 min-[400px]:grid-cols-3 sm:grid-cols-5" />
            )}
          </>
        );
      case 'iv':
        return (
          <>
            <Options title={x.ivStat} options={[{ id: '', label: x.allStats }, ...STATS.map((id) => ({ id: id as string, label: statName(id) }))]} value={stat} onChange={(id) => setStat(id as typeof stat)} className="grid-cols-2 min-[400px]:grid-cols-3 sm:grid-cols-7" />
            <Options title={x.ivValue} options={[{ id: '', label: x.ivMax }, { id: '0', label: x.ivZero }]} value={zero} onChange={(id) => setZero(id as typeof zero)} className="grid-cols-2" />
          </>
        );
      case 'ability':
        return <Options title={x.abilityTitle} options={ABILITY_WISHES.map((id) => ({ id: id as string, label: x.abilities[id] }))} value={wish} onChange={(id) => setWish(id as AbilityWish)} className="grid-cols-1 sm:grid-cols-3" />;
      case 'tera':
        return (
          <div>
            <h3 className="mb-2 text-sm font-bold text-white">{x.teraTitle}</h3>
            <TypeButtons selected={type && type !== 'stellar' ? [type] : []} onToggle={(id) => setType(id)} label={x.teraTitle} className="grid-cols-2 min-[400px]:grid-cols-3 sm:grid-cols-6" t={t} />
            <button
              type="button"
              aria-pressed={type === 'stellar'}
              onClick={() => setType('stellar')}
              className={`mt-1.5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 px-2 text-sm font-bold cursor-pointer ${type === 'stellar' ? 'border-white bg-slate-100 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-slate-400'}`}
            >
              <Sparkles aria-hidden className="h-4.5 w-4.5" />
              Stellar
            </button>
          </div>
        );
      case 'gmax':
        return <Options title={x.gmaxTitle} options={[{ id: '', label: x.gmaxMost }, { id: 'urshifu', label: 'Urshifu' }]} value={who} onChange={(id) => setWho(id as typeof who)} className="grid-cols-2" />;
      default:
        return null;
    }
  };

  const result = () => {
    if (items.failed) return <LoadError onRetry={items.retry} t={t} />;
    if (!answer) return <p className="rounded-2xl border border-dashed border-slate-700 px-4 py-8 text-center font-semibold text-slate-300">{x.pickMore}</p>;
    if (!texts) return <div role="status" aria-label={t.detailsLoading} className="h-72 animate-pulse rounded-2xl bg-slate-800/60" />;
    const item = texts.data.items[answer.item];
    const look = GOAL_LOOKS[goal as UpgradeGoal];
    const [way] = getItemWays(texts.data, item);
    return (
      <section aria-live="polite" className={`overflow-hidden rounded-2xl border-2 bg-slate-900 ${look.frame}`}>
        <div className={`flex items-center gap-4 bg-gradient-to-r p-4 ${look.band}`}>
          <span className="shrink-0 rounded-xl bg-slate-950/50 p-2.5">
            <ItemIcon id={answer.item} className="h-16 w-16" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-100">{x.useThis}</p>
            <h2 className="text-xl font-extrabold leading-tight text-white sm:text-2xl">{item.name}</h2>
            {lang === 'th' && item.th && <p className="text-sm text-slate-100">{item.th}</p>}
          </div>
          <span className="shrink-0 rounded-xl bg-white px-3 py-1.5 text-center text-2xl font-extrabold tabular-nums text-slate-950">×{answer.count}</span>
        </div>
        <div className="grid gap-4 p-4 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <div>
              <h3 className="mb-1.5 text-sm font-bold text-white">{x.resultTitle}</h3>
              <p className="text-base font-semibold leading-relaxed text-white">
                {goal === 'nature'
                  ? up === 'none' ? x.natureNone : x.natureResult(answer.nature!, statName(up), statName(down))
                  : goal === 'iv' ? x.ivResult(stat ? statName(stat) : '', zero === '0' ? 0 : 31)
                  : goal === 'ability' ? x.abilityResults[wish as AbilityWish]
                  : goal === 'tera' ? x.teraResult(type === 'stellar' ? 'Stellar' : t.typeNames[type as PokemonType])
                  : goal === 'dynamax' ? x.dynamaxResult
                  : x.gmaxResult}
              </p>
            </div>
            <ul className="flex flex-col gap-2">
              {x.tips[goal as UpgradeGoal].map((tip) => (
                <li key={tip} className="rounded-xl border border-slate-700/70 bg-slate-950/50 px-3 py-2 text-sm leading-relaxed text-slate-200">
                  {tip}
                </li>
              ))}
            </ul>
            {goal === 'gmax' && (
              <button type="button" onClick={onOpenGmax} className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-slate-700 bg-slate-950/60 px-3 text-left text-sm font-semibold text-slate-200 hover:border-pink-300 hover:text-white cursor-pointer">
                <Sparkles className="h-4 w-4 shrink-0 text-pink-300" />
                {x.gmaxList}
              </button>
            )}
            {answer.battle.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-bold text-white">{x.battleTitle}</h3>
                <div className="flex flex-wrap gap-2">
                  {answer.battle.map((id) => (
                    <button key={id} type="button" onClick={() => openItem(id)} title={t.items.open} className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-3 text-sm font-bold text-white hover:border-amber-300 cursor-pointer">
                      <ItemIcon id={id} className="h-8 w-8" />
                      {texts.data.items[id].name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="min-w-0 text-sm">
            <h3 className="mb-1.5 font-bold text-white">
              {x.whereTitle} <span className="font-semibold text-amber-200">· {t.items.ways[way.kind]}</span>
            </h3>
            <WayDetails way={way} texts={texts} onOpenItem={openItem} onOpenDrops={() => onOpenDrops(answer.item)} />
            <OpenItemButton id={answer.item} t={t} />
          </div>
        </div>
      </section>
    );
  };

  const link = (Icon: LucideIcon, label: string, onClick: () => void) => (
    <button type="button" onClick={onClick} className="flex min-h-14 items-center gap-3 rounded-xl border border-slate-700 bg-slate-900/75 px-4 py-2 text-left text-sm font-semibold text-slate-200 hover:border-purple-300/70 hover:text-white cursor-pointer">
      <Icon className="h-5 w-5 shrink-0 text-purple-300" />
      <span className="flex-1">{label}</span>
      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
    </button>
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} className="mb-4 sm:mb-6" />

      <div className="mb-3 flex min-h-10 items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-white">{x.goalsTitle}</h2>
        {goal && <ClearButton onClick={() => choose('')}>{x.clear}</ClearButton>}
      </div>
      <div role="group" aria-label={x.goalsTitle} className="grid auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {UPGRADE_GOALS.map((id) => {
          const { picture, frame, band, mark, icon: Icon } = GOAL_LOOKS[id];
          const active = goal === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => choose(active ? '' : id)}
              className={`card-lift relative flex min-w-0 flex-col items-center overflow-hidden rounded-2xl border-2 bg-slate-900 text-center shadow-lg cursor-pointer ${active ? 'border-white ring-2 ring-white' : frame} ${goal && !active ? 'opacity-60 hover:opacity-100' : ''}`}
            >
              <span className={`relative flex w-full justify-center overflow-hidden bg-gradient-to-b px-2 py-4 ${band}`}>
                <Icon aria-hidden className={`absolute -bottom-4 -right-3 h-20 w-20 opacity-15 ${mark}`} />
                <ItemIcon id={picture} className="card-picture relative h-16 w-16" />
              </span>
              <span className="flex w-full flex-1 flex-col items-center px-2 py-3">
                <span className="text-base font-extrabold leading-tight text-white">{x.goals[id][0]}</span>
                <span className="mt-1 text-xs leading-snug text-slate-300">{x.goals[id][1]}</span>
              </span>
            </button>
          );
        })}
      </div>

      {(goal || setOf) && (
        <div ref={planRef} className="mt-5 flex scroll-mt-36 flex-col gap-4 lg:scroll-mt-24">
          {setOf && (
            <button type="button" onClick={onBackToSet} className="inline-flex min-h-12 items-center gap-2 self-start rounded-xl bg-teal-300 px-4 text-left text-sm font-bold text-slate-950 hover:bg-teal-200 cursor-pointer">
              <ArrowLeft aria-hidden className="h-5 w-5 shrink-0" />
              {x.backToSet(setOf)}
            </button>
          )}
          {prefilled && answer && result()}
          {goal && goal !== 'dynamax' && (
            <Panel raised className="flex flex-col gap-4">
              {choices()}
            </Panel>
          )}
          {goal && !(prefilled && answer) && result()}
        </div>
      )}

      <h2 className="mb-3 mt-8 text-lg font-bold text-white">{x.moreTitle}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {link(Dumbbell, x.toEv, () => onOpenTraining())}
        {link(ChevronsUp, x.toLevel, () => onOpenTraining('level'))}
      </div>
    </section>
  );
};
