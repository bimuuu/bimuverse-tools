import React, { useRef } from 'react';
import { ArrowRight, BedDouble, CloudMoon, HeartCrack, Swords, Target, Timer, Utensils, type LucideIcon } from 'lucide-react';
import type { CatchSelection, Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { PageNotes } from '../components/PageNotes';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { ExampleCards } from '../components/pokemon/ExampleCards';
import { BallCard } from '../components/catching/BallCard';
import { BallList } from '../components/catching/BallList';
import { SituationPicker } from '../components/catching/SituationPicker';
import { PhoneBar } from '../components/CalcParts';
import { ItemIcon } from '../components/items/ItemIcon';
import { FormPicker, getFormText } from '../components/pokemon/FormPicker';
import { PokemonBanner } from '../components/pokemon/PokemonBanner';
import { getAdvice, getConditions, getTarget, getTips, isOutleveled, rankBalls, type CatchTipId } from '../utils/catching';
import { useCatching, usePokemonDetails } from '../utils/pokemonDetails';
import { formatShare } from '../utils/spawnFood';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { TYPE_COLUMNS } from '../components/TypeButtons';
import { Panel } from '../components/Panel';
import { useByDex } from '../utils/byDex';

interface CatchingPageProps {
  spawns: SpawnEntry[];
  selection: CatchSelection;
  onChange: (selection: CatchSelection) => void;
  lang: Language;
  t: Translations;
}

const TIP_LOOKS: Record<CatchTipId, [LucideIcon, string]> = {
  battle: [Swords, 'bg-orange-300'],
  one: [HeartCrack, 'bg-rose-300'],
  sleep: [BedDouble, 'bg-violet-300'],
  meal: [Utensils, 'bg-pink-300'],
  late: [Timer, 'bg-amber-300'],
  dim: [CloudMoon, 'bg-indigo-300'],
};
const EXAMPLES = [143, 149, 94, 144, 25, 448];

export const CatchingPage: React.FC<CatchingPageProps> = (props) => {
  const { spawns, selection, onChange, t } = props;
  const c = t.catching;
  const byDex = useByDex(spawns);
  const pokemon = selection.dexId ? byDex.get(selection.dexId) : undefined;
  // What was set for one Pokémon does not hold for the next, but the level of the team does.
  const select = (dexId: number) => {
    onChange({ dexId, own: selection.own });
    window.scrollTo({ top: 0 });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={c.title} subtitle={c.subtitle} className="mb-4 sm:mb-6" />

      <Panel raised className="flex items-end gap-2 sm:gap-3">
        <div className="min-w-0 flex-1 sm:max-w-80">
          <PokemonPicker spawns={spawns} label={c.pick} selected={pokemon} onSelect={select} t={t} />
        </div>
        {pokemon && (
          <ClearButton onClick={() => onChange({})} className="shrink-0">{t.clearChoice}</ClearButton>
        )}
      </Panel>

      {pokemon ? (
        <Content key={pokemon.dexId} {...props} pokemon={pokemon} dexId={pokemon.dexId!} />
      ) : (
        <ExampleCards title={c.examples} hint={c.examplesHint} ids={EXAMPLES} byDex={byDex} onSelect={select} t={t} />
      )}
    </section>
  );
};

const Content: React.FC<CatchingPageProps & { pokemon: SpawnEntry; dexId: number }> = ({ pokemon, dexId, selection, onChange, lang, t }) => {
  const c = t.catching;
  const resultRef = useRef<HTMLDivElement>(null);
  const catching = useCatching();
  const details = usePokemonDetails(dexId);
  const data = catching.data;

  if (catching.failed || details.failed)
    return (
      <LoadError onRetry={() => [catching, details].forEach((s) => s.failed && s.retry())} className="mt-4" t={t} />
    );
  if (!data || !details.data)
    return (
      <div role="status" aria-label={t.detailsLoading} className="mt-4 grid animate-pulse gap-4 lg:grid-cols-[5fr_7fr]">
        <div className="h-80 rounded-2xl bg-slate-800/60" />
        <div className="h-80 rounded-2xl bg-slate-800/60" />
      </div>
    );

  const { forms } = details.data;
  const form = forms.find((f) => f.label === selection.form) ?? forms[0];
  const target = getTarget(data, details.data, dexId, form);
  const possible = getConditions(target, selection);
  const on = selection.on?.filter((x) => x === 'meal' || (possible as string[]).includes(x));
  const situation: CatchSelection = { ...selection, on: on?.length ? on : undefined };
  const ranked = rankBalls(data, target, situation);
  const { top, cheapest } = getAdvice(ranked);
  const tips = getTips(data, target, situation);
  const best = top[0];

  return (
    <div className="mt-4 grid items-start gap-4 lg:grid-cols-[5fr_7fr]">
      <Panel as="section" aria-label={c.situation}>
        <PokemonBanner
          name={pokemon.name}
          form={form.label}
          sprite={form.sprite ?? pokemon.sprite}
          types={form.types}
          facts={<span className="ml-1">{c.rate(target.rate)}</span>}
          className="-mx-4 -mt-4 rounded-t-2xl"
          t={t}
        />
        <FormPicker
          options={forms.map((f) => ({ id: f.label ?? '', text: getFormText(f.label, t), types: f.types }))}
          value={form.label ?? ''}
          onChange={(id) => onChange({ ...selection, form: id || undefined })}
          accent="red"
          className="mt-3"
          typeColumns={`${TYPE_COLUMNS} lg:grid-cols-5`}
          t={t}
        />
        <SituationPicker selection={situation} onChange={onChange} conditions={possible} meal={data.meal} t={t} />
        <div className="h-3 lg:hidden" />
        <PhoneBar icon={Target} label={`${best.ball.name} · ${best.once ? c.onlyFirst : c.bring(best.count)}`} value={formatShare(best.chance)} target={resultRef} accent="red" />
      </Panel>

      <div ref={resultRef} className="flex min-w-0 scroll-mt-32 flex-col gap-4">
        {isOutleveled(situation) && <p className="rounded-xl bg-amber-300/15 px-3 py-2.5 text-sm font-semibold text-amber-100">{c.outleveled}</p>}
        <section aria-labelledby="catching-balls">
          <h2 id="catching-balls" className="mb-2 text-lg font-bold text-white">
            {c.recommended}
          </h2>
          <ol aria-live="polite" className="grid gap-3 sm:grid-cols-2">
            {top.map((result, i) => (
              <BallCard key={result.ball.id} result={result} first={i === 0} cheapest={result === cheapest} lang={lang} t={t} />
            ))}
          </ol>
          <p className="mt-2 text-sm text-slate-300">{c.bringNote}</p>
        </section>

        {tips.length > 0 && (
          <Panel as="section" aria-labelledby="catching-tips">
            <h2 id="catching-tips" className="text-lg font-bold text-white">
              {c.tipsTitle}
            </h2>
            <p className="mt-0.5 text-sm text-slate-300">{best.once ? c.tipsHintOnce : c.tipsHint}</p>
            <div className="mt-3 flex flex-col gap-2">
              {tips.map((tip) => {
                const [Icon, tile] = TIP_LOOKS[tip.id];
                return (
                  <button
                    key={tip.id}
                    type="button"
                    onClick={() => onChange(tip.next)}
                    className="flex min-h-16 w-full flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl border-2 border-slate-700 bg-slate-800/60 px-2.5 py-2 text-left hover:border-red-300 cursor-pointer"
                  >
                    {tip.id === 'meal' ? (
                      <ItemIcon id={data.meal.id} className="h-11 w-11" />
                    ) : (
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-950 ${tile}`}>
                        <Icon aria-hidden className="h-6 w-6" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1 basis-40">
                      <span className="block text-base font-bold leading-tight text-white">{tip.id === 'meal' ? c.tipMeal(data.meal.name) : c.tips[tip.id]}</span>
                      <span className="mt-0.5 block text-[13px] text-slate-300">{c.with(tip.best.ball.name)}</span>
                    </span>
                    <span className="ml-auto flex shrink-0 items-center gap-1.5 tabular-nums">
                      <span className="text-sm font-semibold text-slate-300">{formatShare(tip.now)}</span>
                      <ArrowRight aria-hidden className="h-4 w-4 text-slate-300" />
                      <span className="text-xl font-extrabold text-emerald-300">{formatShare(tip.best.chance)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Panel>
        )}

        <BallList data={data} ranked={ranked} lang={lang} t={t} />

        <PageNotes notes={c.rules} t={t} />
      </div>
    </div>
  );
};
