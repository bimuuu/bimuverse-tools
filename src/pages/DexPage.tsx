import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BookCheck, BookOpen, CheckCheck, CheckSquare, Map as MapIcon, Sparkles } from 'lucide-react';
import type { Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { useByDex } from '../utils/byDex';
import { getEvolvable, getLine, needsHunt, setCaught, setShinies, useCaught, useShinies } from '../utils/caught';
import { applyFilters, GENERATIONS } from '../utils/filterCounts';
import { HUNT_SIZE } from '../utils/hunt';
import { hasLegendaryGuide } from '../utils/legendary';
import { HuntContext } from '../utils/openItem';
import { useFilter, useTypePair } from '../utils/pageFilters';
import { useEvolution } from '../utils/pokemonDetails';
import { matchPokemon } from '../utils/searchName';
import { useShownCount } from '../utils/shownCount';
import { ClearButton } from '../components/ClearButton';
import { Choice, ChoiceRow } from '../components/Choices';
import { DexProgress } from '../components/dex/DexProgress';
import { DexTile } from '../components/dex/DexTile';
import { TickedBar } from '../components/dex/TickedBar';
import { EmptyBox } from '../components/EmptyBox';
import { FilterBar, getResultsId, TypePairFilter } from '../components/FilterParts';
import { LoadError } from '../components/LoadError';
import { MoreButton } from '../components/MoreButton';
import { PageHeader } from '../components/PageHeader';
import { PageNotes } from '../components/PageNotes';
import { Panel } from '../components/Panel';
import { PokemonDetailModal } from '../components/pokemon/PokemonDetailModal';
import { SearchHints } from '../components/search/SearchHints';

interface DexPageProps {
  spawns: SpawnEntry[];
  /** Pokémon whose details are open, if any. */
  detailDexId: number | null;
  onDetailChange: (dexId: number | null) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenFood: (dexId: number, form?: string) => void;
  onOpenLegendary: (dexId: number) => void;
  onOpenShiny: (dexId: number) => void;
  onOpenEvolution: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

/** What is collected, other than any Pokémon. */
const SETS = ['shiny'] as const;
const SHOWS = ['missing', 'evolve', 'caught'] as const;
const SORTS = ['easy'] as const;
/** What a tap on a Pokémon does, other than ticking it. */
const TAPS = ['look'] as const;
const PAGE_SIZE = 72;
const RARITIES = ['Common', 'Uncommon', 'Rare', 'Ultra-Rare'];
/** Those after the last rarity are legendary. */
const getEase = (entry: SpawnEntry) => (hasLegendaryGuide(entry) ? RARITIES.length : (RARITIES.indexOf(entry.rarity) + 1 || RARITIES.length + 1) - 1);

const ACTION = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3.5 text-sm font-bold cursor-pointer disabled:cursor-default disabled:opacity-50';

/** Which Pokémon the player has, which are missing, and what to do about those. */
export const DexPage: React.FC<DexPageProps> = ({ spawns, detailDexId, onDetailChange, onOpenBuilds, onOpenFood, onOpenLegendary, onOpenShiny, onOpenEvolution, lang, t }) => {
  const d = t.dex;
  const hunt = useContext(HuntContext);
  const byDex = useByDex(spawns);
  const evolution = useEvolution();
  const steps = evolution.data?.steps;
  const [set, setSet] = useFilter('dex', 'set', SETS);
  const shiny = set === 'shiny';
  const accent = shiny ? 'yellow' : 'rose';
  const normal = useCaught();
  const shinies = useShinies();
  const caught = shiny ? shinies : normal;
  const has = useMemo(() => new Set(caught), [caught]);

  const [search, setSearch] = useFilter('dex', 'q');
  const [show, setShow] = useFilter('dex', 'show', SHOWS);
  const [gen, setGen] = useFilter('dex', 'gen', GENERATIONS);
  const [types, setTypes] = useTypePair('dex');
  const [sort, setSort] = useFilter('dex', 'sort', SORTS);
  const [tap, setTap] = useFilter('dex', 'tap', TAPS);
  const [visible, setVisible] = useShownCount('dex', PAGE_SIZE, [search, set, show, gen, types, sort]);
  const [ticked, setTicked] = useState<{ ids: number[]; on: boolean; text: string; /** Ticked as caught along with a shiny. */ also?: number[]; /** Whose line to offer. */ of?: number } | null>(null);

  // Who is listed stays as it was when the list was opened: a tile that left when it is ticked would put another one under the finger.
  const [listed, setListed] = useState(has);
  useEffect(() => {
    setListed(has);
    setTicked(null);
  }, [search, set, show, gen, types, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  const ready = useMemo(() => getEvolvable(steps ?? [], has), [steps, has]);
  const listedReady = useMemo(() => getEvolvable(steps ?? [], listed), [steps, listed]);
  const gens = useMemo(
    () => GENERATIONS.map((id) => spawns.filter((s) => s.gen === Number(id))).map((list) => ({ all: list.length, got: list.filter((s) => has.has(s.dexId!)).length })),
    [spawns, has],
  );

  const found = useMemo(() => (search.trim() ? spawns.filter((s) => matchPokemon(s, search) >= 0) : spawns), [spawns, search]);
  const { list: fitting, counts } = useMemo(() => applyFilters(found, { type: types, gen }, (s) => ({ type: s.types, gen: [String(s.gen)] })), [found, types, gen]);
  const list = useMemo(() => {
    const kept = fitting.filter(({ dexId }) => (show === 'missing' ? !listed.has(dexId!) : show === 'caught' ? listed.has(dexId!) : show === 'evolve' ? listedReady.has(dexId!) : true));
    return sort ? [...kept].sort((a, b) => getEase(a) - getEase(b)) : kept;
  }, [fitting, show, listed, listedReady, sort]);

  const active = [
    ...types.map((type) => ({ label: t.typeNames[type], clear: () => setTypes(types.filter((other) => other !== type)) })),
    sort && { label: d.sorts.easy, clear: () => setSort('') },
  ].filter((x) => x !== '');
  const filtered = Boolean(search.trim() || gen || types.length);
  const clearFilters = () => {
    setGen('');
    setTypes([]);
    setSort('');
  };

  const nameOf = useCallback((dexId: number, form?: string) => `${byDex.get(dexId)?.name ?? ''}${form ? ` (${form.replace(/-/g, ' ')})` : ''}`, [byDex]);
  const toggle = useCallback(
    (entry: SpawnEntry) => {
      const on = !has.has(entry.dexId!);
      if (shiny) {
        const ids = setShinies([entry.dexId!], on);
        setTicked({ ids, on, text: on ? d.ticked(`Shiny ${entry.name}`) : d.unticked(`Shiny ${entry.name}`), also: on ? setCaught(ids, true) : [] });
        return;
      }
      const ids = setCaught([entry.dexId!], on);
      setTicked({ ids, on, text: on ? d.ticked(entry.name) : d.unticked(entry.name), of: on ? entry.dexId! : undefined });
    },
    [d, has, shiny],
  );
  const openEntry = useCallback((entry: SpawnEntry) => (show === 'evolve' ? onOpenEvolution : shiny ? onOpenShiny : onDetailChange)(entry.dexId!), [show, shiny, onOpenEvolution, onOpenShiny, onDetailChange]);
  const many = (ids: number[], on: boolean) => {
    const changed = setCaught(ids, on);
    setTicked({ ids: changed, on, text: on ? d.tickedMany(changed.length) : d.untickedMany(changed.length) });
  };
  const line = ticked?.of && steps ? getLine(steps, ticked.of).filter((id) => !has.has(id)) : [];

  const left = list.filter((s) => !has.has(s.dexId!)).map((s) => s.dexId!);
  const kept = list.filter((s) => has.has(s.dexId!)).map((s) => s.dexId!);
  const room = HUNT_SIZE - hunt.count;
  const wanted =
    show === 'missing' && !shiny && steps
      ? list.filter((s) => s.biomes.length > 0 && !hasLegendaryGuide(s) && !hunt.has({ dexId: s.dexId! }) && needsHunt(steps, ready, has, s.dexId!)).slice(0, Math.max(0, room)).map((s) => ({ dexId: s.dexId! }))
      : [];
  const views = [
    { id: '', label: d.views.all, count: spawns.length },
    { id: 'missing', label: d.views.missing, count: shiny ? undefined : spawns.length - caught.length },
    { id: 'evolve', label: d.views.evolve, count: ready.size },
    { id: 'caught', label: d.views.caught, count: caught.length },
  ] as const;
  const detail = detailDexId ? byDex.get(detailDexId) : undefined;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={d.title} subtitle={d.subtitle} />
      <div role="group" aria-label={d.set} className="mb-4 grid grid-cols-2 gap-1.5 sm:max-w-md sm:gap-2">
        {(['', ...SETS] as const).map((id) => {
          const Icon = id ? Sparkles : BookCheck;
          return (
            <Choice key={id} active={set === id} accent={id ? 'yellow' : 'rose'} onClick={() => setSet(id)} className="flex min-h-13 items-center gap-2 px-3 text-left text-base">
              <Icon aria-hidden className="h-5 w-5 shrink-0" />
              <span className="min-w-0 flex-1">{d.sets[id || 'normal']}</span>
              <span className="shrink-0 font-extrabold tabular-nums">{(id ? shinies : normal).length.toLocaleString('en-US')}</span>
            </Choice>
          );
        })}
      </div>
      <DexProgress gens={gens} shiny={shiny} value={gen} onChange={setGen} t={t} />

      <div role="group" aria-label={d.show} className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2">
        {views.map(({ id, label, count }) => (
          <Choice key={id} active={show === id} accent={accent} onClick={() => setShow(id)} className="flex min-h-13 items-center justify-between gap-2 px-3 text-left sm:text-sm">
            <span className="min-w-0">{label}</span>
            {count !== undefined && <span className="shrink-0 text-base font-extrabold tabular-nums">{count.toLocaleString('en-US')}</span>}
          </Choice>
        ))}
      </div>

      <Panel raised className="mt-4">
        <FilterBar id="dex-filters" search={search} onSearch={setSearch} active={active} accent={accent} found={list.length} t={t}>
          <TypePairFilter value={types} onChange={setTypes} counts={counts.type} t={t} />
          <div className="sm:max-w-sm">
            <ChoiceRow
              label={d.sort}
              value={sort}
              options={[
                { id: '', label: d.sorts.number },
                { id: 'easy', label: d.sorts.easy },
              ]}
              onChange={setSort}
              accent={accent}
            />
          </div>
        </FilterBar>
        <SearchHints tab="dex" query={search} onQuery={setSearch} found={list.length} filtered={Boolean(show || gen || types.length)} onClearFilters={() => (clearFilters(), setShow(''))} countAll={() => found.length} lang={lang} t={t} />
      </Panel>

      <div id={getResultsId('dex-filters')} tabIndex={-1} className="my-4 flex min-h-11 scroll-mt-32 flex-wrap items-center gap-2 text-sm font-medium text-slate-300 outline-none">
        <span className="mr-auto">{list.length > 0 && t.resultsCount(Math.min(visible, list.length), list.length)}</span>
        {(filtered || sort) && <ClearButton onClick={() => (clearFilters(), setSearch(''))}>{t.resetFilters}</ClearButton>}
        {/* All of them at once only for a part of the list: nobody has just caught a thousand. Shinies come one by one. */}
        {!shiny && show !== 'caught' && filtered && left.length > 1 && (
          <button type="button" onClick={() => many(left, true)} className={`${ACTION} bg-slate-800 text-white hover:bg-slate-700`}>
            <CheckCheck aria-hidden className="h-4.5 w-4.5 shrink-0 text-emerald-300" />
            {d.tickAll(left.length)}
          </button>
        )}
        {!shiny && show === 'caught' && kept.length > 1 && (
          <button type="button" onClick={() => many(kept, false)} className={`${ACTION} bg-slate-800 text-white hover:bg-slate-700`}>
            {d.untickAll(kept.length)}
          </button>
        )}
        {!shiny && show === 'missing' && (wanted.length > 0 || room <= 0) && (
          <button type="button" disabled={!wanted.length} onClick={() => hunt.open(wanted)} className={`${ACTION} bg-lime-400 text-slate-950 enabled:hover:bg-lime-300`}>
            <MapIcon aria-hidden className="h-4.5 w-4.5 shrink-0" />
            {wanted.length ? d.huntFirst(wanted.length) : t.hunt.fullShort}
          </button>
        )}
      </div>

      {show === 'evolve' && evolution.failed ? (
        <LoadError onRetry={evolution.retry} t={t} />
      ) : show === 'evolve' && !steps ? (
        <div role="status" aria-label={t.detailsLoading} className="h-60 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : list.length ? (
        <>
          {/* Stays in sight below the top of the site, to switch anywhere in the list. */}
          <div role="group" aria-label={d.tap} className="sticky top-[7.6rem] z-20 -mx-4 mb-3 bg-slate-950 px-4 py-2 sm:-mx-6 sm:px-6 lg:top-[4.6rem]">
            <div className="grid max-w-md grid-cols-2 gap-1 rounded-xl border border-slate-600 bg-slate-900 p-1">
              {(['', ...TAPS] as const).map((id) => {
                const Icon = id ? BookOpen : CheckSquare;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={tap === id}
                    onClick={() => setTap(id)}
                    className={`flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-lg px-2 text-sm font-bold leading-tight cursor-pointer ${tap === id ? `${shiny ? 'bg-yellow-300' : 'bg-rose-300'} text-slate-950` : 'text-white hover:bg-slate-800'}`}
                  >
                    <Icon aria-hidden className="h-4.5 w-4.5 shrink-0" />
                    {id ? d.tapLook : d.tapTick}
                  </button>
                );
              })}
            </div>
          </div>
          <ul className="grid auto-rows-fr grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 md:grid-cols-6 lg:grid-cols-8">
            {list.slice(0, visible).map((entry) => {
              const from = show === 'evolve' ? listedReady.get(entry.dexId!)?.from : undefined;
              return <DexTile key={`${entry.id}${set}`} entry={entry} shiny={shiny} caught={has.has(entry.dexId!)} note={from && d.from(nameOf(...from))} opens={tap ? (from ? t.evolution.open : shiny ? t.shiny.open : t.detailOpen) : undefined} onTap={tap ? openEntry : toggle} t={t} />;
            })}
          </ul>
          <MoreButton left={list.length - visible} onClick={() => setVisible((n) => n + PAGE_SIZE)} accent={accent} className="mt-6" t={t} />
        </>
      ) : (
        !search.trim() && (
          <EmptyBox
            title={filtered ? t.noResults : show === 'missing' ? d.complete : show === 'caught' ? (shiny ? d.noneShiny : d.noneCaught) : d.noneReady}
            hint={filtered ? undefined : show === 'caught' ? d.noneCaughtHint : show === 'evolve' ? d.noneReadyHint : undefined}
          />
        )
      )}
      <PageNotes notes={d.notes} className="mt-6" t={t} />

      {ticked && ticked.ids.length > 0 && !detail && (
        <TickedBar
          text={ticked.text}
          line={line.map((id) => nameOf(id))}
          onLine={() => {
            const more = setCaught(line, true);
            setTicked({ ids: [...ticked.ids, ...more], on: true, text: d.tickedMany(ticked.ids.length + more.length) });
          }}
          onUndo={() => {
            (shiny ? setShinies : setCaught)(ticked.ids, !ticked.on);
            if (ticked.also) setCaught(ticked.also, false);
            setTicked(null);
          }}
          onClose={() => setTicked(null)}
          t={t}
        />
      )}
      {detail && (
        <PokemonDetailModal
          pokemon={detail}
          onOpenBuilds={onOpenBuilds}
          onOpenFood={onOpenFood}
          onOpenLegendary={onOpenLegendary}
          onOpenShiny={onOpenShiny}
          onClose={() => onDetailChange(null)}
          onTypeClick={(type) => {
            onDetailChange(null);
            setTypes([type]);
          }}
          lang={lang}
          t={t}
        />
      )}
    </section>
  );
};
