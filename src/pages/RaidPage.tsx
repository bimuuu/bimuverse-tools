import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, ChevronDown, Gift, RotateCcw, Search, Swords, X } from 'lucide-react';
import type { Language, PokemonType, RaidBoss, RaidSelection, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { useRaid } from '../utils/pokemonDetails';
import { KIND_STYLES, RAID_STARS, fits, formatPercent } from '../utils/raid';
import { normalizeName } from '../utils/searchName';
import { ALL_TYPES } from '../utils/typeEffectiveness';
import { FilterSelect } from '../components/FilterSelect';
import { PokemonCard } from '../components/pokemon/PokemonCard';
import { PokemonDetailModal } from '../components/pokemon/PokemonDetailModal';
import { RaidBossModal } from '../components/raid/RaidBossModal';
import { TierPanel } from '../components/raid/TierPanel';
import { useFilter } from '../utils/pageFilters';
import { BackToClose } from '../utils/pageHistory';

interface RaidPageProps {
  spawns: SpawnEntry[];
  selection: RaidSelection;
  onChange: (selection: RaidSelection) => void;
  onJumpToSpawnType: (type: PokemonType) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenFood: (dexId: number, form?: string) => void;
  onOpenShiny: (dexId: number) => void;
  onOpenLegendary: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const PAGE_SIZE = 30;

export const RaidPage: React.FC<RaidPageProps> = ({ spawns, selection, onChange, onJumpToSpawnType, onOpenBuilds, onOpenFood, onOpenShiny, onOpenLegendary, lang, t }) => {
  const r = t.raid;
  const { tier, type, dexId } = selection;
  const { data, failed, retry } = useRaid();
  const [search, setSearch] = useFilter('raid', 'q');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [statsId, setStatsId] = useState<number | null>(null);
  useEffect(() => setVisible(PAGE_SIZE), [search, tier, type]);

  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId, s])), [spawns]);
  const groups = useMemo(() => {
    const map = new Map<number, RaidBoss[]>();
    for (const b of data?.bosses ?? []) map.set(b.dexId, [...(map.get(b.dexId) ?? []), b]);
    return map;
  }, [data]);
  const results = useMemo(() => {
    const query = normalizeName(search);
    return [...groups]
      .filter(([id]) => !query || normalizeName(byDex.get(id)!.name).includes(query))
      .map(([id, list]) => ({ id, list: list.filter((b) => fits(b, { tier, type })) }))
      .filter(({ list }) => list.length > 0);
  }, [groups, byDex, search, tier, type]);

  const open = dexId ? groups.get(dexId) : undefined;
  const stats = statsId === null ? undefined : byDex.get(statsId);
  const hasFilters = Boolean(search || tier || type);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{r.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{r.subtitle}</p>
      </div>

      {failed ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button type="button" onClick={retry} className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer">
            {t.retry}
          </button>
        </div>
      ) : !data ? (
        <div role="status" aria-label={t.detailsLoading} className="animate-pulse">
          <div className="h-36 rounded-2xl bg-slate-800/60" />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="h-56 rounded-2xl bg-slate-800/60" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg lg:grid-cols-[1fr_16rem] lg:items-end">
            <div>
              <p id="raid-stars" className="mb-1 text-[12px] font-medium text-slate-400">
                {r.stars}
              </p>
              <div role="group" aria-labelledby="raid-stars" className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
                {RAID_STARS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={tier === n}
                    onClick={() => onChange({ ...selection, tier: tier === n ? undefined : n })}
                    className={`flex min-h-12 flex-col items-center justify-center rounded-xl border leading-tight transition-colors cursor-pointer ${
                      tier === n ? 'border-rose-400 bg-rose-400 text-slate-950' : 'border-slate-700/80 bg-slate-950/90 text-white hover:border-rose-400/60'
                    }`}
                  >
                    <span className="text-sm font-bold">{n}★</span>
                    <span className={`text-[12px] font-medium ${tier === n ? '' : 'text-slate-400'}`}>Lv. {data.tiers[n - 1].level}</span>
                  </button>
                ))}
              </div>
            </div>
            <FilterSelect
              id="raid-type"
              label={r.crystal}
              value={type ?? ''}
              onChange={(v) => onChange({ ...selection, type: (v as PokemonType) || undefined })}
              options={ALL_TYPES.map((x) => ({ value: x, label: t.typeNames[x] }))}
              allLabel={t.allOption}
              accent="rose"
            />
          </div>

          {tier || type ? <TierPanel data={data} tier={tier} type={type} lang={lang} t={t} /> : <p className="mt-3 text-sm text-slate-400">{r.startHint}</p>}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">{r.bosses}</h2>
              <p className="mt-0.5 text-sm text-slate-400">{r.bossesHint}</p>
            </div>
            <div className="relative w-full sm:w-80 sm:shrink-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={r.search}
                aria-label={r.search}
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2 pl-9 pr-9 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-rose-400"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label={t.clearSearch}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="my-4 flex min-h-7 items-center justify-between gap-2 text-xs font-medium text-slate-400">
            <span>{r.count(results.length, groups.size)}</span>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  onChange({});
                }}
                className="min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-semibold text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.resetFilters}
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-16 text-center">
              <p className="text-base font-bold text-slate-200">{r.noResults}</p>
              <p className="mt-1 text-sm text-slate-400">{r.noResultsHint}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.slice(0, visible).map(({ id, list }) => {
                const own = [...new Set(list.flatMap((b) => b.loot ?? []).map(([x]) => (lang === 'th' && data.items[x].th) || data.items[x].en))];
                return (
                  <PokemonCard
                    key={id}
                    entry={byDex.get(id)!}
                    onTypeClick={onJumpToSpawnType}
                    onOpenDetail={(x) => onChange({ ...selection, dexId: x })}
                    openLabel={r.open}
                    openIcon={Swords}
                    body={
                      <div className="flex flex-col gap-1.5 text-xs text-slate-300">
                        {[...new Set(list.map((b) => b.tier))].map((n) => {
                          const same = list.filter((b) => b.tier === n);
                          return (
                            <div key={n} className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-md border border-amber-400/50 bg-amber-400/15 px-1.5 py-0.5 text-[12px] font-bold text-amber-200">{n}★</span>
                              {(['mega', 'gmax'] as const)
                                .filter((k) => same.some((b) => b.kind === k))
                                .map((k) => (
                                  <span key={k} className={`rounded-md border px-1.5 py-0.5 text-[12px] font-semibold ${KIND_STYLES[k]}`}>
                                    {r.kinds[k]}
                                  </span>
                                ))}
                              <span>{r.cardChance(formatPercent(same.reduce((sum, b) => sum + b.chance, 0)))}</span>
                            </div>
                          );
                        })}
                        {own.length > 0 && (
                          <p className="flex items-start gap-2">
                            <Gift className="mt-px h-3.5 w-3.5 shrink-0 text-amber-300" />
                            <span className="line-clamp-1">{own.join(', ')}</span>
                          </p>
                        )}
                      </div>
                    }
                    action={
                      <button
                        type="button"
                        onClick={() => setStatsId(id)}
                        className="relative z-10 min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 py-1 text-[12px] font-semibold text-slate-300 hover:border-violet-400/60 hover:text-violet-200 cursor-pointer"
                      >
                        <BarChart3 className="h-3.5 w-3.5" />
                        {t.detailOpen}
                      </button>
                    }
                    t={t}
                  />
                );
              })}
            </div>
          )}
          {results.length > visible && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setVisible((n) => n + PAGE_SIZE)}
                className="min-h-10 rounded-xl border border-slate-700 bg-slate-800/80 px-5 text-sm font-semibold text-slate-200 hover:border-rose-400/60 hover:bg-slate-800 cursor-pointer"
              >
                {r.more(Math.min(PAGE_SIZE, results.length - visible))}
              </button>
            </div>
          )}

          <details className="group mt-8 rounded-2xl border border-slate-800 bg-slate-900/60 px-4">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-slate-200 [&::-webkit-details-marker]:hidden">
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
              {r.rulesTitle}
            </summary>
            <ul className="list-disc space-y-1.5 pb-4 pl-5 text-sm text-slate-300">
              {r.rules(data).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </details>
        </>
      )}

      {data && open && (
        <RaidBossModal
          key={dexId}
          data={data}
          pokemon={byDex.get(dexId!)!}
          bosses={open}
          selection={selection}
          onClose={() => onChange({ ...selection, dexId: undefined })}
          onOpenStats={() => setStatsId(dexId!)}
          onOpenBuilds={onOpenBuilds}
          onOpenLegendary={onOpenLegendary}
          lang={lang}
          t={t}
        />
      )}
      {stats && <BackToClose onClose={() => setStatsId(null)} />}
      {stats && (
        <PokemonDetailModal
          pokemon={stats}
          onOpenBuilds={onOpenBuilds}
          onOpenFood={onOpenFood}
          onOpenShiny={onOpenShiny}
          onOpenLegendary={onOpenLegendary}
          onClose={() => setStatsId(null)}
          onTypeClick={onJumpToSpawnType}
          lang={lang}
          t={t}
        />
      )}
    </section>
  );
};
