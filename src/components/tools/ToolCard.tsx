import React, { useContext, useState } from 'react';
import { Archive, Backpack, BedDouble, ChevronDown, Milestone, Radar, type LucideIcon } from 'lucide-react';
import { OpenItemContext } from '../../utils/openItem';
import { TOOL_RECIPES, type ToolId } from '../../utils/tools';
import { TYPE_LOOKS, type CardLook } from '../cardLooks';
import { CraftTable } from '../items/CraftTable';
import { ItemIcon } from '../items/ItemIcon';
import { partName, type WayTexts } from '../items/WayDetails';

const LOOKS: Record<ToolId, CardLook & { icon: LucideIcon }> = {
  waystone: { ...TYPE_LOOKS.psychic, icon: Milestone },
  pokenav: { ...TYPE_LOOKS.water, icon: Radar },
  backpack: { ...TYPE_LOOKS.ground, icon: Backpack },
  storage: { ...TYPE_LOOKS.grass, icon: Archive },
  sleeping: { ...TYPE_LOOKS.ghost, icon: BedDouble },
};

/** One thing that makes playing easier: what it does, how to use it and how to make it. */
export const ToolCard: React.FC<{ tool: ToolId; texts: WayTexts }> = ({ tool, texts }) => {
  const x = texts.t.tools;
  const { frame, band, tile, mark, icon: Icon } = LOOKS[tool];
  const { name, short, steps } = x.entries[tool];
  const openItem = useContext(OpenItemContext);
  const [open, setOpen] = useState<number | null>(null);
  const recipes = TOOL_RECIPES[tool];
  return (
    <li id={`tool-${tool}`} className={`flex min-w-0 scroll-mt-32 flex-col overflow-hidden rounded-2xl border bg-slate-900 shadow-lg ${frame}`}>
      <div className={`relative flex items-center gap-3 overflow-hidden bg-gradient-to-r p-4 ${band}`}>
        <Icon aria-hidden className={`absolute -bottom-5 -right-3 h-24 w-24 opacity-15 ${mark}`} />
        <span className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-xl text-slate-950 ${tile}`}>
          <Icon aria-hidden className="h-8 w-8" />
        </span>
        <h2 className="relative min-w-0 text-xl font-extrabold leading-tight text-white">
          {name}
          <span className="mt-0.5 block text-sm font-semibold text-slate-100">{short}</span>
        </h2>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-200">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
        <div>
          <p className="mb-1.5 text-sm font-bold text-white">{x.craft}</p>
          <div className="flex flex-wrap gap-2">
            {recipes.map(({ item, recipe }, index) => {
              const old = recipe.parts.find(([id]) => id === 'cobblenav:pokenav_item_old');
              return (
                <button
                  key={index}
                  type="button"
                  aria-expanded={open === index}
                  onClick={() => setOpen(open === index ? null : index)}
                  className={`inline-flex min-h-12 max-w-full items-center gap-2 rounded-xl border px-2.5 py-1 text-left text-sm font-bold leading-tight text-white cursor-pointer ${open === index ? 'border-white bg-slate-700' : 'border-slate-700 bg-slate-800/80 hover:border-slate-400'}`}
                >
                  <ItemIcon id={item} className="h-8 w-8" />
                  <span className="min-w-0">
                    {partName(texts, item)}
                    {old && <span className="block text-xs font-semibold text-slate-300">{x.fromOld}</span>}
                  </span>
                  <ChevronDown aria-hidden className={`h-4 w-4 shrink-0 text-slate-300 ${open === index ? 'rotate-180' : ''}`} />
                </button>
              );
            })}
          </div>
          {open !== null && (
            <div className="mt-2">
              <CraftTable recipe={recipes[open].recipe} item={recipes[open].item} texts={texts} onOpenItem={openItem} />
            </div>
          )}
        </div>
      </div>
    </li>
  );
};
