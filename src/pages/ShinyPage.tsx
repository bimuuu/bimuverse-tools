import React, { useMemo } from 'react';
import { Star } from 'lucide-react';
import type { EvolutionDataset, Language, SpawnEntry, SummonAgain } from '../types';
import type { Translations } from '../i18n/translations';
import { AGAIN_ACCENTS } from '../utils/legendary';
import { useLegendary, useShiny } from '../utils/pokemonDetails';
import { useFilter } from '../utils/pageFilters';
import { getShinyMethods, type ShinyMethodId } from '../utils/shiny';
import { PageNotes } from '../components/PageNotes';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { ExampleCards, getShinySprite } from '../components/pokemon/ExampleCards';
import { PokemonBanner } from '../components/pokemon/PokemonBanner';
import { ShinyMethodCard } from '../components/shiny/ShinyMethodCard';
import { ShinyWayPicker } from '../components/shiny/ShinyWayPicker';
import { BigSprite } from '../components/BigSprite';
import { Choice } from '../components/Choices';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { useByDex } from '../utils/byDex';
import { EmptyBox } from '../components/EmptyBox';
import { LegendaryLink } from '../components/legendary/LegendaryLink';

interface ShinyPageProps {
  spawns: SpawnEntry[];
  evolutionData: EvolutionDataset;
  selectedDexId: number | null;
  onSelect: (dexId: number | null) => void;
  onOpenLegendary: (dexId: number) => void;
  onOpenFood: (dexId: number) => void;
  onOpenBreeding: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const EXAMPLES = [133, 6, 448, 130, 142, 150];
const KINDS: SummonAgain[] = ['same', 'item', 'new'];

export const ShinyPage: React.FC<ShinyPageProps> = ({ spawns, evolutionData, selectedDexId, onSelect, onOpenLegendary, onOpenFood, onOpenBreeding, lang, t }) => {
  const s = t.shiny;
  const { data, failed, retry } = useShiny();
  const legendary = useLegendary();
  const [way, setWay] = useFilter<ShinyMethodId>('shiny', 'way');
  const [again, setAgain] = useFilter<SummonAgain>('shiny', 'again', KINDS);
  const kind = again || KINDS[0];
  const byDex = useByDex(spawns);
  const guides = useMemo(() => new Map((legendary.data?.list ?? []).map((e) => [e.dexId, e])), [legendary.data]);
  const pokemon = selectedDexId ? byDex.get(selectedDexId) : undefined;
  const methods = useMemo(
    () => (data && legendary.data && pokemon ? getShinyMethods(data, evolutionData, guides, pokemon.name, pokemon.dexId!) : []),
    [data, legendary.data, evolutionData, guides, pokemon],
  );
  const rate = data?.rate.toLocaleString('en') ?? '';
  const choose = (dexId: number | null) => {
    setWay('');
    onSelect(dexId);
  };
  const select = (dexId: number) => {
    choose(dexId);
    window.scrollTo({ top: 0 });
  };
  const method = methods.find((m) => m.id === way) ?? methods[0];
  const summoned = (k: SummonAgain) => (legendary.data?.list ?? []).filter((e) => e.again?.kind === k);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={s.title} subtitle={s.subtitle} />

      <Panel raised className="flex items-end gap-2 sm:gap-3">
        <div className="min-w-0 flex-1 sm:max-w-80">
          <PokemonPicker spawns={spawns} label={s.pick} selected={pokemon} onSelect={choose} t={t} />
        </div>
        {pokemon && (
          <ClearButton onClick={() => choose(null)} className="shrink-0">{t.clearChoice}</ClearButton>
        )}
      </Panel>

      {failed || legendary.failed ? (
        <LoadError onRetry={() => {
              if (failed) retry();
              if (legendary.failed) legendary.retry();
            }} className="mt-4" t={t} />
      ) : !data || !legendary.data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 animate-pulse">
          <div className="h-28 rounded-2xl bg-slate-800/60" />
          <div className="mt-4 h-96 rounded-2xl bg-slate-800/60" />
        </div>
      ) : !pokemon ? (
        <>
          <ExampleCards title={s.examples} hint={s.examplesHint} ids={EXAMPLES} byDex={byDex} shiny onSelect={select} t={t} />
          <section aria-labelledby="shiny-again" className="mt-8">
            <h2 id="shiny-again" className="text-lg font-bold text-white">
              {s.againTitle}
            </h2>
            <p className="mt-0.5 text-sm text-slate-300">{s.againHint}</p>
            <div role="group" aria-label={s.againTitle} className="mt-3 grid gap-2 sm:grid-cols-3">
              {KINDS.map((k) => (
                <Choice key={k} active={k === kind} accent={AGAIN_ACCENTS[k]} onClick={() => setAgain(k)} className="px-3 py-2 text-left">
                  <span className="block text-sm">
                    {s.again[k].label} ({summoned(k).length})
                  </span>
                  <span className="mt-0.5 block font-medium leading-snug">{s.again[k].text}</span>
                </Choice>
              ))}
            </div>
            <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6 xl:grid-cols-9">
              {summoned(kind).map(({ dexId }) => (
                <li key={dexId}>
                  <button
                    type="button"
                    onClick={() => select(dexId)}
                    className="flex h-full w-full flex-col items-center gap-1.5 rounded-xl border-2 border-slate-700 bg-slate-800/60 px-1 py-2.5 text-center text-sm font-bold leading-tight text-white hover:border-yellow-300 cursor-pointer"
                  >
                    <BigSprite src={getShinySprite(dexId)} className="h-16 w-16" />
                    <span className="w-full break-words">{byDex.get(dexId)!.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          <PokemonBanner
            name={pokemon.name}
            sprite={getShinySprite(pokemon.dexId!)}
            types={pokemon.types}
            facts={
              <span className="ml-1 inline-flex items-center gap-1.5">
                <Star className="h-4 w-4 shrink-0 text-yellow-300" />
                {s.normal(rate)}
              </span>
            }
            className="rounded-2xl"
            t={t}
          />

          {methods.length === 0 ? (
            <EmptyBox title={s.none(pokemon.name)} hint={s.noneHint(rate)}>
              <LegendaryLink pokemon={pokemon} onOpen={onOpenLegendary} t={t} />
            </EmptyBox>
          ) : (
            <>
              {methods.length > 1 && <ShinyWayPicker data={data} methods={methods} value={method.id} onChange={(id) => setWay(id === methods[0].id ? '' : id)} t={t} />}
              <ShinyMethodCard
                data={data}
                method={method}
                gives={byDex.get(method.dexId)!}
                wanted={pokemon}
                guide={guides.get(method.dexId)}
                legendary={legendary.data}
                best={method === methods[0]}
                onOpenLegendary={onOpenLegendary}
                onOpenFood={onOpenFood}
                onOpenBreeding={onOpenBreeding}
                lang={lang}
                t={t}
              />
            </>
          )}

          <PageNotes notes={s.notes(rate)} t={t} />
        </div>
      )}
    </section>
  );
};
