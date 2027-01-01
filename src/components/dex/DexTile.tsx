import { memo } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';

interface DexTileProps {
  entry: SpawnEntry;
  caught: boolean;
  /** Below the name. */
  note?: string;
  /** What a tap opens. Without it a tap ticks the Pokémon. */
  opens?: string;
  onTap: (entry: SpawnEntry) => void;
  t: Translations;
}

/** One Pokémon. The whole tile is one button, so that nobody has to aim. */
export const DexTile = memo<DexTileProps>(({ entry, caught, note, opens, onTap, t }) => {
  const { band, frame } = TYPE_LOOKS[entry.types[0] ?? 'normal'];
  const Mark = opens ? ArrowRight : Check;
  const lit = caught && !opens;
  return (
    <li className="min-w-0">
      <button
        type="button"
        aria-pressed={opens ? undefined : caught}
        aria-label={`${opens ?? t.dex.caught}: ${entry.name}`}
        onClick={() => onTap(entry)}
        className={`flex h-full w-full touch-manipulation flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 text-center hover:brightness-110 cursor-pointer ${lit ? 'border-emerald-300' : frame}`}
      >
        <span className={`relative flex w-full flex-1 flex-col items-center bg-gradient-to-b px-1 pb-2 pt-1.5 ${band}`}>
          <span className="text-xs font-bold tabular-nums text-slate-100">#{String(entry.dexId).padStart(4, '0')}</span>
          {caught && opens && (
            <span className="absolute right-1.5 top-1.5 rounded-full bg-emerald-300 p-0.5 text-slate-950">
              <Check aria-label={t.dex.caught} className="h-3.5 w-3.5" />
            </span>
          )}
          <BigSprite src={entry.sprite} className="my-1 h-16 w-16 sm:h-20 sm:w-20" />
          <span className="my-auto w-full text-sm font-extrabold leading-tight text-white [overflow-wrap:anywhere]">{entry.name}</span>
          {note && <span className="mt-1 w-full text-xs font-semibold leading-tight text-cyan-100 [overflow-wrap:anywhere]">{note}</span>}
        </span>
        <span className={`flex min-h-10 w-full items-center justify-center gap-1.5 px-1 text-[13px] font-bold sm:text-sm ${lit ? 'bg-emerald-300 text-slate-950' : 'bg-slate-950/80 text-white'}`}>
          {opens || caught ? <Mark aria-hidden className="h-4 w-4 shrink-0" /> : <span aria-hidden className="h-4 w-4 shrink-0 rounded border-2 border-slate-300" />}
          {opens ? t.dex.look : t.dex.caught}
        </span>
      </button>
    </li>
  );
});
