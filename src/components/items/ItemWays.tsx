import React, { useMemo } from 'react';
import { ChevronDown } from 'lucide-react';
import { getItemWays } from '../../utils/itemFinder';
import { WayDetails, type WayTexts } from './WayDetails';

interface ItemWaysProps {
  id: string;
  texts: WayTexts;
  onOpenItem: (id: string) => void;
  onOpenDrops: (id: string) => void;
}

/** The easiest way to get an item in full, and the others folded. */
export const ItemWays: React.FC<ItemWaysProps> = ({ id, texts, onOpenItem, onOpenDrops }) => {
  const { data, t } = texts;
  const i = t.items;
  const [best, ...others] = useMemo(() => getItemWays(data, data.items[id]), [data, id]);
  const details = { item: id, texts, onOpenItem, onOpenDrops: () => onOpenDrops(id) };
  return (
    <>
      {best ? (
        <section className={`rounded-xl border p-3 ${best.kind === 'gacha' ? 'border-slate-700' : 'border-amber-300/50 bg-amber-300/5'}`}>
          <h3 className="mb-2 flex flex-wrap items-center gap-2 text-sm font-bold text-white">
            {best.kind !== 'gacha' && <span className="rounded bg-amber-300 px-1.5 py-0.5 text-[12px] text-slate-950">{i.best}</span>}
            {i.ways[best.kind]}
          </h3>
          <WayDetails way={best} {...details} />
        </section>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-700 px-4 py-6 text-center font-semibold text-slate-300">{i.none}</p>
      )}

      {others.length > 0 && (
        <section>
          <h3 className="mb-1.5 text-sm font-semibold text-slate-200">{i.others}</h3>
          <div className="flex flex-col gap-1.5">
            {others.map((way) => (
              <details key={way.kind} className="group rounded-xl border border-slate-800">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3 font-semibold text-slate-200 hover:text-white [&::-webkit-details-marker]:hidden">
                  {i.ways[way.kind]}
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                </summary>
                <div className="px-2 pb-2">
                  <WayDetails way={way} {...details} />
                </div>
              </details>
            ))}
          </div>
        </section>
      )}
    </>
  );
};
