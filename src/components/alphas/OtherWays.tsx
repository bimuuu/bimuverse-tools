import React, { useContext } from 'react';
import { ChevronRight } from 'lucide-react';
import type { AlphasData, PageTab } from '../../types';
import type { Translations } from '../../i18n/translations';
import { OpenItemContext } from '../../utils/openItem';
import { ItemIcon } from '../items/ItemIcon';

/** Ways to get an Alpha without looking for a herd, best chance first. */
export const OtherWays: React.FC<{ data: AlphasData; onOpenPage: (tab: PageTab) => void; t: Translations }> = ({ data: { ways }, onOpenPage, t }) => {
  const x = t.alphas;
  const openItem = useContext(OpenItemContext);
  const cards = [
    { id: 'fossil', icon: 'cobblemon:helix_fossil', oneIn: ways.fossil, open: () => onOpenPage('fossils') },
    { id: 'monitor', icon: 'cobblemon:upgrade', oneIn: ways.monitor, open: () => openItem('cobblemon:monitor') },
    { id: 'bait', icon: ways.bait[0], oneIn: Math.round(1 / ways.bait[1]), open: () => openItem(ways.bait[0]) },
    { id: 'honey', icon: 'cobblemon:saccharine_sapling', oneIn: ways.honey, open: () => openItem('minecraft:honey_bottle') },
  ] as const;
  return (
    <ul className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4">
      {cards.map(({ id, icon, oneIn, open }) => {
        const { name, text, button } = x.ways[id];
        return (
          <li key={id} className="grid card-lift">
            <button type="button" onClick={open} className="flex min-w-0 flex-col rounded-2xl border-2 border-violet-300/40 bg-gradient-to-br from-violet-500/25 to-slate-900 p-4 text-left cursor-pointer hover:border-violet-300">
              <span className="flex items-center gap-3">
                <ItemIcon id={icon} className="h-14 w-14" />
                <span className="min-w-0">
                  <span className="block text-lg font-extrabold leading-tight text-white">{name}</span>
                  <span className="mt-1.5 inline-flex rounded-md bg-violet-300 px-2 py-0.5 text-sm font-extrabold tabular-nums text-slate-950">{t.fossilsPage.oneIn(oneIn)}</span>
                </span>
              </span>
              <span className="mt-3 block flex-1 text-sm leading-relaxed text-slate-200">{text}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-violet-200">
                {button}
                <ChevronRight aria-hidden className="h-4 w-4" />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};
