import React, { useContext } from 'react';
import { BookOpen, Fingerprint } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import type { BasicsLinks } from '../../utils/basics';
import { OpenAbilityContext, OpenItemContext, OpenMoveContext } from '../../utils/openItem';
import { ItemIcon } from '../items/ItemIcon';

const CHIP = 'inline-flex min-h-10 max-w-full items-center gap-2 rounded-xl bg-slate-800 px-3 py-1 text-left text-sm font-bold leading-tight text-white hover:bg-slate-700 cursor-pointer';

/** Moves, abilities and items as buttons that open their own windows. */
export const BasicsLinkList: React.FC<BasicsLinks & { t: Translations }> = ({ moves = {}, abilities = {}, items = {}, t }) => {
  const openMove = useContext(OpenMoveContext);
  const openAbility = useContext(OpenAbilityContext);
  const openItem = useContext(OpenItemContext);
  const chip = (id: string, name: string, kind: string, icon: React.ReactNode, onClick: () => void) => (
    <li key={id} className="max-w-full">
      <button type="button" title={kind} onClick={onClick} className={CHIP}>
        {icon}
        <span className="min-w-0 break-words">{name}</span>
      </button>
    </li>
  );
  return (
    <ul className="flex flex-wrap gap-2">
      {Object.entries(moves).map(([id, name]) => chip(id, name, t.basics.move, <BookOpen aria-hidden className="h-4 w-4 shrink-0 text-green-300" />, () => openMove(id)))}
      {Object.entries(abilities).map(([id, name]) => chip(id, name, t.basics.ability, <Fingerprint aria-hidden className="h-4 w-4 shrink-0 text-orange-300" />, () => openAbility(id)))}
      {Object.entries(items).map(([id, name]) => chip(id, name, t.items.open, <ItemIcon id={`cobblemon:${id}`} className="h-7 w-7" />, () => openItem(`cobblemon:${id}`)))}
    </ul>
  );
};
