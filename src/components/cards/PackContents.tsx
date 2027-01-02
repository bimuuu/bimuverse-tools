import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { CARD_CHANCES, cardItem, PACK_CARDS } from '../../utils/cards';
import { ItemIcon } from '../items/ItemIcon';
import { Panel } from '../Panel';
import { RARITY_FILL } from './cardColors';

/** The five cards of a booster pack, and what each can be. */
export const PackContents: React.FC<{ onOpenMake: () => void; t: Translations }> = ({ onOpenMake, t }) => {
  const c = t.cards;
  return (
    <Panel as="section" aria-labelledby="card-pack" className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <ItemIcon id={cardItem('booster_pack')} className="h-12 w-12" />
        <div className="min-w-0">
          <h2 id="card-pack" className="text-xl font-extrabold leading-tight text-white">
            {c.packTitle}
          </h2>
          <p className="mt-0.5 text-sm text-slate-300">{c.packText}</p>
        </div>
      </div>
      <ul className="grid gap-3 md:grid-cols-[1fr_1fr_2fr]">
        {PACK_CARDS.map(({ count, odds }) => (
          <li key={odds[0][0]} className="flex min-w-0 flex-col gap-3 rounded-xl bg-slate-950/50 p-4">
            <div className="flex items-center gap-3">
              <span aria-hidden className="flex shrink-0 gap-1">
                {Array.from({ length: count }, (_, index) => (
                  <span key={index} className={`h-10 w-7 rounded-md ${RARITY_FILL[odds[odds.length - 1][0]]}`} />
                ))}
              </span>
              <p className="text-base font-bold text-white">{c.count(count)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {odds.map(([rarity, percent]) => (
                <span key={rarity} className={`rounded-lg px-2.5 py-1 text-sm font-extrabold text-slate-950 ${RARITY_FILL[rarity]}`}>
                  {c.rarities[rarity]}
                  {percent < 100 && ` ${percent}%`}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="flex gap-3 rounded-xl bg-amber-300/15 p-4">
          <Sparkles aria-hidden className="h-7 w-7 shrink-0 text-amber-300" />
          <p className="min-w-0 text-sm leading-relaxed text-slate-100">
            <strong className="block text-base text-white">{c.lucky(CARD_CHANCES.lucky)}</strong>
            {c.luckyText}
          </p>
        </div>
        <button type="button" onClick={onOpenMake} className="flex items-center gap-3 rounded-xl bg-rose-400/15 p-4 text-left hover:bg-rose-400/25 cursor-pointer">
          <span aria-hidden className={`h-10 w-7 shrink-0 rounded-md ${RARITY_FILL.mythic}`} />
          <span className="min-w-0 flex-1 text-sm leading-relaxed text-slate-100">
            <strong className="block text-base text-white">{c.mythic}</strong>
            {c.mythicText}
          </span>
          <ArrowRight aria-hidden className="h-5 w-5 shrink-0 text-rose-200" />
        </button>
      </div>
    </Panel>
  );
};
