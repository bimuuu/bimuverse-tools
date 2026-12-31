import React from 'react';
import type { LucideIcon } from 'lucide-react';
import type { PlaceArea } from '../types';

/** Frame, top band, icon tile and big symbol of each area. */
const THEMES: Record<PlaceArea, { frame: string; band: string; tile: string; mark: string }> = {
  plains: { frame: 'border-lime-400/50 hover:border-lime-300', band: 'from-lime-500/55 to-lime-500/15', tile: 'bg-lime-300', mark: 'text-lime-200' },
  forest: { frame: 'border-emerald-500/50 hover:border-emerald-300', band: 'from-emerald-600/70 to-emerald-600/20', tile: 'bg-emerald-400', mark: 'text-emerald-200' },
  desert: { frame: 'border-amber-400/50 hover:border-amber-300', band: 'from-amber-500/60 to-amber-500/15', tile: 'bg-amber-300', mark: 'text-amber-200' },
  snow: { frame: 'border-cyan-200/50 hover:border-cyan-100', band: 'from-cyan-200/50 to-cyan-200/15', tile: 'bg-cyan-100', mark: 'text-cyan-100' },
  mountain: { frame: 'border-stone-400/50 hover:border-stone-200', band: 'from-stone-400/55 to-stone-400/15', tile: 'bg-stone-300', mark: 'text-stone-200' },
  ocean: { frame: 'border-blue-400/50 hover:border-blue-300', band: 'from-blue-600/75 to-blue-600/20', tile: 'bg-blue-400', mark: 'text-blue-200' },
  cave: { frame: 'border-orange-500/50 hover:border-orange-300', band: 'from-orange-700/75 to-orange-700/20', tile: 'bg-orange-400', mark: 'text-orange-200' },
  nether: { frame: 'border-red-500/50 hover:border-red-300', band: 'from-red-700/80 to-red-700/20', tile: 'bg-red-400', mark: 'text-red-200' },
  end: { frame: 'border-violet-400/50 hover:border-violet-300', band: 'from-violet-600/70 to-violet-600/20', tile: 'bg-violet-300', mark: 'text-violet-200' },
};

interface AreaCardProps {
  theme: PlaceArea;
  icon: LucideIcon;
  title: string;
  subtitle: string;
  badge?: string;
  onClick: () => void;
  children: React.ReactNode;
}

/** A card in the colour of its area, so that neighbours are told apart at a glance. */
export const AreaCard: React.FC<AreaCardProps> = ({ theme, icon: Icon, title, subtitle, badge, onClick, children }) => {
  const { frame, band, tile, mark } = THEMES[theme];
  return (
    <button type="button" onClick={onClick} className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 text-left shadow-lg transition-[border-color,transform] hover:-translate-y-0.5 cursor-pointer ${frame}`}>
      <span className={`relative flex min-h-20 w-full items-center gap-3 overflow-hidden bg-gradient-to-r px-3.5 py-3 ${band}`}>
        <Icon aria-hidden className={`absolute -bottom-5 -right-3 h-24 w-24 opacity-15 ${mark}`} />
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-slate-950 shadow ${tile}`}>
          <Icon className="h-7 w-7" />
        </span>
        <span className="relative min-w-0 flex-1">
          <span className="block text-lg font-extrabold leading-tight text-white">{title}</span>
          <span className="mt-0.5 block text-xs font-medium text-slate-100">{subtitle}</span>
          {badge && <span className="mt-1 inline-block rounded-md bg-amber-300 px-1.5 py-0.5 text-[11px] font-bold text-slate-950">{badge}</span>}
        </span>
      </span>
      <span className="flex w-full flex-1 flex-col gap-2.5 p-3">{children}</span>
    </button>
  );
};

/** Up to three pictures in a row, each with its name. */
export const CardPictures: React.FC<{ children: React.ReactNode }> = ({ children }) => <span className="grid w-full flex-1 grid-cols-3 gap-2">{children}</span>;

export const CardPicture: React.FC<{ picture: React.ReactNode; name: string; note?: string }> = ({ picture, name, note }) => (
  <span className="flex min-w-0 flex-col items-center gap-1.5 rounded-xl bg-slate-800/80 px-1 pb-2 pt-2.5 text-center">
    {picture}
    <span className="flex w-full flex-1 flex-col items-center justify-center">
      <span className="line-clamp-3 w-full break-words text-xs font-bold leading-tight text-white">{name}</span>
      {note && <span className="mt-0.5 text-xs font-extrabold tabular-nums text-amber-200">{note}</span>}
    </span>
  </span>
);
