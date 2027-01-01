import React, { useContext } from 'react';
import { PackageSearch, Repeat, Swords } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { getFormName } from '../../utils/formNames';
import type { FormWay } from '../../utils/formWays';
import { OpenItemContext } from '../../utils/openItem';
import { HintButton } from '../HintButton';
import { ItemIcon } from '../items/ItemIcon';

/** How a form is reached: with an item, or by itself in a battle. */
export const FormWayGuide: React.FC<{ way: FormWay; name: string; label: string; t: Translations }> = ({ way, name, label, t }) => {
  const w = t.formWays;
  const openItem = useContext(OpenItemContext);
  const Icon = way.kind === 'battle' ? Swords : Repeat;
  const note = way.kind === 'battle' ? w.battleOnly : way.kind === 'build' ? w.buildNote(way.minutes) : way.note ? w.notes[way.note] : way.kind === 'hold' ? w.holdNote : '';
  const text = way.kind === 'battle' ? w.moments[way.when] : way.kind === 'build' ? w.build(way.cells, way.cores) : w[way.kind](name, way.item.name);
  return (
    <section className="rounded-xl bg-cyan-500/15 p-3">
      <h3 className="mb-2.5 flex items-center gap-2 text-base font-bold text-white">
        <Icon aria-hidden className="h-5 w-5 shrink-0 text-cyan-300" />
        {w.title(getFormName(name, label))}
      </h3>
      <div className="flex items-center gap-3">
        {way.kind !== 'battle' && <ItemIcon id={way.item.id} className="h-11 w-11 shrink-0" />}
        <div className="min-w-0">
          <p className="text-[15px] font-semibold leading-snug text-white">{text}</p>
          {note && <p className="mt-1 text-[13px] leading-relaxed text-slate-300">{note}</p>}
        </div>
      </div>
      {/* Nothing tells where to get an Ange. */}
      {way.kind !== 'battle' && !('note' in way && way.note === 'ange') && <HintButton icon={PackageSearch} text={t.fusion.item(way.item.name)} onClick={() => openItem(way.item.id)} strong className="mt-3 w-full sm:w-auto" />}
    </section>
  );
};
