import React, { useMemo, useState } from 'react';
import { ChevronDown, MapPin, RotateCcw, Search, Wand2 } from 'lucide-react';
import type { BaseStats, BreedingSelection, Language, MoveInfo, MoveLearner, MovesData, PokemonType, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getThaiEffect } from '../../utils/battleTerms';
import { countWays, getLearnWays, getMainWay, LEARN_WAYS, type LearnBy } from '../../utils/moves';
import { useMoveLearners } from '../../utils/pokemonDetails';
import { hasThai, matchPokemon } from '../../utils/searchName';
import { ALL_TYPES } from '../../utils/typeEffectiveness';
import { FilterSelect } from '../FilterSelect';
import { PokemonSprite, TypeBadge } from '../TypeBadge';
import { LearnWay } from './LearnWay';
import { MoveNumbers } from './MoveNumbers';
import { PriorityBadge } from './PriorityBadge';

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
  const [type, setType] = useState('');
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
  const counts = useMemo(() => countWays(rows), [rows]);
  const main = getMainWay(counts);
  const others = LEARN_WAYS.filter((w) => w !== main && counts.has(w));
  const text = query.trim();
  const shown = rows.filter((r) => (!way || r.ways.includes(way)) && (!type || r.types.includes(type as PokemonType)) && (!text || matchPokemon(r.entry, text) >= 0));
  const filtered = Boolean(text || type || way);
  const change = (set: () => void) => {
    set();
    setVisible(SHOWN);
    setOpenKey(null);
  };
  const nameOf = (r: Row) => (r.form ? `${r.entry.name} (${r.form.replace(/-/g, ' ')})` : r.entry.name);

  return (
    <article className="flex flex-col gap-4">
      <header className="pr-14">
        <h2 className="text-2xl font-extrabold text-white">{info.name}</h2>
        {lang === 'th' && move.th && <p className="text-sm text-slate-400">{move.th}</p>}
        <MoveNumbers info={info} className="mt-2" t={t} />
        <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
          {(lang === 'th' && getThaiEffect('move', id)) || info.desc}
        </p>
        {info.priority ? (
          <p className={`mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-lg border-l-4 px-3 py-2 text-sm font-semibold ${info.priority > 0 ? 'border-yellow-300 bg-yellow-300/10 text-yellow-100' : 'border-rose-400 bg-rose-400/10 text-rose-100'}`}>
            <PriorityBadge priority={info.priority} t={t} />
            {t.movePriorityHint(info.priority)}
          </p>
        ) : null}
      </header>

      {failed ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button type="button" onClick={retry} className="min-h-10 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer sm:min-h-0">
            {t.retry}
          </button>
        </div>
      ) : !learners ? (
        <div role="status" aria-label={t.detailsLoading} className="h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <>
          {main && (
            <section aria-label={x.howTitle}>
              <h3 className="mb-2 text-base font-bold text-white">{x.howTitle}</h3>
              <LearnWay way={main} id={id} move={move} type={info.type} count={counts.get(main)} easiest={main !== 'star'} t={t} />
              {others.length > 0 && (
                <details className="group mt-2 rounded-xl border border-slate-800">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3 text-sm font-semibold text-slate-200 hover:text-white [&::-webkit-details-marker]:hidden">
                    {x.otherWays(others.length)}
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="grid gap-2 border-t border-slate-800 p-2 sm:grid-cols-2">
                    {others.map((w) => (
                      <LearnWay key={w} way={w} id={id} move={move} type={info.type} count={counts.get(w)} t={t} />
                    ))}
                  </div>
                </details>
              )}
            </section>
          )}

          <section aria-labelledby="move-learners">
            <h3 id="move-learners" className="text-base font-bold text-white">
              {x.whoTitle(move.count)}
            </h3>
            <p className="mb-3 mt-0.5 text-sm text-slate-400">
              {move.stat && rows.length > 1 && `${x.sortedBy(t.statLabels[move.stat])} · `}
              {x.whoHint}
            </p>
            {rows.length > 6 && (
              <div className="mb-3 flex flex-col gap-3">
                {counts.size > 1 && (
                  <div role="group" aria-label={x.wayLabel} className="flex flex-wrap gap-1.5">
                    {(['', ...counts.keys()] as (LearnBy | '')[]).map((w) => (
                      <button
                        key={w}
                        type="button"
                        aria-pressed={way === w}
                        onClick={() => change(() => setWay(w))}
                        className={`min-h-10 rounded-lg border px-2.5 text-xs font-semibold cursor-pointer sm:min-h-9 ${
                          way === w ? 'border-green-400 bg-green-400/20 text-green-100' : 'border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500 hover:text-white'
                        }`}
                      >
                        {w ? x.ways[w] : t.moveSources.all} <span className="font-normal text-slate-400">{w ? counts.get(w) : move.count}</span>
                      </button>
                    ))}
                  </div>
                )}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <label htmlFor="move-pokemon" className="mb-1 block text-[12px] font-medium text-slate-400">
                      {x.pokemonLabel}
                    </label>
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="move-pokemon"
                        type="text"
                        value={query}
                        onChange={(e) => change(() => setQuery(e.target.value))}
                        placeholder={x.pokemonPlaceholder}
                        className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 outline-none focus:border-green-400"
                      />
                    </div>
                  </div>
                  <FilterSelect
                    id="move-learner-type"
                    label={x.pokemonType}
                    value={type}
                    onChange={(value) => change(() => setType(value))}
                    options={ALL_TYPES.map((v) => ({ value: v, label: t.typeNames[v] }))}
                    allLabel={t.moveAllTypes}
                    accent="emerald"
                  />
                </div>
                {filtered && (
                  <div className="flex items-center justify-between gap-2">
                    <p role="status" className="text-sm text-slate-300">
                      {x.pokemonCount(new Set(shown.map((r) => r.dex)).size)}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        change(() => {
                          setQuery('');
                          setType('');
                          setWay('');
                        })
                      }
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-semibold text-slate-200 hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer sm:min-h-9"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {x.clear}
                    </button>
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
                  const stab = info.category !== 'status' && r.types.includes(info.type);
                  return (
                    <li key={r.key} className={open ? 'rounded-2xl border border-green-400/50 bg-green-400/5 p-1.5 sm:col-span-2' : ''}>
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenKey(open ? null : r.key)}
                        className="flex w-full items-center gap-2.5 rounded-xl border border-slate-700/70 bg-slate-950/50 px-2.5 py-2 text-left hover:border-green-400/60 hover:bg-slate-800/60 cursor-pointer"
                      >
                        <PokemonSprite src={r.sprite} alt="" className="h-12 w-12 shrink-0" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-white">{nameOf(r)}</span>
                          {hasThai(text) && <span className="block truncate text-xs text-slate-400">{r.entry.th}</span>}
                          <span className="mt-1 flex flex-wrap gap-1">
                            {r.types.map((v) => (
                              <TypeBadge key={v} type={v} label={t.typeNames[v]} />
                            ))}
                          </span>
                          <span className="mt-1 block truncate text-xs text-slate-300">
                            {r.ways.length ? (r.ways[0] === 'level' ? x.atLevel(level) : x.ways[r.ways[0]]) : ''}
                            {stab && <span className="font-semibold text-emerald-300"> · STAB</span>}
                          </span>
                        </span>
                        {move.stat && r.stats && (
                          <span className="shrink-0 text-right">
                            <span className="block text-base font-extrabold leading-none tabular-nums text-white">{r.stats[move.stat]}</span>
                            <span className="text-xs text-slate-400">{t.statLabels[move.stat]}</span>
                          </span>
                        )}
                        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
                      </button>
                      {open && (
                        <div className="mt-1.5 flex flex-col gap-1.5">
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
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => onOpenBuilds(r.dex, r.form)}
                              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-teal-500/50 bg-teal-500/15 px-2 text-xs font-semibold text-teal-100 hover:bg-teal-500/25 cursor-pointer"
                            >
                              <Wand2 className="h-4 w-4 shrink-0" />
                              {t.search.actions.builds}
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenSpawn(r.entry.name)}
                              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/25 cursor-pointer"
                            >
                              <MapPin className="h-4 w-4 shrink-0" />
                              {t.search.actions.spawns}
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            {shown.length > visible && (
              <button type="button" onClick={() => setVisible(visible + SHOWN * 2)} className="mt-3 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-800/60 text-sm font-semibold text-slate-200 hover:border-green-400/60 hover:text-white cursor-pointer">
                {t.loadMore} ({shown.length - visible})
              </button>
            )}
          </section>
        </>
      )}
    </article>
  );
};
