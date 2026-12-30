import React, { useContext } from 'react';
import { PackageSearch } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { OpenItemContext } from '../../utils/openItem';

/** Not on the Item finder: groups of items, gacha machines, and what the files know no single way for. */
const NOT_LISTED = /^(#|cobbledgacha:|minecraft:(potion|splash_potion|lingering_potion|tipped_arrow|barrier|written_book|firework_star|wither_skeleton_skull)$)/;

/** Link to the Item finder. */
export const OpenItemButton: React.FC<{ id: string; t: Translations }> = ({ id, t }) => {
  const openItem = useContext(OpenItemContext);
  if (NOT_LISTED.test(id)) return null;
  return (
    <button
      type="button"
      onClick={() => openItem(id)}
      className="mt-1 inline-flex min-h-10 sm:min-h-7 items-center gap-1.5 text-xs font-semibold text-amber-200 underline-offset-2 hover:text-amber-100 hover:underline cursor-pointer"
    >
      <PackageSearch className="h-3.5 w-3.5 shrink-0" />
      {t.items.open}
    </button>
  );
};
