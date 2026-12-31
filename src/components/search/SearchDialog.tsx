import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Search, Swords, X } from 'lucide-react';
import type { Language, PageTab, SearchEntry, SearchKind } from '../../types';
import type { Translations } from '../../i18n/translations';
import { Modal } from '../Modal';
import { PokemonSprite } from '../TypeBadge';
import { ItemIcon } from '../items/ItemIcon';
import { getMenuGroup, getMenuPage } from '../../utils/menu';
import { BackToClose } from '../../utils/pageHistory';
import { getPageLabels } from '../../utils/pages';
import { useSearchData } from '../../utils/pokemonDetails';
import type { BaitGroup, Water } from '../../utils/fishing';
import { hasThai } from '../../utils/searchName';
import { clearRecent, createIndex, getKey, getPokemonPages, readRecent, saveRecent, search } from '../../utils/search';

interface SearchDialogProps {
  onClose: () => void;
  /** `tab` is the page to open; for a Pokémon there are several. */
  onOpen: (entry: SearchEntry, tab: PageTab) => void;
  lang: Language;
  t: Translations;
}

const GOALS = ['spawns', 'catching', 'fishing', 'items', 'money', 'builds', 'training', 'journey', 'shiny'] as const;
const SHOWN: Record<SearchKind, number> = { pokemon: 4, move: 4, ability: 4, item: 5, place: 4, trainer: 4, fishing: 6, page: 3 };
const MORE = 20;
const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';
const ROW = 'flex min-h-13 w-full items-center gap-3 rounded-xl border border-slate-700/70 bg-slate-950/50 px-3 py-1.5 text-left outline-none hover:border-slate-500 hover:bg-slate-800 focus-visible:border-emerald-400 focus-visible:bg-slate-800 cursor-pointer';

const PageIcon: React.FC<{ tab: PageTab }> = ({ tab }) => {
  const { icon: Icon, activeClass } = getMenuPage(tab);
  return (
    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-950 ${activeClass}`}>
      <Icon className="h-4 w-4" />
    </span>
  );
};

/** One box for Pokémon, items, trainers and pages. Before typing it offers what people come for. */
export const SearchDialog: React.FC<SearchDialogProps> = ({ onClose, onOpen, lang, t }) => {
  const s = t.search;
  const { data, failed, retry } = useSearchData();
  const index = useMemo(() => (data ? createIndex(data) : null), [data]);
  const labels = getPageLabels(t);

  const [query, setQuery] = useState('');
  const text = useDeferredValue(query).trim();
  const result = useMemo(() => search(index, text), [index, text]);
  const [recent, setRecent] = useState(readRecent);
  const recentEntries = useMemo(
    () => recent.flatMap((key) => index?.find(({ entry }) => getKey(entry) === key)?.entry ?? []),
    [recent, index],
  );
  // Both start over with every new query.
  const [counts, setCounts] = useState<{ text: string; more: Partial<Record<SearchKind, number>> }>({ text: '', more: {} });
  const more = counts.text === text ? counts.more : {};
  const [toggled, setToggled] = useState<{ text: string; key: string | null } | null>(null);
  const first = result.groups[0]?.entries[0];
  const openKey = toggled?.text === text ? toggled.key : text && first?.kind === 'pokemon' ? getKey(first) : null;

  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  useEffect(() => inputRef.current?.focus(), []);

  const open = (entry: SearchEntry, tab: PageTab) => {
    if (entry.kind !== 'page' && entry.kind !== 'fishing') saveRecent(getKey(entry));
    onClose();
    onOpen(entry, tab);
  };
  const choose = (entry: SearchEntry) => {
    if (entry.kind === 'pokemon') setToggled({ text, key: openKey === getKey(entry) ? null : getKey(entry) });
    else open(entry, entry.kind === 'page' ? entry.tab : entry.kind === 'trainer' ? 'trainers' : entry.kind === 'fishing' ? 'fishing' : entry.kind === 'move' ? 'moves' : entry.kind === 'ability' ? 'abilities' : entry.kind === 'place' ? 'places' : entry.berry ? 'berries' : 'items');
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    const inInput = e.target === inputRef.current;
    if (inInput && e.key === 'Enter') {
      // What was typed last may not be on the screen yet.
      const best = search(index, query.trim()).groups[0]?.entries[0];
      if (!query.trim() || !best) return;
      if (best.kind === 'pokemon') open(best, getPokemonPages(best.has)[0]);
      else choose(best);
      return;
    }
    const forward = e.key === 'ArrowDown' || (!inInput && e.key === 'ArrowRight');
    const back = e.key === 'ArrowUp' || (!inInput && e.key === 'ArrowLeft');
    if (!forward && !back) return;
    e.preventDefault();
    const stops: HTMLElement[] = [inputRef.current!, ...(bodyRef.current?.querySelectorAll<HTMLElement>('button') ?? [])];
    const at = stops.indexOf(document.activeElement as HTMLElement);
    const next = stops[Math.max(0, Math.min(stops.length - 1, at + (forward ? 1 : -1)))];
    next.focus();
    next.scrollIntoView({ block: 'nearest' });
  };

  const renderEntry = (entry: SearchEntry) => {
    const key = getKey(entry);
    const isOpen = openKey === key;
    if (entry.kind === 'pokemon')
      return (
        <li key={key} className={isOpen ? 'rounded-2xl border border-emerald-500/50 bg-emerald-950/20 p-1.5 sm:col-span-2' : ''}>
          <button type="button" aria-expanded={isOpen} onClick={() => choose(entry)} className={ROW}>
            <PokemonSprite src={`${SPRITES}/${entry.dexId}.png`} alt="" className="h-10 w-10 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-white">{entry.name}</span>
              {(lang === 'th' || hasThai(text)) && <span className="block truncate text-xs text-slate-400">{entry.th}</span>}
            </span>
            <span className="shrink-0 text-xs tabular-nums text-slate-400">#{entry.dexId}</span>
            <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>
          {isOpen && (
            <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {getPokemonPages(entry.has).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => open(entry, tab)}
                  className="flex min-h-12 items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-2 text-left text-[13px] font-semibold leading-tight text-white outline-none hover:border-slate-500 hover:bg-slate-700 focus-visible:border-emerald-400 focus-visible:bg-slate-700 cursor-pointer"
                >
                  <PageIcon tab={tab} />
                  {s.actions[tab as keyof typeof s.actions]}
                </button>
              ))}
            </div>
          )}
        </li>
      );
    const [icon, name, note] =
      entry.kind === 'item'
        ? [<ItemIcon id={entry.id} />, entry.name, lang === 'th' ? entry.th : '']
        : entry.kind === 'move'
          ? [<PageIcon tab="moves" />, entry.name, lang === 'th' || hasThai(text) ? entry.th : s.moveNote]
        : entry.kind === 'ability'
          ? [<PageIcon tab="abilities" />, entry.name, lang === 'th' || hasThai(text) ? entry.th : s.abilityNote]
        : entry.kind === 'place'
          ? [<PageIcon tab="places" />, entry.name, ((lang === 'th' || hasThai(text)) && entry.th) || s.placeNote]
        : entry.kind === 'trainer'
          ? [
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-slate-950">
                <Swords className="h-4 w-4" />
              </span>,
              entry.name,
              `${t.journey.regions[entry.region]} · ${t.journey.roles[entry.role]}`,
            ]
          : entry.kind === 'fishing'
            ? [
                <PageIcon tab="fishing" />,
                entry.water ? t.fishing.waters[entry.water as Water] : t.fishing.wishes[entry.bait as BaitGroup],
                entry.water ? s.fishWater : s.fishBait,
              ]
            : [<PageIcon tab={entry.tab} />, labels[entry.tab], getMenuGroup(entry.tab) ? t.navGroups[getMenuGroup(entry.tab)!] : ''];
    return (
      <li key={key}>
        <button type="button" onClick={() => choose(entry)} className={ROW}>
          {icon}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">{name}</span>
            {note && <span className="block truncate text-xs text-slate-400">{note}</span>}
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
        </button>
      </li>
    );
  };

  const goals = (tabs: readonly (typeof GOALS)[number][]) => (
    <ul className={`grid gap-2 ${tabs.length > 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
      {tabs.map((tab) => (
        <li key={tab}>
          <button type="button" onClick={() => open({ kind: 'page', tab }, tab)} className={ROW}>
            <PageIcon tab={tab} />
            <span className="min-w-0 flex-1 text-sm font-semibold text-white">{s.goals[tab]}</span>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
          </button>
        </li>
      ))}
    </ul>
  );

  const heading = 'mb-2 text-sm font-bold text-slate-200';
  return (
    <Modal label={s.title} closeLabel={t.closeModal} onClose={onClose}>
      <BackToClose onClose={onClose} />
      <div onKeyDown={onKeyDown}>
        <div className="sticky top-0 z-10 -mx-4 -mt-4 bg-slate-900 px-4 pb-3 pt-3 sm:-mx-5 sm:-mt-5 sm:px-5">
          <div className="relative mr-14">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-300" />
            <input
              ref={inputRef}
              type="text"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={s.placeholder}
              aria-label={s.title}
              className="h-12 w-full rounded-xl border-2 border-emerald-500/60 bg-slate-950 pl-11 pr-11 text-base text-white placeholder-slate-400 outline-none focus:border-emerald-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label={t.clearSearch}
                className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div ref={bodyRef} className="mt-2 space-y-5">
          {failed && (
            <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
              {t.detailsFailed}
              <button type="button" onClick={retry} className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer">
                {t.retry}
              </button>
            </div>
          )}

          {!text ? (
            <>
              {recentEntries.length > 0 && (
                <section>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-slate-200">{s.recent}</h2>
                    <button
                      type="button"
                      onClick={() => {
                        clearRecent();
                        setRecent([]);
                        inputRef.current?.focus();
                      }}
                      className="min-h-10 rounded-lg px-2 text-xs font-semibold text-slate-300 hover:text-white sm:min-h-8 cursor-pointer"
                    >
                      {s.clearRecent}
                    </button>
                  </div>
                  <ul className="grid gap-2 sm:grid-cols-2">{recentEntries.map(renderEntry)}</ul>
                </section>
              )}
              <section>
                <h2 className={heading}>{s.goalsTitle}</h2>
                {goals(GOALS)}
              </section>
            </>
          ) : (
            <>
              <p role="status" className={result.close ? 'rounded-xl border border-amber-500/40 bg-amber-950/30 px-3 py-2.5 text-sm text-amber-100' : 'sr-only'}>
                {result.close ? s.close(text) : s.found(result.groups.reduce((sum, g) => sum + g.entries.length, 0))}
              </p>
              {result.groups.map(({ kind, entries }) => {
                const count = more[kind] ?? SHOWN[kind];
                return (
                  <section key={kind}>
                    <h2 className={heading}>{s.kinds[kind]}</h2>
                    <ul className="grid gap-2 sm:grid-cols-2">{entries.slice(0, count).map(renderEntry)}</ul>
                    {entries.length > count && (
                      <button
                        type="button"
                        onClick={() => setCounts({ text, more: { ...more, [kind]: count + MORE } })}
                        className="mt-2 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-800/60 text-xs font-semibold text-slate-200 outline-none hover:bg-slate-800 focus-visible:border-emerald-400 cursor-pointer"
                      >
                        {s.more(entries.length - count)}
                      </button>
                    )}
                  </section>
                );
              })}
              {result.groups.length === 0 &&
                (index || failed ? (
                  <section>
                    <p className="mb-3 rounded-xl border border-slate-700 bg-slate-950/50 px-3 py-3 text-sm text-slate-200">{s.none(text)}</p>
                    {goals(['spawns', 'items'])}
                  </section>
                ) : (
                  <p className="text-sm text-slate-400">{t.detailsLoading}</p>
                ))}
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};
