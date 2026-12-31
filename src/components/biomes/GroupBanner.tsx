import React from 'react';
import type { Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { FoundGroup } from '../../utils/biomeGroups';
import { getGroupLook } from './biomeLooks';

interface GroupBannerProps {
  group: FoundGroup;
  /** Biomes on the page. */
  count: number;
  lang: Language;
  t: Translations;
}

/** Tells which group of biomes the page shows, and what is left out of it. */
export const GroupBanner: React.FC<GroupBannerProps> = ({ group, count, lang, t }) => {
  const x = t.biomesPage;
  const { look, icon: Icon } = getGroupLook(group.id);
  return (
    <div className={`relative mt-4 flex items-center gap-3 overflow-hidden rounded-2xl border-2 bg-slate-900 bg-gradient-to-r px-4 py-3.5 shadow-lg sm:gap-4 ${look.band} ${look.frame}`}>
      <Icon aria-hidden className={`absolute -bottom-6 right-0 h-32 w-32 opacity-15 ${look.mark}`} />
      <span className={`flex h-14 w-14 shrink-0 items-center justify-center self-start rounded-xl text-slate-950 shadow ${look.tile}`}>
        <Icon className="h-8 w-8" />
      </span>
      <div className="relative min-w-0 flex-1">
        <h2 className="text-xl font-extrabold leading-tight text-white sm:text-2xl">{group.name}</h2>
        <p role="status" className="mt-0.5 text-sm font-semibold text-slate-100">
          {[lang === 'th' && group.th, x.count(count)].filter(Boolean).join(' · ')}
        </p>
        {group.except.length > 0 && (
          <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-white">
            {x.except}
            {group.except.map((name) => (
              <span key={name} className="rounded-md border border-rose-300/60 bg-rose-950/80 px-1.5 py-0.5 text-rose-100">
                {name}
              </span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
};
