import React from 'react';
import type { LucideIcon } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { Star } from '../utils/stars';
import type { CardLook } from './cardLooks';
import { StarredCard } from './StarButton';

interface AreaCardProps {
  look: CardLook;
  icon: LucideIcon;
  /** Takes the place of the icon tile. */
  picture?: React.ReactNode;
  title: string;
  subtitle?: string;
  badge?: string;
  /** Right end of the band. */
  corner?: React.ReactNode;
  /** Puts a star button at the right end of the band, in place of a corner. */
  star?: { id: Star; t: Translations };
  onClick: () => void;
  children: React.ReactNode;
}

/** A card in the colour of its area, so that neighbours are told apart at a glance. */
export const AreaCard: React.FC<AreaCardProps> = ({ look, icon: Icon, picture, title, subtitle, badge, corner, star, onClick, children }) => {
  const { frame, band, tile, mark } = look;
  const card = (
    <button type="button" onClick={onClick} className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 text-left shadow-lg cursor-pointer ${star ? '' : 'card-lift'} ${frame}`}>
      <span className={`relative flex min-h-20 w-full items-center gap-3 overflow-hidden bg-gradient-to-r px-3.5 py-3 ${band}`}>
        <Icon aria-hidden className={`absolute -bottom-5 -right-3 h-24 w-24 opacity-15 ${mark}`} />
        {picture ?? (
          <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-slate-950 shadow ${tile}`}>
            <Icon className="h-7 w-7" />
          </span>
        )}
        <span className="relative min-w-0 flex-1">
          <span className="block break-words text-lg font-extrabold leading-tight text-white">{title}</span>
          {subtitle && <span className="mt-0.5 block text-xs font-medium text-slate-100">{subtitle}</span>}
          {badge && <span className="mt-1 inline-block rounded-md bg-amber-300 px-1.5 py-0.5 text-[11px] font-bold text-slate-950">{badge}</span>}
        </span>
        {star ? <span aria-hidden className="w-8 shrink-0" /> : corner && <span className="relative shrink-0">{corner}</span>}
      </span>
      <span className="flex w-full flex-1 flex-col gap-2.5 p-3">{children}</span>
    </button>
  );
  return star ? (
    <StarredCard star={star.id} name={title} className="right-3 top-3" t={star.t}>
      {card}
    </StarredCard>
  ) : (
    card
  );
};

const COLUMNS = ['', 'grid-cols-1', 'grid-cols-2', 'grid-cols-3'];
/** Up to three pictures in a row, each with its name. With `count`, fewer than three fill the row. */
export const CardPictures: React.FC<{ count?: number; children: React.ReactNode }> = ({ count = 3, children }) => (
  <span className={`grid w-full flex-1 gap-2 ${COLUMNS[Math.min(count, 3)]}`}>{children}</span>
);

export const CardPicture: React.FC<{ picture: React.ReactNode; name: string; note?: string }> = ({ picture, name, note }) => (
  <span className="flex min-w-0 flex-col items-center gap-1.5 rounded-xl bg-slate-800/80 px-1 pb-2 pt-2.5 text-center">
    <span className="card-picture flex">{picture}</span>
    <span className="flex w-full flex-1 flex-col items-center justify-center">
      <span className="line-clamp-3 w-full break-words text-xs font-bold leading-tight text-white">{name}</span>
      {note && <span className="mt-0.5 text-xs font-extrabold tabular-nums text-amber-200">{note}</span>}
    </span>
  </span>
);
