import React, { useMemo } from 'react';
import { RotateCcw } from 'lucide-react';
import type { BreedingSelection, Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { GoalPicker } from '../components/breeding/GoalPicker';
import { PartnerList } from '../components/breeding/PartnerList';
import { PlanSteps } from '../components/breeding/PlanSteps';
import { PokemonSprite, TypeBadge } from '../components/TypeBadge';
import { getChances, getPlan, rankPartners } from '../utils/breeding';
import { hasLegendaryGuide } from '../utils/legendary';
import { useBattleData, useBreeding, useCandidates } from '../utils/pokemonDetails';
import { formatShare } from '../utils/spawnFood';
import { triesFor } from '../utils/shiny';

interface BreedingPageProps {
  spawns: SpawnEntry[];
  selection: BreedingSelection;
  onChange: (selection: BreedingSelection) => void;
  onOpenSpawn: (name: string) => void;
  onOpenRaid: (dexId: number) => void;
  onOpenShiny: (dexId: number) => void;
  onOpenLegendary: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const EXAMPLES = [448, 445, 133, 39, 302, 778];
/** From here on, going for one goal at a time is the better advice. */
const MANY_EGGS = 300;

export const BreedingPage: React.FC<BreedingPageProps> = ({ spawns, selection, onChange, onOpenSpawn, onOpenRaid, onOpenShiny, onOpenLegendary, lang, t }) => {
  const b = t.breeding;
  const breeding = useBreeding();
  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId, s])), [spawns]);
  const pokemon = selection.dexId ? byDex.get(selection.dexId) : undefined;
  const candidates = useCandidates(Boolean(pokemon));
  const battle = useBattleData(Boolean(pokemon));
  const sources = [breeding, ...(pokemon ? [candidates, battle] : [])];
  const data = breeding.data;

  const plan = useMemo(
    () => (data && candidates.data && pokemon ? getPlan(data, candidates.data, pokemon.dexId!, selection.form) : null),
    [data, candidates.data, pokemon, selection.form],
  );
  // A shared link can ask for moves or an ability it cannot have.
  const goals = useMemo<BreedingSelection>(() => {
    const moves = selection.moves?.filter((m) => plan?.eggMoves.includes(m));
    return { ...selection, moves: moves?.length ? moves : undefined, hidden: (selection.hidden && Boolean(plan?.hidden)) || undefined };
  }, [selection, plan]);
  const chances = useMemo(() => (data && plan ? getChances(data, plan, goals) : null), [data, plan, goals]);
  const partners = useMemo(
    () => (candidates.data && plan ? rankPartners(candidates.data, plan.partners, goals.moves ?? []) : []),
    [candidates.data, plan, goals.moves],
  );
  const forms = useMemo(() => candidates.data?.list.filter((e) => e.dex === pokemon?.dexId) ?? [], [candidates.data, pokemon]);

  const nameOf = (dexId: number, form?: string) => {
    const name = byDex.get(dexId)?.name ?? '';
    // "Alola-Bias" is a normal-looking Pokémon that evolves the Alolan way.
    return form && !/-Bias$/.test(form) ? `${name} (${form.replace(/-/g, ' ')})` : name;
  };
  const select = (dexId: number) => {
    onChange({ dexId });
    window.scrollTo({ top: 0 });
  };

  const chance = chances?.chance ?? 1;
  const eggs = Math.max(1, Math.round(1 / chance));
  const hours = data ? ((eggs * (data.minutes[0] + data.minutes[1])) / 2) / 60 : 0;
  const count = (n: number) => n.toLocaleString('en');

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{b.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{b.subtitle}</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg sm:flex-row sm:items-end">
        <div className="w-full sm:w-80">
          <PokemonPicker spawns={spawns} label={b.pick} selected={pokemon} onSelect={select} t={t} />
        </div>
        {pokemon && (
          <button
            type="button"
            onClick={() => onChange({})}
            className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {b.clear}
          </button>
        )}
      </div>

      {sources.some((s) => s.failed) ? (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button
            type="button"
            onClick={() => sources.forEach((s) => s.failed && s.retry())}
            className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer"
          >
            {t.retry}
          </button>
        </div>
      ) : !pokemon ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-8 text-center">
          <p className="text-base font-bold text-slate-200">{b.examples}</p>
          <p className="mt-1 text-sm text-slate-400">{b.examplesHint}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {EXAMPLES.flatMap((id) => byDex.get(id) ?? []).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => select(s.dexId!)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 py-1 pl-1.5 pr-3 text-sm font-semibold text-slate-200 hover:border-orange-400/60 hover:bg-slate-800 cursor-pointer"
              >
                <PokemonSprite src={s.sprite} alt="" className="h-9 w-9" />
                {s.name}
              </button>
            ))}
          </div>
        </div>
      ) : !data || !candidates.data || !battle.data || !plan || !chances ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 animate-pulse">
          <div className="h-28 rounded-2xl bg-slate-800/60" />
          <div className="mt-4 h-52 rounded-2xl bg-slate-800/60" />
          <div className="mt-4 h-80 rounded-2xl bg-slate-800/60" />
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <PokemonSprite key={plan.entry.form.sprite ?? pokemon.sprite} src={plan.entry.form.sprite ?? pokemon.sprite} alt="" className="h-16 w-16 shrink-0" />
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-white">{nameOf(plan.entry.dex, plan.entry.form.label)}</h2>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {plan.entry.form.types.map((type) => (
                      <TypeBadge key={type} type={type} label={t.typeNames[type]} />
                    ))}
                  </div>
                  {plan.parents.length > 0 && plan.baby.dex !== plan.entry.dex && (
                    <p className="mt-1.5 text-xs font-medium text-sky-200">{b.hatchesAs(nameOf(plan.baby.dex, plan.baby.form))}</p>
                  )}
                </div>
              </div>
              {plan.parents.length > 0 && (
                <div className="rounded-xl border border-orange-400/40 bg-orange-400/5 px-4 py-3 sm:min-w-72" aria-live="polite">
                  {chance < 1 ? (
                    <>
                      <p className="text-xs text-slate-300">{b.chance}</p>
                      <p className="text-2xl font-extrabold leading-tight text-orange-200">
                        {b.oneIn(count(eggs))} <span className="text-sm font-semibold text-slate-300">({formatShare(chance)})</span>
                      </p>
                      <p className="mt-1 text-xs text-slate-300">{b.average(count(eggs), b.time(hours))}</p>
                      <p className="text-xs text-slate-400">{b.most(count(triesFor(chance, 0.9)))}</p>
                      {chances.parts.length > 1 && (
                        <p className="mt-1 text-xs text-slate-400">{chances.parts.map((p) => `${b.parts[p.id]} ${formatShare(p.chance)}`).join(' × ')}</p>
                      )}
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-bold text-orange-200">{goals.nature || goals.moves || goals.ivs ? b.everyEggGoal : b.everyEgg}</p>
                      <p className="mt-0.5 text-xs text-slate-300">{b.everyEggHint}</p>
                    </>
                  )}
                </div>
              )}
            </div>
            {forms.length > 1 && (
              <div role="group" aria-label={t.battleFormLabel} className="mt-3 flex flex-wrap gap-2">
                {forms.map((f) => {
                  const on = f === plan.entry;
                  return (
                    <button
                      key={f.form.label ?? ''}
                      type="button"
                      aria-pressed={on}
                      onClick={() => onChange({ ...selection, form: f.form.label })}
                      className={`min-h-9 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                        on ? 'border-orange-400/70 bg-orange-400/20 text-orange-100' : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      {f.form.label?.replace(/-/g, ' ') ?? t.normalForm}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {plan.parents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-10 text-center">
              <p className="text-base font-bold text-slate-200">{b.none(pokemon.name)}</p>
              <p className="mt-1 text-sm text-slate-400">{pokemon.dexId === data.ditto.dex ? b.noneDitto : b.noneHint}</p>
              {hasLegendaryGuide(pokemon) && (
                <button
                  type="button"
                  onClick={() => onOpenLegendary(pokemon.dexId!)}
                  className="mt-4 inline-flex min-h-10 items-center rounded-xl border border-fuchsia-400/50 bg-fuchsia-400/15 px-4 text-sm font-semibold text-fuchsia-100 hover:bg-fuchsia-400/25 cursor-pointer"
                >
                  {t.legendary.open}
                </button>
              )}
            </div>
          ) : (
            <>
              <GoalPicker key={pokemon.dexId} plan={plan} selection={goals} onChange={(change) => onChange({ ...goals, ...change })} battle={battle.data} t={t} />
              {eggs > MANY_EGGS && chances.parts.length > 1 && (
                <p className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2.5 text-sm text-amber-100">{b.tooMany}</p>
              )}
              <PlanSteps
                data={data}
                candidates={candidates.data}
                battle={battle.data}
                plan={plan}
                goals={goals}
                chances={chances}
                byDex={byDex}
                nameOf={nameOf}
                onOpenSpawn={onOpenSpawn}
                onOpenRaid={onOpenRaid}
                onOpenShiny={onOpenShiny}
                lang={lang}
                t={t}
              />
              <PartnerList plan={plan} partners={partners} battle={battle.data} byDex={byDex} nameOf={nameOf} onOpenSpawn={onOpenSpawn} t={t} />
            </>
          )}
        </div>
      )}

      {data && (
        <details className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-sm text-slate-300">
          <summary className="cursor-pointer font-semibold text-slate-200">{b.rulesTitle}</summary>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-400">
            {b.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
};
