import React from 'react';
import type { Translations } from '../i18n/translations';
import { RARITY_STYLES } from './cardLooks';

/** How rare a Pokémon is, readable on any colour. */
export const RarityBadge: React.FC<{ rarity: string; className?: string; t: Translations }> = ({ rarity, className = '', t }) => (
  <span className={`inline-flex shrink-0 rounded-full bg-slate-950/70 ${className}`}>
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${RARITY_STYLES[rarity] ?? RARITY_STYLES.Unknown}`}>{t.rarityLabel(rarity)}</span>
  </span>
);
