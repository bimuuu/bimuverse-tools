import React, { useContext, useDeferredValue, useMemo } from 'react';
import { ArrowRight, Compass, FilterX, SpellCheck2 } from 'lucide-react';
import type { Language, PageTab } from '../../types';
import type { Translations } from '../../i18n/translations';
import { OpenEntryContext } from '../../utils/openItem';
import { getPageLabels } from '../../utils/pages';
import { useSearchData } from '../../utils/pokemonDetails';
import { findElsewhere, getIndex, getKey } from '../../utils/search';
import { describeEntry } from './SearchEntryLabel';

interface SearchHintsProps {
  tab: PageTab;
  query: string;
  onQuery: (query: string) => void;
  /** Results on this page, or undefined while its data loads. */
  found: number | undefined;
  filtered: boolean;
  onClearFilters: () => void;
  /** Results if there were no filters. */
  countAll: () => number;
  lang: Language;
  t: Translations;
}

const BOX = 'mt-3 rounded-xl border-2 border-amber-300/70 bg-amber-300/10 p-3';
const TITLE = 'flex items-start gap-2 text-sm font-semibold leading-relaxed text-amber-50';
const BUTTON = 'flex min-h-12 items-center gap-2.5 rounded-xl border border-amber-300/50 bg-slate-950/70 px-2.5 py-1 text-left hover:border-amber-200 hover:bg-slate-800 cursor-pointer';

/** Under the search box of one page: shows the way when something was typed that belongs to another page, is hidden by a filter, or is misspelled. */
export const SearchHints: React.FC<SearchHintsProps> = ({ tab, query, onQuery, found, filtered, onClearFilters, countAll, lang, t }) => {
  const h = t.hints;
  const openEntry = useContext(OpenEntryContext);
  const text = useDeferredValue(query).trim();
  const { data } = useSearchData(Boolean(query.trim()));
  const index = data && getIndex(data);
  const waiting = found === undefined || text !== query.trim();
  const hidden = !waiting && text && found === 0 && filtered ? countAll() : 0;
  const { close, hits } = useMemo(
    () => (!index || !text || waiting || hidden ? { close: false, hits: [] } : findElsewhere(index, text, tab, found > 0)),
    [index, text, waiting, hidden, tab, found],
  );
  if (!text || waiting) return null;

  if (hidden)
    return (
      <div role="status" className={BOX}>
        <p className={TITLE}>
          <FilterX className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          {h.hidden(text, hidden)}
        </p>
        <button type="button" onClick={onClearFilters} className="mt-2 min-h-11 w-full rounded-xl bg-amber-300 px-4 text-sm font-bold text-slate-950 hover:bg-amber-200 cursor-pointer sm:w-auto">
          {h.clearFilters}
        </button>
      </div>
    );

  const labels = getPageLabels(t);
  if (!hits.length) {
    if (found || !index) return null;
    return (
      <div role="status" className={BOX}>
        <p className={TITLE}>
          <SpellCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          {h.nowhere(text)}
        </p>
        <button type="button" onClick={() => openEntry({ kind: 'faq', id: 'names' }, 'help')} className={`${BUTTON} mt-2 w-full text-sm font-bold text-white sm:w-auto`}>
          {h.howToFind}
          <ArrowRight className="h-4 w-4 shrink-0 text-amber-300" />
        </button>
      </div>
    );
  }
  const Icon = close ? SpellCheck2 : Compass;
  return (
    <div role="status" className={found ? 'mt-3 rounded-xl border border-amber-300/40 bg-amber-300/5 p-2.5 sm:flex sm:items-center sm:gap-3' : BOX}>
      <p className={found ? 'text-xs font-semibold text-amber-100 sm:shrink-0' : TITLE}>
        {!found && <Icon className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />}
        {found ? h.also : close ? h.close(text) : h.elsewhere(text, labels[tab])}
      </p>
      <ul className={`mt-2 grid gap-2 ${found ? 'sm:mt-0 sm:flex sm:flex-wrap' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
        {hits.map(({ entry, target }) => {
          const { icon, name } = describeEntry(entry, text, lang, t);
          // A name of this page is typed for the visitor; anything else opens where it belongs.
          return (
            <li key={getKey(entry)} className="min-w-0">
              <button type="button" onClick={() => (target === tab ? onQuery(name) : openEntry(entry, target))} className={`${BUTTON} w-full`}>
                {icon}
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold leading-tight text-white">{name}</span>
                  <span className="block text-xs text-amber-100">{target === tab ? h.searchThis : entry.kind === 'page' ? h.openPage : h.inPage(labels[target])}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-amber-300" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/** In place of the cards. A search that finds nothing is explained by the hints above. */
export const NoResults: React.FC<{ query: string; title: string; hint?: string; t: Translations; children?: React.ReactNode }> = ({ query, title, hint, t, children }) => (
  <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-12 text-center">
    <p className="text-base font-bold text-slate-200">{query.trim() ? t.hints.notHere(query.trim()) : title}</p>
    {hint && <p className="mt-1 text-sm text-slate-400">{hint}</p>}
    {children}
  </div>
);
