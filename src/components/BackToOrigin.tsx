import React, { useContext, useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { PageTab } from '../types';
import { goToOrigin, OriginContext, useWindowFromLink } from '../utils/pageHistory';

const LOOK = 'inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-100 px-4 text-left text-sm font-bold text-slate-950 hover:bg-white cursor-pointer';

/** Pages with a result that stays at the bottom of small screens. */
const RESULT_BELOW: PageTab[] = ['catching', 'type-chart', 'money'];

/** Way back to the page whose link was followed; it stays in reach while scrolling. */
export const BackToOrigin: React.FC<{ tab: PageTab }> = ({ tab }) => {
  const origin = useContext(OriginContext);
  const placeRef = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  const shown = Boolean(origin);
  useEffect(() => {
    if (!shown || !placeRef.current) return;
    // The page header covers the top.
    const observer = new IntersectionObserver(([at]) => setAway(!at.isIntersecting), { rootMargin: '-100px 0px 0px 0px' });
    observer.observe(placeRef.current);
    return () => {
      observer.disconnect();
      setAway(false);
    };
  }, [shown]);

  if (!origin) return null;
  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
      <div ref={placeRef} className="flex">
        <button type="button" onClick={goToOrigin} className={LOOK}>
          <ArrowLeft aria-hidden className="h-5 w-5 shrink-0" />
          {origin.label}
        </button>
      </div>
      {away && (
        <button type="button" onClick={goToOrigin} aria-label={origin.label} title={origin.label} className={`${LOOK} fixed left-4 z-30 shadow-lg shadow-black/60 lg:bottom-6 lg:left-6 ${RESULT_BELOW.includes(tab) ? 'bottom-20' : 'bottom-4'}`}>
          <ArrowLeft aria-hidden className="h-5 w-5 shrink-0" />
          {origin.page}
        </button>
      )}
    </div>
  );
};

/** The same in a details window that a link opened, where closing only leads to the list behind it. */
export const BackFromWindow: React.FC = () => {
  const origin = useContext(OriginContext);
  const fromLink = useWindowFromLink();
  if (!origin || !fromLink) return null;
  return (
    <div className="mb-4 pr-14">
      <button type="button" onClick={goToOrigin} className={LOOK}>
        <ArrowLeft aria-hidden className="h-5 w-5 shrink-0" />
        {origin.label}
      </button>
    </div>
  );
};
