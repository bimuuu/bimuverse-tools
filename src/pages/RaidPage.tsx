import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, Flag, Gem, Gift, Star, Swords, X } from 'lucide-react';
import type { Language, PokemonType, RaidBoss, RaidSelection, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { DEFAULT_LEVEL } from '../utils/evaluateMember';
import { getLevelCap, type JourneySelection } from '../utils/journey';
import { useJourney, useRaid } from '../utils/pokemonDetails';
import type { TeamMember } from '../utils/team';
import { KIND_STYLES, RAID_STARS, fits, formatPercent, getTierFor } from '../utils/raid';
import { matchPokemon } from '../utils/searchName';
import { PageNotes } from '../components/PageNotes';
import { TypeButtons } from '../components/TypeButtons';
import { TYPE_LOOKS } from '../components/cardLooks';
import { PokemonCard } from '../components/pokemon/PokemonCard';
import { PokemonDetailModal } from '../components/pokemon/PokemonDetailModal';
import { RaidBossModal } from '../components/raid/RaidBossModal';
import { RaidTeam } from '../components/raid/RaidTeam';
import { TierPanel } from '../components/raid/TierPanel';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { useShownCount } from '../utils/shownCount';
import { BackToClose } from '../utils/pageHistory';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { MoreButton } from '../components/MoreButton';
import { SearchBox } from '../components/SearchBox';
import { useByDex } from '../utils/byDex';

interface RaidPageProps {
  spawns: SpawnEntry[];
  selection: RaidSelection;
  journey: JourneySelection;
  /** The visitor's own team. */
  team: TeamMember[];
  onOpenJourney: () => void;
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

export const RaidPage: React.FC<RaidPageProps> = ({ spawns, selection, journey, team, onOpenJourney, onChange, onJumpToSpawnType, onOpenBuilds, onOpenFood, onOpenShiny, onOpenLegendary, lang, t }) => {
  const r = t.raid;
  const { tier, type, dexId } = selection;
  const { data, failed, retry } = useRaid();
  const { data: path } = useJourney();
  const cap = path && getLevelCap(path, journey);
  const fitting = data && cap ? getTierFor(data, cap) : undefined;
  const [search, setSearch] = useFilter('raid', 'q');
  const [visible, setVisible] = useShownCount('raid', PAGE_SIZE, [search, tier, type]);
  const [statsId, setStatsId] = useState<number | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const TypeIcon = type ? TYPE_LOOKS[type].icon : Gem;
  // A link in the stats window can lead back to this page.
  useEffect(() => setStatsId(null), [selection]);

  const byDex = useByDex(spawns);
  const groups = useMemo(() => {
    const map = new Map<number, RaidBoss[]>();
    for (const b of data?.bosses ?? []) map.set(b.dexId, [...(map.get(b.dexId) ?? []), b]);
    return map;
  }, [data]);
  const results = useMemo(() => {
    const query = search.trim();
    return [...groups]
      .filter(([id]) => !query || matchPokemon(byDex.get(id)!, query) >= 0)
      .map(([id, list]) => ({ id, list: list.filter((b) => fits(b, { tier, type })) }))
      .filter(({ list }) => list.length > 0);
  }, [groups, byDex, search, tier, type]);

  const open = dexId ? groups.get(dexId) : undefined;
  const stats = statsId === null ? undefined : byDex.get(statsId);
  const hasFilters = Boolean(search || tier || type);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={r.title} subtitle={r.subtitle} />

      {failed ? (
        <LoadError onRetry={retry} t={t} />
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
          <Panel raised className="flex flex-col gap-4">
            <div>
              <p id="raid-stars" className="mb-1.5 text-sm font-semibold text-slate-200">
                {r.stars}
              </p>
              <div role="group" aria-labelledby="raid-stars" className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
                {RAID_STARS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={tier === n}
                    // The crystals of 7 stars are not chosen by type: their bosses keep their own.
                    onClick={() => onChange({ type: n === 7 ? undefined : type, tier: tier === n ? undefined : n })}
                    className={`flex min-h-13 flex-col items-center justify-center overflow-hidden rounded-xl border-2 leading-tight cursor-pointer ${
                      tier === n ? 'border-rose-300 bg-rose-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-rose-300/70'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 text-lg font-extrabold">
                      {n}
                      <Star aria-label="★" className={`h-4 w-4 ${tier === n ? 'fill-slate-950 text-slate-950' : 'fill-amber-300 text-amber-300'}`} />
                    </span>
                    <span className={`text-xs font-semibold ${tier === n ? '' : 'text-slate-300'}`}>Lv. {data.tiers[n - 1].level}</span>
                    {fitting && <span className={`mt-1 w-full px-0.5 py-0.5 text-center text-xs font-extrabold text-slate-950 ${n === fitting ? 'bg-emerald-300' : 'invisible'}`}>{r.forYou}</span>}
                  </button>
                ))}
              </div>
              {path && !tier && !type && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl bg-slate-800/80 px-3 py-2.5">
                  {cap && fitting ? (
                    <p className="text-[15px] font-bold leading-snug text-white">
                      {r.forYouText(cap, fitting)}
                      <span className="block text-[13px] font-medium text-slate-300">{r.forYouNote}</span>
                    </p>
                  ) : (
                    <>
                      <p className="min-w-0 text-sm font-semibold leading-snug text-slate-100">{r.noProgress}</p>
                      <button type="button" onClick={onOpenJourney} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-300 px-3.5 text-sm font-bold text-slate-950 hover:bg-emerald-200 cursor-pointer">
                        <Flag aria-hidden className="h-4 w-4 shrink-0" />
                        {r.setProgress}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
            {(tier !== 7 || type) && (
              <div>
                <p className="mb-1.5 text-sm font-semibold text-slate-200">{r.crystal}</p>
                {/* On phones the buttons make way for the answer once a type is chosen. */}
                {type && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...selection, type: undefined })}
                    className={`flex min-h-12 w-full items-center gap-2.5 rounded-xl px-3.5 text-left text-base font-extrabold text-slate-950 cursor-pointer sm:hidden ${TYPE_LOOKS[type].tile}`}
                  >
                    <TypeIcon aria-hidden className="h-6 w-6 shrink-0" />
                    <span className="flex-1">{t.typeNames[type]}</span>
                    <span className="inline-flex items-center gap-1 text-sm font-bold">
                      {r.changeType}
                      <X aria-hidden className="h-4 w-4" />
                    </span>
                  </button>
                )}
                <TypeButtons
                  selected={type ? [type] : []}
                  onToggle={(x) => onChange({ ...selection, type: type === x ? undefined : x })}
                  label={r.crystal}
                  className={`grid-cols-2 min-[360px]:grid-cols-3 md:grid-cols-6 lg:grid-cols-9 ${type ? 'max-sm:hidden' : ''}`}
                  t={t}
                />
              </div>
            )}
          </Panel>

          {tier || type ? <TierPanel data={data} tier={tier} type={type} bossCount={results.length} onSeeBosses={() => listRef.current?.scrollIntoView()} team={type && team.length > 0 && <RaidTeam team={team} types={[type]} level={cap ?? DEFAULT_LEVEL} byDex={byDex} onOpenBuilds={onOpenBuilds} t={t} />} lang={lang} t={t} /> : <p className="mt-3 text-sm text-slate-400">{r.startHint}</p>}

          <div ref={listRef} className="mt-8 flex scroll-mt-36 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">{r.bosses}</h2>
              <p className="mt-0.5 text-sm text-slate-400">{r.bossesHint}</p>
            </div>
            <SearchBox value={search} onChange={setSearch} placeholder={r.search} accent="rose" className="w-full sm:w-80 sm:shrink-0" t={t} />
          </div>

          <SearchHints
            tab="raid"
            query={search}
            onQuery={setSearch}
            found={results.length}
            filtered={Boolean(tier || type)}
            onClearFilters={() => onChange({})}
            countAll={() => [...groups.keys()].filter((id) => matchPokemon(byDex.get(id)!, search) >= 0).length}
            lang={lang}
            t={t}
          />

          <div className="my-4 flex min-h-7 items-center justify-between gap-2 text-xs font-medium text-slate-400">
            <span>{results.length > 0 && r.count(results.length, groups.size)}</span>
            {hasFilters && (
              <ClearButton
                onClick={() => {
                  setSearch('');
                  onChange({});
                }}
                compact
              >
                {t.resetFilters}
              </ClearButton>
            )}
          </div>

          {results.length === 0 ? (
            <NoResults query={search} title={r.noResults} hint={r.noResultsHint} />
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
          <MoreButton left={results.length - visible} onClick={() => setVisible(visible + PAGE_SIZE)} accent="rose" className="mt-8" t={t} />

          <PageNotes notes={r.rules(data)} className="mt-8" t={t} />
        </>
      )}

      {data && open && (
        <RaidBossModal
          key={dexId}
          data={data}
          pokemon={byDex.get(dexId!)!}
          bosses={open}
          selection={selection}
          team={team}
          level={cap ?? DEFAULT_LEVEL}
          byDex={byDex}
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
