import React from 'react';
import { ItemIcon } from '../items/ItemIcon';

/** One thing a raid can give, with its picture. */
export const LootTile: React.FC<{ icon: string; name: string; note: string }> = ({ icon, name, note }) => (
  <li className="flex min-w-0 items-center gap-2.5 rounded-xl bg-slate-950/60 p-2.5">
    <ItemIcon id={icon} className="h-9 w-9 shrink-0" />
    <span className="min-w-0">
      <span className="block break-words text-sm font-bold leading-tight text-white">{name}</span>
      <span className="mt-0.5 block text-sm font-semibold tabular-nums text-amber-200">{note}</span>
    </span>
  </li>
);
