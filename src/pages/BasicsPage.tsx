import React from 'react';
import type { Language } from '../types';
import type { Translations } from '../i18n/translations';
import { BASICS, BASICS_ENTRIES, BASICS_HELP, type BasicsTopic } from '../utils/basics';
import { useFilter } from '../utils/pageFilters';
import { BasicsCard } from '../components/basics/BasicsCard';
import { BasicsLinkList } from '../components/basics/BasicsLinkList';
import { TOPIC_LOOKS } from '../components/basics/basicsLooks';
import { ItemIcon } from '../components/items/ItemIcon';
import { PageHeader } from '../components/PageHeader';
import { PageNotes } from '../components/PageNotes';
import { Panel } from '../components/Panel';

/** What statuses, weather, terrain and hazards do in battle. */
export const BasicsPage: React.FC<{ lang: Language; t: Translations }> = ({ lang, t }) => {
  const x = t.basics;
  const [chosen, setTopic] = useFilter('basics', 'topic', BASICS);
  const topic: BasicsTopic = chosen || 'status';
  const text = x.topics[topic];
  const help = BASICS_HELP[topic];

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} className="mb-4 sm:mb-6" />

      <div role="group" aria-label={x.pick} className="grid auto-rows-fr grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4">
        {BASICS.map((id) => {
          const { picture, frame, band, mark, icon: Icon } = TOPIC_LOOKS[id];
          const active = topic === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setTopic(id === 'status' ? '' : id)}
              className={`card-lift relative flex min-w-0 flex-col items-center overflow-hidden rounded-2xl border-2 bg-slate-900 text-center shadow-lg cursor-pointer ${active ? 'border-white ring-2 ring-white' : `${frame} opacity-60 hover:opacity-100`}`}
            >
              <span className={`relative flex w-full justify-center overflow-hidden bg-gradient-to-b px-2 py-3 sm:py-4 ${band}`}>
                <Icon aria-hidden className={`absolute -bottom-4 -right-3 h-20 w-20 opacity-15 ${mark}`} />
                <ItemIcon id={picture} className="card-picture relative h-12 w-12 sm:h-16 sm:w-16" />
              </span>
              <span className="flex w-full flex-1 flex-col items-center justify-center px-1 py-2.5 sm:px-3">
                <span className="text-sm font-extrabold leading-tight text-white sm:text-lg">{x.topics[id].name}</span>
                <span className="mt-1 hidden text-sm leading-snug text-slate-300 sm:block">{x.topics[id].short}</span>
              </span>
            </button>
          );
        })}
      </div>

      <dl className="mt-4 grid gap-2 sm:grid-cols-3 sm:gap-4">
        {text.facts.map(([label, value]) => (
          <div key={label} className="rounded-xl bg-slate-800/70 px-4 py-3">
            <dt className="text-xs font-semibold text-slate-300">{label}</dt>
            <dd className="mt-0.5 text-base font-extrabold leading-snug text-white">{value}</dd>
          </div>
        ))}
      </dl>

      <ul className={`mt-6 grid gap-3 sm:gap-4 md:grid-cols-2 ${topic === 'status' ? 'lg:grid-cols-3' : 'xl:grid-cols-4'}`}>
        {BASICS_ENTRIES[topic].map((entry) => (
          <BasicsCard key={entry.id} topic={topic} entry={entry} lang={lang} t={t} />
        ))}
      </ul>

      {help && text.help && (
        <Panel className="mt-6">
          <h2 className="text-lg font-extrabold text-white">{text.help[0]}</h2>
          <p className="mb-3 mt-0.5 text-sm text-slate-300">{text.help[1]}</p>
          <BasicsLinkList {...help} t={t} />
        </Panel>
      )}
      <PageNotes notes={text.notes} className="mt-6" t={t} />
    </section>
  );
};
