import React from 'react';
import { ArrowRight, Backpack, CircleDot, Map as MapIcon, Monitor, type LucideIcon } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { KEY_GROUPS, type KeyGroup, type MouseKeyId, type ToolId } from '../../utils/tools';
import { Panel } from '../Panel';

const LOOKS: Record<KeyGroup, [LucideIcon, string]> = {
  pokemon: [CircleDot, 'bg-emerald-400'],
  map: [MapIcon, 'bg-sky-300'],
  items: [Backpack, 'bg-amber-300'],
  screen: [Monitor, 'bg-violet-300'],
};

export const KeyCap: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <kbd className="inline-flex h-11 min-w-11 items-center justify-center whitespace-nowrap rounded-lg border-b-4 border-slate-400 bg-slate-100 px-2 font-sans text-base font-extrabold text-slate-950">{children}</kbd>
);

/** The keys for one kind of thing. */
export const KeyPanel: React.FC<{ group: KeyGroup; onOpenTool: (tool: ToolId) => void; t: Translations }> = ({ group, onOpenTool, t }) => {
  const x = t.tools;
  const [Icon, tile] = LOOKS[group];
  return (
    <Panel as="section" aria-labelledby={`keys-${group}`}>
      <h2 id={`keys-${group}`} className="mb-2 flex items-center gap-2.5 text-lg font-extrabold text-white">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-950 ${tile}`}>
          <Icon aria-hidden className="h-5 w-5" />
        </span>
        {x.groups[group]}
      </h2>
      <ul className="divide-y divide-slate-800">
        {KEY_GROUPS[group].map((key) => {
          const [name, note] = x.keys[key.id];
          return (
            <li key={key.id} className="flex items-center gap-3 py-2.5">
              <span className="flex w-25 shrink-0 flex-wrap gap-1">
                {'keys' in key ? key.keys.map((cap) => <KeyCap key={cap}>{cap}</KeyCap>) : <KeyCap>{x.mouse[key.id as MouseKeyId]}</KeyCap>}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold leading-tight text-white">{name}</span>
                {note && <span className="mt-0.5 block text-sm leading-snug text-slate-300">{note}</span>}
                {'tool' in key && (
                  <button type="button" onClick={() => onOpenTool(key.tool)} className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-amber-200 underline-offset-2 hover:text-amber-100 hover:underline cursor-pointer">
                    {x.needs(x.entries[key.tool].name)}
                    <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
                  </button>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
};
