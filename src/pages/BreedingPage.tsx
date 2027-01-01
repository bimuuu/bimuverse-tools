import React, { useMemo, useRef } from 'react';
import { Egg } from 'lucide-react';
import type { BreedingSelection, Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { PageNotes } from '../components/PageNotes';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { ExampleCards } from '../components/pokemon/ExampleCards';
import { BreedingResult } from '../components/breeding/BreedingResult';
import { GoalPicker, type GoalSet } from '../components/breeding/GoalPicker';
import { getFinalName } from '../components/builds/SetChoices';
import { CALC_GRID, PhoneBar, RESULT_BOX } from '../components/CalcParts';
import { FormPicker, getFormText } from '../components/pokemon/FormPicker';
import { PartnerList } from '../components/breeding/PartnerList';
import { PlanSteps } from '../components/breeding/PlanSteps';
import { PokemonBanner } from '../components/pokemon/PokemonBanner';
import { getChances, getPlan, getSetGoals, rankPartners } from '../utils/breeding';
import { DEFAULT_LEVEL, evaluateMember } from '../utils/evaluateMember';
import { useBattleData, useBreeding, useBuilds, useCandidates, usePokemonDetails } from '../utils/pokemonDetails';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { useByDex } from '../utils/byDex';
import { EmptyBox } from '../components/EmptyBox';
import { LegendaryLink } from '../components/legendary/LegendaryLink';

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
  const resultRef = useRef<HTMLElement>(null);
  const breeding = useBreeding();
  const byDex = useByDex(spawns);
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

  const details = usePokemonDetails(pokemon?.dexId ?? 0);
  const builds = useBuilds(Boolean(pokemon));
  const sets = useMemo(() => {
    if (details.failed || builds.failed) return [];
    if (!pokemon || !plan || !details.data || !builds.data || !battle.data) return null;
    const { options } = evaluateMember({ dexId: pokemon.dexId!, form: selection.form }, pokemon, details.data, { level: DEFAULT_LEVEL, battle: battle.data, builds: builds.data });
    // Eevee can become several Pokémon, so its sets name the evolution too.
    const severalFinals = new Set(options.map((o) => o.build.borrowedFrom)).size > 1;
    const found = new Map<string, GoalSet>();
    for (const { build } of options) {
      const all = getSetGoals(build, battle.data);
      const moves = all.moves?.filter((m) => plan.eggMoves.includes(m));
      const wanted = { ...all, moves: moves?.length ? moves : undefined, hidden: (all.hidden && Boolean(plan.hidden)) || undefined };
      const role = build.role ? t.builds.roles[build.role] ?? build.role : t.builds.customRole;
      const name = severalFinals && build.borrowedFrom ? `${getFinalName(spawns, build.borrowedFrom)}: ${role}` : role;
      const key = name + JSON.stringify(wanted);
      if (!found.has(key)) found.set(key, { name, goals: wanted });
    }
    return [...found.values()];
  }, [pokemon, plan, selection.form, details.data, details.failed, builds.data, builds.failed, battle.data, spawns, t]);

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
  const count = (n: number) => n.toLocaleString('en');

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={b.title} subtitle={b.subtitle} />

      <Panel raised className="flex items-end gap-2 sm:gap-3">
        <div className="min-w-0 flex-1 sm:max-w-80">
          <PokemonPicker spawns={spawns} label={b.pick} selected={pokemon} onSelect={select} t={t} />
        </div>
        {pokemon && (
          <ClearButton onClick={() => onChange({})} className="shrink-0">{t.clearChoice}</ClearButton>
        )}
      </Panel>

      {sources.some((s) => s.failed) ? (
        <LoadError onRetry={() => sources.forEach((s) => s.failed && s.retry())} className="mt-4" t={t} />
      ) : !pokemon ? (
        <ExampleCards title={b.examples} hint={b.examplesHint} ids={EXAMPLES} byDex={byDex} onSelect={select} t={t} />
      ) : !data || !candidates.data || !battle.data || !plan || !chances ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 animate-pulse">
          <div className="h-28 rounded-2xl bg-slate-800/60" />
          <div className="mt-4 h-52 rounded-2xl bg-slate-800/60" />
          <div className="mt-4 h-80 rounded-2xl bg-slate-800/60" />
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          <Panel as="section" padding="" className="overflow-hidden">
            <PokemonBanner
              name={nameOf(plan.entry.dex, plan.entry.form.label)}
              sprite={plan.entry.form.sprite ?? pokemon.sprite}
              types={plan.entry.form.types}
              facts={plan.parents.length > 0 && plan.baby.dex !== plan.entry.dex && <span className="w-full">{b.hatchesAs(nameOf(plan.baby.dex, plan.baby.form))}</span>}
              t={t}
            />
            <FormPicker
              options={forms.map((f) => ({ id: f.form.label ?? '', text: getFormText(f.form.label, t), types: f.form.types }))}
              value={plan.entry.form.label ?? ''}
              onChange={(id) => onChange({ ...selection, form: id || undefined })}
              accent="orange"
              className="p-3 sm:px-4"
              t={t}
            />
          </Panel>

          {plan.parents.length === 0 ? (
            <EmptyBox title={b.none(pokemon.name)} hint={pokemon.dexId === data.ditto.dex ? b.noneDitto : b.noneHint}>
              <LegendaryLink pokemon={pokemon} onOpen={onOpenLegendary} t={t} />
            </EmptyBox>
          ) : (
            <>
              <Panel as="section" className="sm:p-5">
                <div className={CALC_GRID}>
                  <div className="min-w-0">
                    <GoalPicker key={pokemon.dexId} plan={plan} selection={goals} onChange={(change) => onChange({ ...goals, ...change })} sets={sets} battle={battle.data} t={t} />
                    {eggs > MANY_EGGS && chances.parts.length > 1 && <p className="mt-3 rounded-xl bg-amber-300/15 px-3 py-2.5 text-sm font-semibold text-amber-100">{b.tooMany}</p>}
                    <PhoneBar icon={Egg} label={chance < 1 ? b.average : b.everyEggShort} value={b.eggs(count(eggs))} target={resultRef} accent="orange" />
                  </div>
                  <section ref={resultRef} aria-label={b.average} className={RESULT_BOX}>
                    <BreedingResult data={data} plan={plan} goals={goals} chances={chances} eggs={eggs} byDex={byDex} nameOf={nameOf} t={t} />
                  </section>
                </div>
              </Panel>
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
        <PageNotes notes={b.rules} className="mt-4" t={t} />
      )}
    </section>
  );
};
