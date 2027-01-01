import { memo } from 'react';
import type { SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { CaughtButton } from './CaughtButton';

interface DexTileProps {
  entry: SpawnEntry;
  /** Below the name. */
  note?: string;
  /** What the picture opens, for screen readers. */
  openLabel: string;
  onOpen: (entry: SpawnEntry) => void;
  onToggle: (entry: SpawnEntry, on: boolean) => void;
  t: Translations;
}

/** One Pokémon: the picture opens it, the button below ticks it. */
export const DexTile = memo<DexTileProps>(({ entry, note, openLabel, onOpen, onToggle, t }) => {
  const { band, frame } = TYPE_LOOKS[entry.types[0] ?? 'normal'];
  return (
    <li className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 ${frame}`}>
      <button type="button" aria-label={`${openLabel}: ${entry.name}`} onClick={() => onOpen(entry)} className={`flex w-full flex-1 flex-col items-center bg-gradient-to-b px-1 pb-2 pt-1.5 text-center hover:brightness-110 cursor-pointer ${band}`}>
        <span className="text-xs font-bold tabular-nums text-slate-100">#{String(entry.dexId).padStart(4, '0')}</span>
        <BigSprite src={entry.sprite} className="my-1 h-16 w-16 sm:h-20 sm:w-20" />
        <span className="my-auto w-full text-sm font-extrabold leading-tight text-white [overflow-wrap:anywhere]">{entry.name}</span>
        {note && <span className="mt-1 w-full text-xs font-semibold leading-tight text-cyan-100 [overflow-wrap:anywhere]">{note}</span>}
      </button>
      <CaughtButton dexId={entry.dexId!} name={entry.name} onToggle={(on) => onToggle(entry, on)} className="w-full px-1 max-sm:text-[13px]" t={t} />
    </li>
  );
});
