import React, { useEffect, useMemo, useRef } from 'react';
import { Keyboard, Wrench } from 'lucide-react';
import type { Language } from '../types';
import type { Translations } from '../i18n/translations';
import { useFilter } from '../utils/pageFilters';
import { useItems } from '../utils/pokemonDetails';
import { KEY_GROUP_IDS, TOOL_ITEMS, TOOLS, type ToolId } from '../utils/tools';
import { Choice } from '../components/Choices';
import type { WayTexts } from '../components/items/WayDetails';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { PageNotes } from '../components/PageNotes';
import { KeyPanel } from '../components/tools/KeyPanel';
import { ToolCard } from '../components/tools/ToolCard';

const VIEWS = ['tools'] as const;

/** The keys of the modpack, and the things in it that make playing easier. */
export const ToolsPage: React.FC<{ lang: Language; t: Translations }> = ({ lang, t }) => {
  const x = t.tools;
  const [view, setView] = useFilter('tools', 'view', VIEWS);
  const { data, failed, retry } = useItems(view === 'tools');
  const texts = useMemo<WayTexts | null>(
    () => data && { data: { ...data, items: { ...TOOL_ITEMS, ...data.items } }, pokemonOf: () => undefined, lang, t },
    [data, lang, t],
  );

  // A key leads to the tool it needs.
  const wanted = useRef<ToolId | null>(null);
  useEffect(() => {
    if (!wanted.current || !texts) return;
    document.getElementById(`tool-${wanted.current}`)?.scrollIntoView({ block: 'start' });
    wanted.current = null;
  }, [view, texts]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} className="mb-4 sm:mb-6" />
      <div role="group" aria-label={x.show} className="grid grid-cols-2 gap-2 sm:max-w-lg">
        {(['', ...VIEWS] as const).map((id) => {
          const Icon = id ? Wrench : Keyboard;
          return (
            <Choice key={id} active={view === id} accent="fuchsia" onClick={() => setView(id)} className="flex min-h-14 items-center justify-center gap-2.5 px-2 text-base">
              <Icon aria-hidden className="h-5 w-5 shrink-0" />
              {x.views[id || 'keys']}
            </Choice>
          );
        })}
      </div>

      {!view ? (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {KEY_GROUP_IDS.map((group) => (
            <KeyPanel
              key={group}
              group={group}
              onOpenTool={(tool) => {
                wanted.current = tool;
                setView('tools');
              }}
              t={t}
            />
          ))}
        </div>
      ) : failed ? (
        <LoadError onRetry={retry} className="mt-4" t={t} />
      ) : !texts ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-2 md:[&>:last-child]:col-span-2">
          {TOOLS.map((tool) => (
            <ToolCard key={tool} tool={tool} texts={texts} />
          ))}
        </ul>
      )}
      <PageNotes notes={x.notes[view || 'keys']} className="mt-6" t={t} />
    </section>
  );
};
