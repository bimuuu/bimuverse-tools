import React, { useDeferredValue, useMemo } from 'react';
import { ArrowRight, Ban, Cherry, CloudSun, Coins, Gauge, Heart, Search, Shield, ShieldCheck, Swords, TrendingUp, X, Zap, type LucideIcon } from 'lucide-react';
import type { HeldCard, HeldGoal, Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { countUsers, findHeld, HELD_GOALS, matchHeld, shortId } from '../utils/heldItems';
import { getItemWays } from '../utils/itemFinder';
import { formatMoney } from '../utils/money';
import { useFilter } from '../utils/pageFilters';
import { useShownCount } from '../utils/shownCount';
import { useHeld, useItems } from '../utils/pokemonDetails';
import { AreaCard } from '../components/AreaCard';
import { TYPE_LOOKS, type CardLook } from '../components/cardLooks';
import { ClearButton } from '../components/ClearButton';
import { HeldBadge } from '../components/held/HeldBadge';
import { HeldDetail } from '../components/held/HeldDetail';
import { ItemIcon } from '../components/items/ItemIcon';
import { getWayLine, placeName, type WayTexts } from '../components/items/WayDetails';
import { LoadError } from '../components/LoadError';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { PageNotes } from '../components/PageNotes';
import { Panel } from '../components/Panel';
import { NoResults, SearchHints } from '../components/search/SearchHints';

interface HeldItemsPageProps {
  spawns: SpawnEntry[];
  /** Item whose window is open, without its mod. */
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onOpenDrops: (id: string) => void;
  onOpenBerries: () => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  lang: Language;
  t: Translations;
}

const SHOWN = 24;
const GOAL_LOOKS: Record<HeldGoal, CardLook & { icon: LucideIcon }> = {
  power: { ...TYPE_LOOKS.fire, icon: Swords },
  speed: { ...TYPE_LOOKS.electric, icon: Gauge },
  bulk: { ...TYPE_LOOKS.water, icon: Shield },
  heal: { ...TYPE_LOOKS.fairy, icon: Heart },
  guard: { ...TYPE_LOOKS.grass, icon: ShieldCheck },
  disrupt: { ...TYPE_LOOKS.poison, icon: Zap },
  field: { ...TYPE_LOOKS.ice, icon: CloudSun },
  raise: { ...TYPE_LOOKS.fighting, icon: TrendingUp },
};
const NO_EFFECT = { ...TYPE_LOOKS.normal, icon: Ban };

export const HeldItemsPage: React.FC<HeldItemsPageProps> = ({ spawns, selectedId, onSelect, onOpenDrops, onOpenBerries, onOpenBuilds, lang, t }) => {
  const x = t.held;
  const i = t.items;
  const held = useHeld();
  const items = useItems();
  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId!, s])), [spawns]);
  const [query, setQuery] = useFilter('held', 'q');
  const [goal, setGoal] = useFilter<HeldGoal>('held', 'goal', HELD_GOALS);
  const [visible, setVisible] = useShownCount('held', SHOWN);
  const text = useDeferredValue(query).trim();

  const found = useMemo(() => {
    if (!held.data || !items.data) return [];
    const finder = items.data;
    return held.data.cards
      .map((card) => ({ card, ...matchHeld(finder, card, text, lang) }))
      .filter(({ rank }) => rank >= 0)
      .sort((a, b) => a.rank - b.rank);
  }, [held.data, items.data, text, lang]);
  const list = goal ? found.filter(({ card }) => card.goals.includes(goal)) : found;

  const change = (set: () => void) => {
    set();
    setVisible(SHOWN);
  };
  const texts: WayTexts | null = items.data && { data: items.data, pokemonOf: (dex) => byDex.get(dex), lang, t };
  const selected = held.data && selectedId ? findHeld(held.data.cards, selectedId) : undefined;

  /** Items of a group share a line only where they are got the same way. */
  const wayOf = (card: HeldCard, id: string) => {
    const ways = (item: string) => getItemWays(texts!.data, texts!.data.items[item]);
    const [best] = ways(id);
    if (card.items.length > 1) {
      const same = card.items.every((item) => ways(item)[0]?.kind === best.kind);
      return { title: same ? i.ways[best.kind] : x.waysTitle, line: x.pickFirst(card.items.length) };
    }
    return { title: i.ways[best.kind], line: best.kind === 'shop' ? placeName(texts!, best.shops[0][0]) : getWayLine(best, texts!) };
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} className="mb-4 sm:mb-6" />

      <Panel raised>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-red-300" />
          <input
            type="text"
            value={query}
            onChange={(e) => change(() => setQuery(e.target.value))}
            placeholder={x.searchPlaceholder}
            aria-label={x.searchPlaceholder}
            autoComplete="off"
            className="h-12 w-full rounded-xl border-2 border-red-300/50 bg-slate-950 pl-11 pr-11 text-base text-white placeholder-slate-400 outline-none focus:border-red-300"
          />
          {query && (
            <button type="button" onClick={() => change(() => setQuery(''))} aria-label={t.clearSearch} className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <SearchHints
          tab="held"
          query={query}
          onQuery={(name) => change(() => setQuery(name))}
          found={held.data && items.data ? list.length : undefined}
          filtered={Boolean(goal)}
          onClearFilters={() => change(() => setGoal(''))}
          countAll={() => found.length}
          lang={lang}
          t={t}
        />

        <h2 className="mb-2 mt-4 text-sm font-bold text-white">{x.goalsTitle}</h2>
        <div role="group" aria-label={x.goalsTitle} className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {HELD_GOALS.map((id) => {
            const { icon: Icon, tile } = GOAL_LOOKS[id];
            const active = goal === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => change(() => setGoal(active ? '' : id))}
                className={`flex min-h-13 items-center gap-2.5 rounded-xl border-2 px-2 py-1.5 text-left text-[13px] font-semibold leading-tight cursor-pointer sm:text-sm ${
                  active ? 'border-red-300 bg-red-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-red-300/70'
                }`}
              >
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-950 ${tile}`}>
                  <Icon className="h-5 w-5" />
                </span>
                {x.goals[id]}
              </button>
            );
          })}
        </div>
        <button type="button" onClick={onOpenBerries} className="mt-3 flex min-h-11 w-full items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-950/60 px-3 text-left text-sm font-semibold text-slate-200 hover:border-blue-300/70 hover:text-white cursor-pointer">
          <Cherry className="h-5 w-5 shrink-0 text-blue-300" />
          <span className="flex-1">{x.berries}</span>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
        </button>
      </Panel>

      {held.failed || items.failed ? (
        <LoadError onRetry={() => [held, items].forEach((s) => s.failed && s.retry())} className="mt-4" t={t} />
      ) : !held.data || !texts ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <>
          <div className="mb-3 mt-4 flex min-h-10 items-center justify-between gap-2">
            <p role="status" className="text-sm text-slate-300">
              {x.count(list.length)}
              {!query && <span className="text-slate-400"> · {x.order}</span>}
            </p>
            {(query || goal) && (
              <ClearButton
                onClick={() =>
                  change(() => {
                    setQuery('');
                    setGoal('');
                  })
                }
              >
                {t.movesPage.clear}
              </ClearButton>
            )}
          </div>
          {list.length === 0 && <NoResults query={text} title={x.none} t={t} />}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.slice(0, visible).map(({ card, at }) => {
              const id = card.items[at];
              const item = texts.data.items[id];
              const look = card.none ? NO_EFFECT : GOAL_LOOKS[goal || card.goals[0]];
              const users = countUsers(card);
              const way = wayOf(card, id);
              const price = card.items.length === 1 && item.shops?.[0][1];
              return (
                <AreaCard
                  key={card.id}
                  look={look}
                  icon={look.icon}
                  picture={
                    <span className="relative shrink-0 rounded-xl bg-slate-950/50 p-2">
                      <ItemIcon id={id} className="card-picture h-14 w-14" />
                    </span>
                  }
                  title={card.name ? (lang === 'th' && card.nameTh) || card.name : item.name}
                  subtitle={[card.name ? x.kinds(card.items.length) : lang === 'th' && item.th, card.only && x.only(card.only)].filter(Boolean).join(' · ')}
                  onClick={() => onSelect(shortId(id))}
                >
                  <span className="min-h-12 px-1 text-[15px] font-semibold leading-6 text-white">{card[lang]}</span>
                  <span className="mt-auto w-full rounded-xl bg-slate-800/80 px-3 py-2">
                    <span className="flex min-h-7 items-center justify-between gap-2">
                      <span className="text-xs font-bold text-amber-200">{way.title}</span>
                      {price && (
                        <span className="flex shrink-0 items-center gap-1 rounded-lg bg-emerald-300 px-2 py-0.5 text-sm font-extrabold tabular-nums text-slate-950">
                          <Coins className="h-4 w-4" />
                          <span className="sr-only">{i.ways.shop}</span>
                          {formatMoney(price)}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 line-clamp-2 min-h-10 text-sm leading-5 text-slate-200">{way.line}</span>
                  </span>
                  <span className="flex min-h-6 w-full flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-300">
                    <span>{users > 0 && x.users(users)}</span>
                    <HeldBadge card={card} t={t} />
                  </span>
                </AreaCard>
              );
            })}
          </div>
          {list.length > visible && (
            <button type="button" onClick={() => setVisible(visible + SHOWN * 2)} className="mt-4 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 text-sm font-semibold text-slate-200 hover:border-red-300/60 hover:text-white cursor-pointer">
              {t.loadMore} ({list.length - visible})
            </button>
          )}
          <PageNotes notes={x.notes} className="mt-6" t={t} />

          {selected && (
            <Modal key={selected.card.id} label={texts.data.items[selected.card.items[selected.at]].name} closeLabel={t.closeModal} onClose={() => onSelect(null)}>
              <HeldDetail card={selected.card} start={selected.at} forms={held.data.forms} texts={texts} onOpenDrops={onOpenDrops} onOpenBuilds={onOpenBuilds} />
            </Modal>
          )}
        </>
      )}
    </section>
  );
};
