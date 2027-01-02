import React from 'react';
import { Award, BookOpen, Presentation, Recycle, ScanLine, type LucideIcon } from 'lucide-react';
import { CARD_DUST, CARD_RARITIES, CARD_RECIPES, type CardGuideId } from '../../utils/cards';
import { TYPE_LOOKS, type CardLook } from '../cardLooks';
import { GuideCard } from '../items/GuideCard';
import type { WayTexts } from '../items/WayDetails';
import { RARITY_FILL } from './cardColors';

const LOOKS: Record<CardGuideId, CardLook & { icon: LucideIcon }> = {
  binder: { ...TYPE_LOOKS.ground, icon: BookOpen },
  grade: { ...TYPE_LOOKS.water, icon: Award },
  recycle: { ...TYPE_LOOKS.grass, icon: Recycle },
  make: { ...TYPE_LOOKS.psychic, icon: ScanLine },
  show: { ...TYPE_LOOKS.ghost, icon: Presentation },
};

/** One thing to do with cards. */
export const CardGuide: React.FC<{ guide: CardGuideId; texts: WayTexts }> = ({ guide, texts }) => {
  const c = texts.t.cards;
  const dust = guide === 'recycle' ? 'gives' : guide === 'make' ? 'costs' : undefined;
  return (
    <GuideCard id={`card-${guide}`} look={LOOKS[guide]} {...c.guides[guide]} craft={texts.t.tools.craft} recipes={CARD_RECIPES[guide]} texts={texts}>
      {dust && (
        <div>
          <p className="mb-1.5 text-sm font-bold text-white">{c.dust[dust]}</p>
          <ul className="grid grid-cols-3 gap-1.5 text-center text-slate-950">
            {CARD_RARITIES.map((rarity) => (
              <li key={rarity} className={`min-w-0 rounded-lg px-1 py-1.5 leading-tight ${RARITY_FILL[rarity]}`}>
                <span className="block text-xs font-bold">{c.rarities[rarity]}</span>
                <span className="block text-base font-extrabold tabular-nums">{CARD_DUST[rarity][dust].toLocaleString('en-US')}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </GuideCard>
  );
};
