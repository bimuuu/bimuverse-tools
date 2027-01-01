import React, { useMemo, useState } from 'react';
import type { BaseStats, BreedingSelection, Language, MoveInfo, MoveLearner, MovesData, PokemonType, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { applyFilters } from '../../utils/filterCounts';
import { getThaiEffect } from '../../utils/battleTerms';
import { countWays, getLearnWays, getMainWay, LEARN_WAYS, type LearnBy } from '../../utils/moves';
import { useMoveLearners } from '../../utils/pokemonDetails';
import { hasThai, matchPokemon } from '../../utils/searchName';
import { FilterBar, TypeFilter } from '../FilterParts';
import { TYPE_LOOKS } from '../cardLooks';
import { Choice } from '../Choices';
import { Fold, WindowHeader } from '../WindowParts';
import { BasicsButton } from '../basics/BasicsButton';
import { LearnWay } from './LearnWay';
import { MoveEffects } from './MoveEffects';
import { ClearButton } from '../ClearButton';
import { LoadError } from '../LoadError';
import { MoreButton } from '../MoreButton';
import { GoToButtons } from '../pokemon/GoToButtons';
import { PokemonRow } from '../pokemon/PokemonRow';

interface MoveDetailProps {
  id: string;
  data: MovesData;
  info: MoveInfo;
  byDex: Map<number, SpawnEntry>;
  onOpenSpawn: (name: string) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenBreeding: (selection: BreedingSelection) => void;
  lang: Language;
  t: Translations;
}

const SHOWN = 20;

interface Row {
  key: string;
  dex: number;
  form?: string;
  learner: MoveLearner;
  entry: SpawnEntry;
  types: PokemonType[];
  stats?: BaseStats | null;
  sprite: string;
  ways: LearnBy[];
}

/** One move: the easiest way to teach it, then every Pokémon it works for. */
export const MoveDetail: React.FC<MoveDetailProps> = ({ id, data, info, byDex, onOpenSpawn, onOpenBuilds, onOpenBreeding, lang, t }) => {
  const x = t.movesPage;
  const move = data.moves[id];
  const { data: learners, failed, retry } = useMoveLearners(id);
  const [query, setQuery] = useState('');
  const [type, setType] = useState<PokemonType | ''>('');
  const [way, setWay] = useState<LearnBy | ''>('');
  const [visible, setVisible] = useState(SHOWN);
  const [openKey, setOpenKey] = useState<string | null>(null);

  const rows = useMemo(
    () =>
      (learners ?? [])
        .flatMap((learner): Row[] => {
          const [dex, , , form] = learner;
          const entry = byDex.get(dex);
          if (!entry) return [];
          const own = form ? data.forms[`${dex}/${form}`] : undefined;
          return [
            {
              key: `${dex}/${form ?? ''}`,
              dex,
              form,
              learner,
              entry,
              types: own?.types ?? entry.types,
              stats: own?.baseStats ?? entry.baseStats,
              sprite: own?.sprite ?? entry.sprite,
              ways: getLearnWays(move, learner),
            },
          ];
        })
        // Those that nothing can teach it come last.
        .sort((a, b) => Number(a.ways[0] === 'star') - Number(b.ways[0] === 'star') || (move.stat ? (b.stats?.[move.stat] ?? 0) - (a.stats?.[move.stat] ?? 0) : 0) || a.dex - b.dex),
    [learners, byDex, data, move],
  );
  const wayCounts = useMemo(() => countWays(rows), [rows]);
  const main = getMainWay(wayCounts);
  const others = LEARN_WAYS.filter((w) => w !== main && wayCounts.has(w));
  const text = query.trim();
  const { list: shown, counts: left } = applyFilters(
    rows.filter((r) => !text || matchPokemon(r.entry, text) >= 0),
    { way, type },
    (r) => ({ way: r.ways, type: r.types }),
  );
  const filtered = Boolean(text || type || way);
  const change = (set: () => void) => {
    set();
    setVisible(SHOWN);
    setOpenKey(null);
  };
  const nameOf = (r: Row) => (r.form ? `${r.entry.name} (${r.form.replace(/-/g, ' ')})` : r.entry.name);

  const look = TYPE_LOOKS[info.type];
  const numbers: [label: string, value: string | number][] = [];
  if (info.power !== undefined) numbers.push([t.movePower, info.power]);
  if (info.accuracy || info.category !== 'status') numbers.push([t.moveAccuracy, info.accuracy ? `${info.accuracy}%` : x.neverMisses]);
  numbers.push(['PP', info.pp]);

  return (
    <article className="flex flex-col gap-4">
      <WindowHeader
        look={look}
        icon={look.icon}
        title={info.name}
        subtitle={lang === 'th' ? move.th : undefined}
        note={`${t.typeNames[info.type]} · ${t.moveCategories[info.category]}`}
      />
      <div className="flex flex-col gap-3">
        <dl className="grid auto-cols-fr grid-flow-col gap-2">
          {numbers.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-slate-800 px-2 py-2.5 text-center">
              <dt className="text-[13px] font-semibold text-slate-300">{label}</dt>
              <dd className="mt-0.5 text-xl font-extrabold leading-7 tabular-nums text-white sm:text-2xl sm:leading-8">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-center gap-1.5 empty:hidden">
          <MoveEffects move={move} info={info} t={t} />
        </div>
        <p className="text-base leading-relaxed text-slate-100">{(lang === 'th' && getThaiEffect('move', id)) || info.desc}</p>
        <BasicsButton id={id} desc={info.desc} t={t} />
        {info.priority ? (
          <p className={`rounded-xl px-3 py-2 text-sm font-semibold ${info.priority > 0 ? 'bg-yellow-300/15 text-yellow-100' : 'bg-rose-400/15 text-rose-100'}`}>{t.movePriorityHint(info.priority)}</p>
        ) : null}
      </div>

      {failed ? (
        <LoadError onRetry={retry} t={t} />
      ) : !learners ? (
        <div role="status" aria-label={t.detailsLoading} className="h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <>
          {main && (
            <section aria-label={x.howTitle}>
              <h3 className="mb-2 text-lg font-bold text-white">{x.howTitle}</h3>
              <LearnWay way={main} id={id} move={move} type={info.type} count={wayCounts.get(main)} easiest={main !== 'star'} t={t} />
              {others.length > 0 && (
                <div className="mt-2">
                  <Fold label={x.otherWays(others.length)}>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {others.map((w) => (
                        <LearnWay key={w} way={w} id={id} move={move} type={info.type} count={wayCounts.get(w)} t={t} />
                      ))}
                    </div>
                  </Fold>
                </div>
              )}
            </section>
          )}

          <section aria-labelledby="move-learners">
            <h3 id="move-learners" className="text-lg font-bold text-white">
              {x.whoTitle(move.count)}
            </h3>
            <p className="mb-3 mt-0.5 text-sm text-slate-300">
              {move.stat && rows.length > 1 && `${x.sortedBy(t.statLabels[move.stat])} · `}
              {x.whoHint}
            </p>
            {rows.length > 6 && (
              <div className="mb-3 flex flex-col gap-3">
                {wayCounts.size > 1 && (
                  <div role="group" aria-label={x.wayLabel} className="flex flex-wrap gap-1.5">
                    {(['', ...wayCounts.keys()] as (LearnBy | '')[]).map((w) => (
                      <Choice key={w} active={way === w} accent="green" onClick={() => change(() => setWay(w))}>
                        {w ? x.ways[w] : t.moveSources.all} <span className="tabular-nums opacity-75">{w ? wayCounts.get(w) : move.count}</span>
                      </Choice>
                    ))}
                  </div>
                )}
                <div>
                  <FilterBar
                    id="move-learner-filters"
                    search={query}
                    onSearch={(value) => change(() => setQuery(value))}
                    active={type ? [{ label: t.typeNames[type], clear: () => change(() => setType('')) }] : []}
                    accent="green"
                    folded
                    t={t}
                  >
                    <TypeFilter value={type} onChange={(value) => change(() => setType(value))} counts={left.type} narrow t={t} />
                  </FilterBar>
                </div>
                {filtered && (
                  <div className="flex items-center justify-between gap-2">
                    <p role="status" className="text-sm text-slate-300">
                      {x.pokemonCount(new Set(shown.map((r) => r.dex)).size)}
                    </p>
                    <ClearButton
                      onClick={() =>
                        change(() => {
                          setQuery('');
                          setType('');
                          setWay('');
                        })
                      }
                    >
                      {t.resetFilters}
                    </ClearButton>
                  </div>
                )}
              </div>
            )}

            {shown.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-700 px-4 py-6 text-center text-sm text-slate-300">{x.noPokemon}</p>
            ) : (
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {shown.slice(0, visible).map((r) => {
                  const open = openKey === r.key;
                  const [, level] = r.learner;
                  // The way it is filtered by, or else the easiest.
                  const told = way || r.ways[0];
                  const stab = info.category !== 'status' && r.types.includes(info.type);
                  return (
                    <PokemonRow
                      key={r.key}
                      name={nameOf(r)}
                      otherName={hasThai(text) ? r.entry.th : undefined}
                      sprite={r.sprite}
                      types={r.types}
                      note={
                        <>
                          {told && (told === 'level' ? x.atLevel(level) : x.ways[told])}
                          {stab && <strong className="font-bold text-emerald-300"> · STAB</strong>}
                        </>
                      }
                      side={
                        move.stat &&
                        r.stats && (
                          <span className="shrink-0 text-center">
                            <span className="block text-xl font-extrabold leading-none tabular-nums text-white">{r.stats[move.stat]}</span>
                            <span className="text-xs font-semibold text-slate-300">{t.statLabels[move.stat]}</span>
                          </span>
                        )
                      }
                      open={open}
                      onToggle={() => setOpenKey(open ? null : r.key)}
                      accent="green"
                      t={t}
                    >
                      {r.ways.map((w, i) => (
                        <LearnWay
                          key={w}
                          way={w}
                          id={id}
                          move={move}
                          type={info.type}
                          pokemon={{ name: nameOf(r), level }}
                          easiest={i === 0 && w !== 'star'}
                          onBreed={() => onOpenBreeding({ dexId: r.dex, form: r.form, moves: [id] })}
                          t={t}
                        />
                      ))}
                      <GoToButtons onOpenBuilds={() => onOpenBuilds(r.dex, r.form)} onOpenSpawn={() => onOpenSpawn(r.entry.name)} t={t} />
                    </PokemonRow>
                  );
                })}
              </ul>
            )}
            <MoreButton left={shown.length - visible} onClick={() => setVisible(visible + SHOWN * 2)} accent="green" className="mt-3" t={t} />
          </section>
        </>
      )}
    </article>
  );
};
