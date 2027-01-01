import React from 'react';
import type { Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import { BASICS_ENTRIES, type BasicsTopic } from '../../utils/basics';
import { TypeBadge } from '../TypeBadge';
import { BasicsLinkList } from './BasicsLinkList';
import { BASICS_LOOKS } from './basicsLooks';

/** One status, weather, terrain or hazard: what it does, who it leaves alone, and what causes and stops it. */
export const BasicsCard: React.FC<{ topic: BasicsTopic; entry: (typeof BASICS_ENTRIES)[BasicsTopic][number]; lang: Language; t: Translations }> = ({ topic, entry, lang, t }) => {
  const x = t.basics;
  const { frame, band, tile, mark, icon: Icon } = BASICS_LOOKS[entry.id];
  const text = x.entries[entry.id];
  const label = (children: string) => <p className="mb-1.5 text-xs font-semibold text-slate-300">{children}</p>;
  return (
    <li className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-slate-900 shadow-lg ${frame}`}>
      <div className={`relative flex items-center gap-3 overflow-hidden bg-gradient-to-r p-4 ${band}`}>
        <Icon aria-hidden className={`absolute -bottom-5 -right-3 h-24 w-24 opacity-15 ${mark}`} />
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-slate-950 ${tile}`}>
          <Icon aria-hidden className="h-7 w-7" />
        </span>
        <h3 className="relative min-w-0 text-xl font-extrabold leading-tight text-white">
          {text.name}
          {lang === 'th' && text.thai && <span className="block text-sm font-semibold text-slate-200">{text.thai}</span>}
        </h3>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <ul className="space-y-1.5">
          {text.effects.map((effect, index) => (
            <li key={effect} className={index === 0 ? 'text-base font-extrabold leading-snug text-white' : 'text-sm leading-relaxed text-slate-200'}>
              {effect}
            </li>
          ))}
        </ul>
        {entry.safe && (
          <div>
            {label(x.safe)}
            <div className="flex flex-wrap gap-1.5">
              {entry.safe.map((type) => (
                <TypeBadge key={type} type={type} label={t.typeNames[type]} />
              ))}
            </div>
          </div>
        )}
        <div className="mt-auto flex flex-col gap-3">
          <div>
            {label(x.causes)}
            <BasicsLinkList moves={entry.moves} abilities={entry.abilities} t={t} />
          </div>
          {entry.items && (
            <div>
              {label(topic === 'status' ? x.cures : x.longer)}
              <BasicsLinkList items={entry.items} t={t} />
            </div>
          )}
        </div>
      </div>
    </li>
  );
};
