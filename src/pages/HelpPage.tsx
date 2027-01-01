import React, { useContext, useDeferredValue } from 'react';
import { ArrowRight, BookOpen, Check, ChevronDown, CircleHelp, MessageSquare, type LucideIcon } from 'lucide-react';
import type { FaqGroup, PageTab } from '../types';
import type { Translations } from '../i18n/translations';
import { FAQ, FAQ_GROUPS } from '../utils/faq';
import { OpenPowerContext } from '../utils/openItem';
import { useFilter } from '../utils/pageFilters';
import { getPageLabels } from '../utils/pages';
import { FEEDBACK_URL } from '../utils/sources';
import { ClearButton } from '../components/ClearButton';
import { ReadingGuide } from '../components/help/ReadingGuide';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { NoResults } from '../components/search/SearchHints';
import { PageIcon } from '../components/search/SearchEntryLabel';
import { SearchBox } from '../components/SearchBox';

interface HelpPageProps {
  onOpenPage: (tab: PageTab) => void;
  t: Translations;
}

const VIEWS: ['guide' | '', LucideIcon, (t: Translations) => string][] = [
  ['guide', BookOpen, (t) => t.guide.title],
  ['', CircleHelp, (t) => t.guide.questions],
];
/** In the link when every question is folded. Without a choice the first one is open. */
const CLOSED = 'none';
const BUTTON = 'inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-2.5 text-sm font-semibold text-white hover:border-yellow-300 cursor-pointer';

/** "Topic: text" with the topic standing out. */
const CheckLine: React.FC<{ text: string }> = ({ text }) => {
  const at = text.indexOf(': ');
  return (
    <li className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200">
      <Check aria-hidden className="mt-0.5 h-4.5 w-4.5 shrink-0 text-yellow-300" />
      <span className="min-w-0">
        <strong className="font-bold text-white">{text.slice(0, at)}</strong> {text.slice(at + 2)}
      </span>
    </li>
  );
};

/** Answers on how to find things and how to read them. */
export const HelpPage: React.FC<HelpPageProps> = ({ onOpenPage, t }) => {
  const x = t.faq;
  const openPower = useContext(OpenPowerContext);
  const labels = getPageLabels(t);
  const [view, setView] = useFilter('help', 'view', ['guide']);
  const [query, setQuery] = useFilter('help', 'q');
  const [group, setGroup] = useFilter<FaqGroup>('help', 'group', FAQ_GROUPS);
  const [open, setOpen] = useFilter('help', 'open');
  const text = useDeferredValue(query).trim().toLowerCase().replace(/é/g, 'e');

  const list = FAQ.filter(({ id, words, ...q }) => {
    if (group && q.group !== group) return false;
    const all = [...x.items[id], ...words].join(' ').toLowerCase().replace(/é/g, 'e');
    return text.split(/\s+/).every((part) => all.includes(part));
  });
  const openId = list.some((q) => q.id === open) || open === CLOSED ? open : list[0]?.id;

  const change = (set: () => void) => {
    set();
    setOpen('');
  };
  const clear = () =>
    change(() => {
      setQuery('');
      setGroup('');
    });

  return (
    <section className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex flex-col items-start gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader title={x.title} subtitle={x.subtitle} className="" />
        <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer" className={`${BUTTON} shrink-0`}>
          <MessageSquare className="h-4 w-4 shrink-0 text-emerald-300" />
          {t.feedbackLabel}
        </a>
      </div>

      <div role="group" aria-label={x.title} className="mb-5 grid grid-cols-2 gap-2 sm:gap-3">
        {VIEWS.map(([id, Icon, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => setView(id)}
            className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 px-3 text-sm font-extrabold leading-tight sm:text-base cursor-pointer ${
              view === id ? 'border-yellow-300 bg-yellow-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-yellow-300/70'
            }`}
          >
            <Icon aria-hidden className="h-5 w-5 shrink-0" />
            {label(t)}
          </button>
        ))}
      </div>

      {view === 'guide' ? (
        <ReadingGuide onOpenPage={onOpenPage} t={t} />
      ) : (
        <>
          <Panel raised>
            <SearchBox value={query} onChange={(value) => change(() => setQuery(value))} placeholder={x.searchPlaceholder} accent="yellow" t={t} />
            <div role="group" aria-label={x.title} className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['', ...FAQ_GROUPS] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={group === id}
                  onClick={() => change(() => setGroup(id))}
                  className={`min-h-11 rounded-xl border-2 px-2 text-sm font-semibold leading-tight cursor-pointer ${
                    group === id ? 'border-yellow-300 bg-yellow-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-yellow-300/70'
                  }`}
                >
                  {id ? x.groups[id] : x.all}
                </button>
              ))}
            </div>
          </Panel>

          {list.length === 0 && (
            <div className="mt-4">
              <NoResults query="" title={x.none}>
                <ClearButton onClick={clear} className="mt-4">{x.clear}</ClearButton>
              </NoResults>
            </div>
          )}
          <ul className="mt-4 space-y-2.5">
            {list.map(({ id, pages, power, guide, feedback }) => {
              const [question, answer, ...checks] = x.items[id];
              const isOpen = openId === id;
              return (
                <Panel as="li" key={id} padding="" border={`border ${isOpen ? 'border-yellow-300/60' : 'border-slate-700'}`}>
                  <h2>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-${id}`}
                      onClick={() => setOpen(isOpen ? CLOSED : id)}
                      className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-base font-bold leading-snug text-white hover:text-yellow-200 cursor-pointer"
                    >
                      <span className="min-w-0">{question}</span>
                      <ChevronDown aria-hidden className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? 'rotate-180 text-yellow-300' : 'text-slate-400'}`} />
                    </button>
                  </h2>
                  {isOpen && (
                    <div id={`faq-${id}`} className="px-4 pb-4">
                      <p className="text-[15px] leading-relaxed text-slate-200">{answer}</p>
                      {checks.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {checks.map((check) => (
                            <CheckLine key={check} text={check} />
                          ))}
                        </ul>
                      )}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {pages.map((tab) => (
                          <button key={tab} type="button" onClick={() => (tab === 'powers' ? openPower(power ?? 'mega') : onOpenPage(tab))} className={BUTTON}>
                            <PageIcon tab={tab} />
                            {labels[tab]}
                            <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                          </button>
                        ))}
                        {guide && (
                          <button type="button" onClick={() => setView('guide')} className={BUTTON}>
                            <BookOpen aria-hidden className="h-4 w-4 shrink-0 text-yellow-300" />
                            {t.guide.title}
                          </button>
                        )}
                        {feedback && (
                          <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer" className={BUTTON}>
                            <MessageSquare className="h-4 w-4 shrink-0 text-emerald-300" />
                            {t.feedbackLabel}
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </Panel>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
};
