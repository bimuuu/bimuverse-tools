import React, { useRef, useState } from 'react';
import { Apple, Check, Coins, Gem, Pill, Star, TrendingUp, Utensils, type LucideIcon } from 'lucide-react';
import type { Language, MoneyData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { findSellGroup, formatMoney, getSale, getSellItems, SELL_GROUPS, type SellGroup } from '../../utils/money';
import { normalizeName } from '../../utils/searchName';
import { TileFilter } from '../FilterParts';
import { ItemIcon } from '../items/ItemIcon';
import { OpenItemButton } from '../items/OpenItemButton';
import { SearchBox } from '../SearchBox';
import { CALC_GRID, PhoneBar, RESULT_BOX } from '../CalcParts';
import { Choice } from '../Choices';
import { ItemTile, MoreItems, Stepper, Total } from './MoneyParts';

const MAX_COUNT = 99999;
const AMOUNTS = [1, 16, 64];
const FOUND = 12;
const DEFAULT_ITEM = 'cobblemon:pp_up';
const LOOKS: Record<SellGroup, { icon: LucideIcon; tile: string }> = {
  popular: { icon: Star, tile: 'bg-emerald-300' },
  vitamins: { icon: TrendingUp, tile: 'bg-violet-300' },
  healing: { icon: Pill, tile: 'bg-rose-300' },
  valuables: { icon: Gem, tile: 'bg-cyan-300' },
  food: { icon: Utensils, tile: 'bg-pink-400' },
  vanilla: { icon: Apple, tile: 'bg-lime-400' },
};

interface SellCalculatorProps {
  data: MoneyData;
  /** Item to sell; kept in the address, so it is still there after a look at the Item finder. */
  sell?: string;
  onSellChange: (id: string) => void;
  lang: Language;
  t: Translations;
}

/** What the Cobble Merchant pays for a pile of one item. */
export const SellCalculator: React.FC<SellCalculatorProps> = ({ data, sell, onSellChange, lang, t }) => {
  const m = t.money;
  const itemId = sell && data.items[sell] ? sell : DEFAULT_ITEM;
  const [group, setGroup] = useState<SellGroup>(() => findSellGroup(itemId));
  const [allShown, setAllShown] = useState(false);
  const [query, setQuery] = useState('');
  const [amount, setAmount] = useState(64);
  const resultRef = useRef<HTMLElement>(null);
  const item = data.items[itemId];
  const sale = getSale(data, itemId, amount);
  const search = query.trim().toLowerCase();
  const nameQuery = normalizeName(search);
  const found = search
    ? Object.keys(data.items)
        .filter((id) => (nameQuery && normalizeName(data.items[id].name).includes(nameQuery)) || data.items[id].th?.includes(search))
        .sort((a, b) => data.items[b].price - data.items[a].price)
    : getSellItems(data, group);
  const shown = allShown ? found : found.slice(0, FOUND);

  return (
    <div className={`mt-4 ${CALC_GRID}`}>
      <div className="flex min-w-0 flex-col gap-3">
        <SearchBox
          value={query}
          onChange={(value) => {
            setQuery(value);
            setAllShown(false);
          }}
          placeholder={m.itemSearch}
          accent="emerald"
          t={t}
        />
        <TileFilter
          title={m.kinds}
          ids={SELL_GROUPS}
          labels={m.sellGroups}
          looks={LOOKS}
          value={search ? '' : group}
          onChange={(value) => {
            setGroup(value || 'popular');
            setQuery('');
            setAllShown(false);
          }}
          counts={Object.fromEntries(SELL_GROUPS.map((id) => [id, getSellItems(data, id).length]))}
          className="grid-cols-2 sm:grid-cols-3"
        />
        {shown.length ? (
          <div role="group" aria-label={m.item} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {shown.map((id) => (
              <ItemTile
                key={id}
                id={id}
                name={data.items[id].name}
                thai={lang === 'th' && data.items[id].th}
                price={data.items[id].price}
                on={itemId === id}
                corner={itemId === id && <Check aria-hidden className="h-4 w-4" />}
                onClick={() => onSellChange(id)}
                aria-pressed={itemId === id}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-slate-800/60 px-4 py-6 text-center text-sm text-slate-300">{m.itemNotFound}</p>
        )}
        {found.length > shown.length && <MoreItems onClick={() => setAllShown(true)}>{m.moreItems(found.length - shown.length)}</MoreItems>}
        <PhoneBar icon={Coins} label={`${item.name} ×${formatMoney(amount)}`} value={formatMoney(sale.total)} target={resultRef} />
      </div>

      <section ref={resultRef} aria-label={m.total} className={`${RESULT_BOX} flex flex-col gap-4`}>
        <div className="flex items-center gap-3">
          <span className="shrink-0 rounded-xl bg-slate-800/80 p-2">
            <ItemIcon id={itemId} className="h-12 w-12" />
          </span>
          <div className="min-w-0">
            <h3 className="break-words text-lg font-extrabold leading-tight text-white">{item.name}</h3>
            <p className="text-sm tabular-nums text-slate-300">{t.basket.each(formatMoney(item.price))}</p>
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-sm font-bold text-white">{m.amount}</p>
          <div className="flex flex-wrap gap-1.5">
            <Stepper name={item.name} value={amount} max={MAX_COUNT} onChange={setAmount} t={t} />
            <div role="group" aria-label={m.amount} className="flex gap-1.5">
              {AMOUNTS.map((n) => (
                <Choice key={n} active={amount === n} onClick={() => setAmount(n)} className="min-w-11 px-2">
                  {n}
                </Choice>
              ))}
            </div>
          </div>
        </div>
        <Total label={m.total} amount={sale.total}>
          {sale.packedTotal > sale.total && (
            <p className="mt-2 rounded-xl bg-amber-300/15 px-3 py-2 text-sm font-semibold text-amber-100">
              {m.packed(sale.packed.map(([id, k]) => `${formatMoney(k)} × ${data.items[id].name}`).join(' + '), formatMoney(sale.packedTotal))}
            </p>
          )}
        </Total>
        <div className="border-t border-slate-800 pt-3 text-sm text-slate-300">
          <p>{m.sellNote}</p>
          <OpenItemButton id={itemId} t={t} />
        </div>
      </section>
    </div>
  );
};
