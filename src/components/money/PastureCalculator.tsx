import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import type { MoneyData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getPastureHour } from '../../utils/money';
import { ItemIcon } from '../items/ItemIcon';
import { CALC_GRID, RESULT_BOX } from '../CalcParts';
import { Choice } from '../Choices';
import { Stepper, Total } from './MoneyParts';

/** What Gimmighoul in a pasture bring in. */
export const PastureCalculator: React.FC<{ data: MoneyData; t: Translations }> = ({ data, t }) => {
  const m = t.money;
  const { pasture } = data;
  const [mons, setMons] = useState(1);
  const [friendly, setFriendly] = useState(false);
  return (
    <div className={`mt-4 ${CALC_GRID}`}>
      <div className="flex min-w-0 flex-col gap-4">
        <section>
          <h3 className="mb-1.5 text-sm font-bold text-white">{m.mons(pasture.slots)}</h3>
          <Stepper name="Gimmighoul" value={mons} max={pasture.slots} onChange={setMons} t={t} />
        </section>
        <Choice active={friendly} onClick={() => setFriendly(!friendly)} className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm sm:w-fit">
          <Heart aria-hidden className={`h-5 w-5 shrink-0 ${friendly ? 'fill-current' : 'text-pink-300'}`} />
          {m.friendly(1 + pasture.friendshipBonus)}
        </Choice>
      </div>
      <section aria-label={m.perHour} className={`${RESULT_BOX} flex flex-col gap-4`}>
        <div className="flex items-center gap-3">
          <span className="shrink-0 rounded-xl bg-slate-800/80 p-2">
            <ItemIcon id={pasture.coin} className="h-12 w-12" />
          </span>
          <h3 className="text-lg font-extrabold leading-tight text-white">Gimmighoul ×{mons}</h3>
        </div>
        <Total label={m.perHour} amount={getPastureHour(data) * mons * (friendly ? 1 + pasture.friendshipBonus : 1)} />
        <p className="border-t border-slate-800 pt-3 text-sm text-slate-300">{m.pastureNote}</p>
      </section>
    </div>
  );
};
