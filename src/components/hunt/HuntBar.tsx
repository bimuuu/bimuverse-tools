import React, { useContext } from 'react';
import { ArrowRight, Map as MapIcon } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { HuntContext } from '../../utils/openItem';
import { OriginContext } from '../../utils/pageHistory';

/** Way to the hunt plan while Pokémon are being picked for it on another page. */
export const HuntBar: React.FC<{ t: Translations }> = ({ t }) => {
  const { count, open } = useContext(HuntContext);
  const origin = useContext(OriginContext);
  return (
    // On small screens the way back is at the bottom too.
    <div className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-16 ${origin ? 'bottom-18 lg:bottom-6' : 'bottom-4 sm:bottom-6'}`}>
      <button
        type="button"
        onClick={() => open()}
        className="pointer-events-auto inline-flex min-h-12 items-center gap-2 rounded-xl bg-lime-400 px-4 text-sm font-extrabold text-slate-950 shadow-lg shadow-black/60 hover:bg-lime-300 cursor-pointer"
      >
        <MapIcon aria-hidden className="h-5 w-5 shrink-0" />
        <span role="status">{t.hunt.openPlan(count)}</span>
        <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
      </button>
    </div>
  );
};
