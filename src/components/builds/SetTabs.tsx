import React, { useEffect, useRef } from 'react';
import { LayoutGrid } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { StepNumber, type TeamSlot } from './TeamBar';

interface SetTabsProps {
  team: TeamSlot[];
  /** Null: the overview. Undefined: something else is shown. */
  open: number | null | undefined;
  onOpen: (index: number | null) => void;
  t: Translations;
}

const TAB = 'flex h-full min-h-20 w-full flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 py-1.5 text-center text-xs font-extrabold leading-tight cursor-pointer';

/** Right above the sets: whose moves are shown, and the way to the others. */
export const SetTabs: React.FC<SetTabsProps> = ({ team, open, onOpen, t }) => {
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const chosen = list?.querySelector<HTMLElement>('[aria-pressed="true"]')?.parentElement;
    if (list && chosen) list.scrollLeft = chosen.offsetLeft - (list.clientWidth - chosen.offsetWidth) / 2;
  }, [open]);
  return (
    <section aria-labelledby="builds-sets" className="mb-4">
      <h2 id="builds-sets" className="flex items-center gap-2.5 text-base font-extrabold text-white">
        <StepNumber n={3} />
        {t.builds.setsTitle}
      </h2>
      <p className="mb-2.5 mt-1.5 text-sm text-slate-300">{t.builds.setsHint}</p>
      {/* One line that scrolls sideways on phones. */}
      <ul ref={listRef} className="relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0 sm:pb-0">
        <li className="w-22 shrink-0 sm:w-auto">
          <button type="button" aria-pressed={open === null} onClick={() => onOpen(null)} className={`${TAB} ${open === null ? 'border-teal-300 bg-teal-300 text-slate-950' : 'border-slate-600 bg-slate-800 text-white hover:border-teal-300'}`}>
            <LayoutGrid aria-hidden className="h-7 w-7 shrink-0" />
            {t.builds.overview}
          </button>
        </li>
        {team.map((mon, i) => {
          const look = TYPE_LOOKS[mon.type ?? 'normal'];
          return (
            <li key={i} className="w-22 shrink-0 sm:w-auto">
              <button type="button" aria-pressed={open === i} onClick={() => onOpen(i)} className={`${TAB} bg-slate-900 bg-gradient-to-b text-white ${look.band} ${open === i ? 'border-white ring-2 ring-inset ring-white/40' : `${look.frame} hover:border-white`}`}>
                <BigSprite src={mon.sprite} className="h-12 w-12" />
                <span className="w-full [overflow-wrap:anywhere]">{mon.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
