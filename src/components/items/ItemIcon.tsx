import React, { useState } from 'react';
import { BookOpen, Box, Disc3, Egg, Feather, Fish, FlaskConical, Gem, Package, PaintBucket, Palette, Pickaxe, Shirt, Sprout, Utensils, type LucideIcon } from 'lucide-react';
import { getItemKind, getItemPicture, type ItemKind } from '../../utils/itemIcons';

const SYMBOLS: Record<ItemKind, [LucideIcon, string]> = {
  disc: [Disc3, 'text-violet-300'],
  potion: [FlaskConical, 'text-pink-300'],
  book: [BookOpen, 'text-amber-200'],
  dye: [Palette, 'text-fuchsia-300'],
  egg: [Egg, 'text-orange-200'],
  bucket: [PaintBucket, 'text-sky-300'],
  tool: [Pickaxe, 'text-slate-300'],
  armor: [Shirt, 'text-indigo-300'],
  fish: [Fish, 'text-cyan-300'],
  food: [Utensils, 'text-orange-300'],
  gem: [Gem, 'text-teal-300'],
  plant: [Sprout, 'text-lime-300'],
  part: [Feather, 'text-rose-200'],
  block: [Box, 'text-amber-500'],
  other: [Package, 'text-slate-400'],
};

interface ItemIconProps {
  /** Full id, or the bare name that battle data uses ("lifeorb"). */
  id: string;
  className?: string;
}

/** The item's own picture where its mod allows it, or a symbol for its kind. The name always stands next to it. */
export const ItemIcon: React.FC<ItemIconProps> = ({ id, className = 'h-8 w-8' }) => {
  const src = getItemPicture(id);
  const [failed, setFailed] = useState<string>();
  if (src && failed !== src) {
    // Moving pictures are a strip of frames: the first one is shown.
    return <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailed(src)} className={`pixelated shrink-0 select-none object-cover object-top ${className}`} />;
  }
  const [Symbol, color] = SYMBOLS[getItemKind(id)];
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center rounded-md bg-slate-800/70 ${className}`}>
      <Symbol className={`h-[68%] w-[68%] ${color}`} strokeWidth={1.75} />
    </span>
  );
};
