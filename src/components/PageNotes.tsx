import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import { Panel } from './Panel';

/** Splits "Topic: text" so the topic can stand out. */
function splitNote(note: string): [string, string] {
  const at = note.indexOf(': ');
  return at < 0 ? ['', note] : [note.slice(0, at), note.slice(at + 2)];
}

/** The short facts of a page or window, folded away. Each note is "Topic: text" and gets a box of its own. */
export const PageNotes: React.FC<{ notes: string[]; /** Replaces "Good to know". */ title?: string; className?: string; t: Translations }> = ({ notes, title, className = '', t }) => (
  <Panel as="details" padding="" className={`group @container ${className}`}>
    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-4 text-sm font-semibold text-slate-200 hover:text-white [&::-webkit-details-marker]:hidden">
      {title ?? t.notesTitle}
      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
    </summary>
    <ul className="grid gap-2.5 border-t border-slate-800 p-4 @xl:grid-cols-2">
      {notes.map((note) => {
        const [topic, text] = splitNote(note);
        return (
          <li key={note} className="rounded-xl border border-slate-700/70 bg-slate-950/50 px-3.5 py-3 @xl:last:odd:col-span-2">
            {topic && <strong className="block text-sm font-bold text-white">{topic}</strong>}
            <span className="mt-1 block text-sm leading-relaxed text-slate-300">{text}</span>
          </li>
        );
      })}
    </ul>
  </Panel>
);
