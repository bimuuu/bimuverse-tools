import React, { useContext, useMemo } from 'react';
import { Backpack, Cherry, Coins, Egg, GitBranch, Plus, ShoppingBasket, Zap } from 'lucide-react';
import { addToBasket, countInBasket, useBasket } from '../../utils/basket';
import { getUsedIn } from '../../utils/itemFinder';
import { useMoney } from '../../utils/pokemonDetails';
import { OpenBerryContext, OpenHeldContext, OpenPowerContext } from '../../utils/openItem';
import { getItemPower } from '../../utils/powerItems';
import { Modal } from '../Modal';
import { StarButton } from '../StarButton';
import { PokemonSprite } from '../TypeBadge';
import { ItemIcon } from './ItemIcon';
import { ItemWays } from './ItemWays';
import { partName, type WayTexts } from './WayDetails';

const PARTS_SHOWN = 8;
const CHIP = 'inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/50 px-3 py-1 text-left text-xs font-semibold text-slate-200 hover:border-amber-300/60 hover:text-white cursor-pointer';

interface ItemModalProps {
  id: string;
  texts: WayTexts;
  onClose: () => void;
  onOpenItem: (id: string) => void;
  onOpenDrops: (id: string) => void;
  onOpenEvolution: (id: string) => void;
  onOpenBreeding: () => void;
  onOpenMoney: (goal: number, item: string) => void;
  onOpenBasket: () => void;
  onOpenLegendary: (dexId: number) => void;
}

/** One way to get an item in full, the others folded, and what the item is for. */
export const ItemModal: React.FC<ItemModalProps> = ({ id, texts, onClose, onOpenItem, onOpenDrops, onOpenEvolution, onOpenBreeding, onOpenMoney, onOpenBasket, onOpenLegendary }) => {
  const { data, lang, t, pokemonOf } = texts;
  const i = t.items;
  const item = data.items[id];
  const openBerry = useContext(OpenBerryContext);
  const openHeld = useContext(OpenHeldContext);
  const openPower = useContext(OpenPowerContext);
  const power = getItemPower(id);
  const sellPrice = useMoney().data?.items[id]?.price;
  const inBasket = countInBasket(useBasket(), id);
  const usedIn = useMemo(() => getUsedIn(data, id), [data, id]);
  const desc = id.startsWith('tm:') ? i.tmOf(item.name.slice(3)) : (lang === 'th' && item.descTh) || item.desc;
  const legendaries = item.uses?.legendary?.flatMap((dex) => pokemonOf(dex) ?? []) ?? [];

  return (
    <Modal label={item.name} closeLabel={t.closeModal} onClose={onClose}>
      <article className="flex flex-col gap-4 text-sm text-slate-200">
        <div className="relative min-h-24 pr-12">
          <StarButton star={id} name={item.name} className="right-0 top-13" t={t} />
          <div className="flex items-center gap-3">
            <ItemIcon id={id} className="h-12 w-12" />
            <div className="min-w-0">
              <h2 className="text-xl font-extrabold text-white">{item.name}</h2>
              {lang === 'th' && item.th && <p className="text-sm text-slate-400">{item.th}</p>}
            </div>
          </div>
          {desc && <p className="mt-1 text-sm leading-relaxed text-slate-300">{desc}</p>}
          {id.startsWith('cobblemon_expeditions:') && <p className="mt-1 text-xs text-slate-400">{i.expeditionNote}</p>}
          {sellPrice && <p className="mt-1 text-xs text-emerald-300">{t.money.sells(i.price(sellPrice))}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5 empty:hidden">
            {item.grow && id.endsWith('_berry') && (
              <button type="button" onClick={() => openBerry(id)} className={CHIP}>
                <Cherry className="h-3.5 w-3.5 text-blue-300" />
                {t.berries.open}
              </button>
            )}
            {power && (
              <button type="button" onClick={() => openPower(power)} className={CHIP}>
                <Zap className="h-3.5 w-3.5 text-amber-300" />
                {t.powers.howTo(t.powers.powers[power].button)}
              </button>
            )}
            {item.groups?.includes('battle') && (
              <button type="button" onClick={() => openHeld(id)} className={CHIP}>
                <Backpack className="h-3.5 w-3.5 text-red-300" />
                {t.held.open}
              </button>
            )}
            {item.shops && (
              <button type="button" onClick={() => onOpenMoney(item.shops![0][1], id)} className={CHIP}>
                <Coins className="h-3.5 w-3.5 text-emerald-300" />
                {t.money.earn}
              </button>
            )}
          </div>
          {item.shops && (
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => addToBasket(id)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-300 px-4 text-sm font-extrabold text-slate-950 transition-colors hover:bg-emerald-200 cursor-pointer">
                <Plus aria-hidden className="h-4 w-4" />
                {t.basket.put}
              </button>
              {inBasket > 0 && (
                <button type="button" onClick={onOpenBasket} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-800 px-4 text-sm font-bold text-white transition-colors hover:bg-slate-700 cursor-pointer">
                  <ShoppingBasket aria-hidden className="h-4 w-4 text-emerald-300" />
                  <span aria-live="polite">{t.basket.open(inBasket)}</span>
                </button>
              )}
            </div>
          )}
        </div>

        <ItemWays id={id} texts={texts} onOpenItem={onOpenItem} onOpenDrops={onOpenDrops} />

        {(item.uses || usedIn.length > 0) && (
          <section className="flex flex-col gap-3 border-t border-slate-800 pt-4">
            <h3 className="text-sm font-semibold text-slate-200">{i.usesTitle}</h3>
            {(item.uses?.evolution || item.uses?.breeding) && (
              <div className="flex flex-wrap gap-1.5">
                {item.uses.evolution && (
                  <button type="button" onClick={() => onOpenEvolution(id)} className={CHIP}>
                    <GitBranch className="h-3.5 w-3.5 text-cyan-300" />
                    {i.evolution}
                  </button>
                )}
                {item.uses.breeding && (
                  <button type="button" onClick={onOpenBreeding} className={CHIP}>
                    <Egg className="h-3.5 w-3.5 text-orange-300" />
                    {i.breeding}
                  </button>
                )}
              </div>
            )}
            {legendaries.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs text-slate-400">{i.legendary}</p>
                <div className="flex flex-wrap gap-1.5">
                  {legendaries.map((p) => (
                    <button key={p.id} type="button" onClick={() => onOpenLegendary(p.dexId!)} className={CHIP}>
                      <PokemonSprite src={p.sprite} alt="" className="h-7 w-7" />
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {usedIn.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs text-slate-400">{i.parts(usedIn.length)}</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {usedIn.slice(0, PARTS_SHOWN).map((other) => (
                    <button key={other} type="button" onClick={() => onOpenItem(other)} className={CHIP}>
                      <ItemIcon id={other} className="h-6 w-6" />
                      {partName(texts, other)}
                    </button>
                  ))}
                  {usedIn.length > PARTS_SHOWN && <span className="text-xs text-slate-400">{i.more(usedIn.length - PARTS_SHOWN)}</span>}
                </div>
              </div>
            )}
          </section>
        )}
      </article>
    </Modal>
  );
};
