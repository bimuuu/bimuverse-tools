import React, { useMemo } from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import type { CatchSelection, Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { BallCard } from '../components/catching/BallCard';
import { BallTable } from '../components/catching/BallTable';
import { SituationPicker } from '../components/catching/SituationPicker';
import { PokemonSprite, TypeBadge } from '../components/TypeBadge';
import { getAdvice, getConditions, getTarget, getTips, isOutleveled, rankBalls } from '../utils/catching';
import { useCatching, usePokemonDetails } from '../utils/pokemonDetails';
import { formatShare } from '../utils/spawnFood';

interface CatchingPageProps {
  spawns: SpawnEntry[];
  selection: CatchSelection;
  onChange: (selection: CatchSelection) => void;
  lang: Language;
  t: Translations;
}

/** More than this go into a list. */
const FEW_FORMS = 6;
const EXAMPLES = [143, 149, 94, 144, 25, 448];

export const CatchingPage: React.FC<CatchingPageProps> = (props) => {
  const { spawns, selection, onChange, t } = props;
  const c = t.catching;
  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId, s])), [spawns]);
  const pokemon = selection.dexId ? byDex.get(selection.dexId) : undefined;
  // What was set for one Pokémon does not hold for the next, but the level of the team does.
  const select = (dexId: number) => {
    onChange({ dexId, own: selection.own });
    window.scrollTo({ top: 0 });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{c.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{c.subtitle}</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg sm:flex-row sm:items-end">
        <div className="w-full sm:w-80">
          <PokemonPicker spawns={spawns} label={c.pick} selected={pokemon} onSelect={select} t={t} />
        </div>
        {pokemon && (
          <button
            type="button"
            onClick={() => onChange({})}
            className="hidden min-h-9 w-fit items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer sm:inline-flex"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {c.clear}
          </button>
        )}
      </div>

      {pokemon ? (
        <Content key={pokemon.dexId} {...props} pokemon={pokemon} dexId={pokemon.dexId!} />
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-8 text-center">
          <p className="text-base font-bold text-slate-200">{c.examples}</p>
          <p className="mt-1 text-sm text-slate-400">{c.examplesHint}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {EXAMPLES.flatMap((id) => byDex.get(id) ?? []).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => select(s.dexId!)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 py-1 pl-1.5 pr-3 text-sm font-semibold text-slate-200 hover:border-red-400/60 hover:bg-slate-800 cursor-pointer"
              >
                <PokemonSprite src={s.sprite} alt="" className="h-9 w-9" />
                {s.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

const Content: React.FC<CatchingPageProps & { pokemon: SpawnEntry; dexId: number }> = ({ pokemon, dexId, selection, onChange, lang, t }) => {
  const c = t.catching;
  const catching = useCatching();
  const details = usePokemonDetails(dexId);
  const data = catching.data;

  if (catching.failed || details.failed)
    return (
      <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
        {t.detailsFailed}
        <button
          type="button"
          onClick={() => [catching, details].forEach((s) => s.failed && s.retry())}
          className="min-h-10 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer sm:min-h-0"
        >
          {t.retry}
        </button>
      </div>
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
      <section aria-label={c.situation} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="flex items-center gap-3">
          <PokemonSprite key={form.sprite ?? pokemon.sprite} src={form.sprite ?? pokemon.sprite} alt="" className="h-14 w-14 shrink-0" />
          <div className="min-w-0">
            <h2 className="text-lg font-bold leading-tight text-white">
              {pokemon.name}
              {form.label && ` (${form.label.replace(/-/g, ' ')})`}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {form.types.map((type) => (
                <TypeBadge key={type} type={type} label={t.typeNames[type]} />
              ))}
              <span className="ml-1 text-xs text-slate-300">{c.rate(target.rate)}</span>
            </div>
          </div>
        </div>
        {forms.length > 1 && forms.length <= FEW_FORMS && (
          <div role="group" aria-label={t.battleFormLabel} className="mt-3 flex flex-wrap gap-1.5">
            {forms.map((f) => (
              <button
                key={f.label ?? ''}
                type="button"
                aria-pressed={f === form}
                onClick={() => onChange({ ...selection, form: f.label })}
                className={`min-h-10 rounded-lg border px-3 text-xs font-semibold cursor-pointer sm:min-h-9 ${
                  f === form ? 'border-red-400 bg-red-400/15 text-red-100' : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                {f.label?.replace(/-/g, ' ') ?? t.normalForm}
              </button>
            ))}
          </div>
        )}
        {forms.length > FEW_FORMS && (
          <select
            aria-label={t.battleFormLabel}
            value={form.label ?? ''}
            onChange={(e) => onChange({ ...selection, form: e.target.value || undefined })}
            className="mt-3 min-h-10 w-full rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 text-sm text-white outline-none focus:border-red-400"
          >
            {forms.map((f) => (
              <option key={f.label ?? ''} value={f.label ?? ''}>
                {f.label?.replace(/-/g, ' ') ?? t.normalForm}
              </option>
            ))}
          </select>
        )}
        <SituationPicker selection={situation} onChange={onChange} conditions={possible} meal={data.meal} t={t} />
        <div aria-live="polite" className="sticky bottom-0 z-10 -mx-4 -mb-4 mt-4 flex items-center justify-between gap-3 rounded-b-2xl border-t border-red-400/40 bg-slate-900 px-4 py-2.5 lg:hidden">
          <span className="min-w-0">
            <span className="block text-xs text-slate-400">{c.best}</span>
            <span className="block text-sm font-bold text-white">{best.ball.name}</span>
          </span>
          <span className="shrink-0 text-right">
            <span className="block text-xl font-extrabold leading-tight tabular-nums text-red-200">{formatShare(best.chance)}</span>
            <span className="block text-xs text-slate-300">{best.once ? c.onlyFirst : c.bring(best.count)}</span>
          </span>
        </div>
      </section>

      <div className="flex min-w-0 flex-col gap-4">
        {isOutleveled(situation) && <p className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2.5 text-sm text-amber-100">{c.outleveled}</p>}
        <section aria-labelledby="catching-balls">
          <h2 id="catching-balls" className="mb-2 text-lg font-bold text-white">
            {c.recommended}
          </h2>
          <ol className="grid gap-3 sm:grid-cols-3">
            {top.map((result, i) => (
              <BallCard key={result.ball.id} result={result} first={i === 0} cheapest={result === cheapest} lang={lang} t={t} />
            ))}
          </ol>
          <p className="mt-2 text-xs text-slate-400">{c.bringNote}</p>
        </section>

        {tips.length > 0 && (
          <section aria-labelledby="catching-tips" className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
            <h2 id="catching-tips" className="text-base font-bold text-white">
              {c.tipsTitle}
            </h2>
            <div className="mt-2 flex flex-col gap-2">
              {tips.map((tip) => (
                <button
                  key={tip.id}
                  type="button"
                  onClick={() => onChange(tip.next)}
                  className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-950/50 px-3 py-2 text-left hover:border-red-400/60 cursor-pointer"
                >
                  <span className="min-w-0 text-sm font-semibold text-slate-100">
                    {tip.id === 'meal' ? c.tipMeal(data.meal.name) : c.tips[tip.id]}
                    <span className="block text-xs font-normal text-slate-400">{c.with(tip.best.ball.name)}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-base font-extrabold tabular-nums text-red-200">
                    {formatShare(tip.best.chance)}
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        <BallTable data={data} ranked={ranked} lang={lang} t={t} />

        <details className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-sm text-slate-300">
          <summary className="cursor-pointer font-semibold text-slate-200">{t.items.rulesTitle}</summary>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-400">
            {c.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  );
};
