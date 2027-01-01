import React from 'react';
import type { PageTab } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getPageLabels } from '../../utils/pages';
import { useRecentPages } from '../../utils/recentPages';
import { PageIcon } from '../search/SearchEntryLabel';

/** Ways back to the pages this player uses, in place of a guess at what everyone needs. */
export const RecentPages: React.FC<{ onOpen: (tab: PageTab) => void; t: Translations }> = ({ onOpen, t }) => {
  const pages = useRecentPages();
  const labels = getPageLabels(t);
  if (!pages.length) return null;
  return (
    <section className="mt-5">
      <h2 className="mb-2 text-base font-extrabold text-white">{t.mine.recent}</h2>
      <ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {pages.map((tab) => (
          <li key={tab}>
            <button type="button" onClick={() => onOpen(tab)} className="flex min-h-12 h-full w-full items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-800/80 px-2 py-1.5 text-left text-sm font-bold leading-tight text-white hover:border-violet-300 cursor-pointer">
              <PageIcon tab={tab} />
              <span className="min-w-0">{labels[tab]}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};
