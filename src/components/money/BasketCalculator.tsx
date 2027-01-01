import React, { useContext, useMemo, useRef, useState } from 'react';
import { MapPin, Plus, ShoppingBasket, Star, TrendingUp, X } from 'lucide-react';
import type { ItemFinderData, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import { addToBasket, BUY_KINDS, countInBasket, emptyBasket, getBuyItems, MAX_COUNT, planShopping, setInBasket, useBasket, type BasketRow, type BuyKind } from '../../utils/basket';
import { formatMoney } from '../../utils/money';
import { OpenItemContext, OpenPlaceContext } from '../../utils/openItem';
import { useItems } from '../../utils/pokemonDetails';
import { ITEM_LOOKS } from '../cardLooks';
import { ClearButton } from '../ClearButton';
import { TileFilter } from '../FilterParts';
import { ItemIcon } from '../items/ItemIcon';
import { LoadError } from '../LoadError';
import { SearchBox } from '../SearchBox';
import { CALC_GRID, PhoneBar, RESULT_BOX } from '../CalcParts';
import { ItemTile, MoreItems, Stepper, Total } from './MoneyParts';

const FOUND = 12;
const KIND_LOOKS = { ...ITEM_LOOKS, popular: { icon: Star, tile: 'bg-emerald-300' } };

interface BasketCalculatorProps {
  /** Makes the total the amount to earn. */
  onEarn: (total: number) => void;
  lang: Language;
  t: Translations;
}

/** Adds up a shopping list and tells which shop is cheapest for each thing on it. */
export const BasketCalculator: React.FC<BasketCalculatorProps> = (props) => {
  const { data, failed, retry } = useItems();
  if (failed) return <LoadError onRetry={retry} className="mt-4" t={props.t} />;
  if (!data) return <div role="status" aria-label={props.t.detailsLoading} className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-800/60" />;
  return <Content data={data} {...props} />;
};

const Content: React.FC<BasketCalculatorProps & { data: ItemFinderData }> = ({ data, onEarn, lang, t }) => {
  const b = t.basket;
  const basket = useBasket();
  const openPlace = useContext(OpenPlaceContext);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<BuyKind>('popular');
  const [allShown, setAllShown] = useState(false);
  const listRef = useRef<HTMLElement>(null);
  const found = useMemo(() => getBuyItems(data, kind, query), [data, kind, query]);
  const counts = useMemo(() => Object.fromEntries(BUY_KINDS.map((id) => [id, getBuyItems(data, id, '').length])), [data]);
  const { visits, total } = useMemo(() => planShopping(data, basket), [data, basket]);
  const shown = allShown ? found : found.slice(0, FOUND);
  const nameOf = (place: number) => (lang === 'th' && data.places[place].th) || data.places[place].en;
  const kinds = visits.reduce((n, visit) => n + visit.rows.length, 0);

  return (
    <div className={`mt-4 ${CALC_GRID}`}>
      <div className="flex min-w-0 flex-col gap-3">
        <SearchBox
          value={query}
          onChange={(value) => {
            setQuery(value);
            setAllShown(false);
          }}
          placeholder={b.search}
          accent="emerald"
          t={t}
        />
        <TileFilter
          title={b.kinds}
          ids={BUY_KINDS}
          labels={{ ...t.items.groups, popular: b.popular }}
          looks={KIND_LOOKS}
          value={query.trim() ? '' : kind}
          onChange={(value) => {
            setKind(value || 'popular');
            setQuery('');
            setAllShown(false);
          }}
          counts={counts}
          className="grid-cols-2 sm:grid-cols-3"
        />
        {shown.length ? (
          <div role="group" aria-label={b.pick} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {shown.map(({ id, item }) => {
              const n = countInBasket(basket, id);
              return (
                <ItemTile
                  key={id}
                  id={id}
                  name={item.name}
                  thai={lang === 'th' && item.th}
                  price={Math.min(...item.shops!.map(([, price]) => price))}
                  on={n > 0}
                  corner={n ? `×${n}` : <Plus aria-hidden className="h-4 w-4" />}
                  onClick={() => addToBasket(id)}
                  aria-label={b.add(item.name)}
                />
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl bg-slate-800/60 px-4 py-6 text-center text-sm text-slate-300">{t.money.goalNotFound}</p>
        )}
        {found.length > shown.length && (
          <MoreItems onClick={() => setAllShown(true)}>{t.money.moreItems(found.length - shown.length)}</MoreItems>
        )}
        {kinds > 0 && <PhoneBar icon={ShoppingBasket} label={b.see(kinds)} value={formatMoney(total)} target={listRef} />}
      </div>

      <section ref={listRef} aria-labelledby="basket-title" className={`${RESULT_BOX} lg:flex lg:max-h-[calc(100vh-7rem)] lg:flex-col`}>
        <div className="flex min-h-10 items-center justify-between gap-2">
          <h3 id="basket-title" className="flex items-center gap-2 text-lg font-extrabold text-white">
            <ShoppingBasket aria-hidden className="h-5 w-5 text-emerald-300" />
            {b.title}
          </h3>
          {basket.length > 0 && (
            <ClearButton onClick={emptyBasket} compact>
              {b.clear}
            </ClearButton>
          )}
        </div>
        {!visits.length ? (
          <p className="py-8 text-center text-sm text-slate-300">{b.empty}</p>
        ) : (
          <>
            <div className="mt-2 border-b border-slate-800 pb-3">
              <Total label={b.total} amount={total} />
              <button
                type="button"
                onClick={() => onEarn(total)}
                className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-300 px-3 font-extrabold text-slate-950 transition-colors hover:bg-emerald-200 cursor-pointer"
              >
                <TrendingUp aria-hidden className="h-5 w-5" />
                {t.money.earn}
              </button>
            </div>
            <div className="mt-2 flex flex-col gap-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-1">
              {visits.map((visit) => {
                const { id } = data.places[visit.place];
                return (
                  <div key={visit.place}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm font-bold">
                      {id ? (
                        <button type="button" onClick={() => openPlace(id)} className="flex min-h-9 min-w-0 items-center gap-1.5 text-left text-amber-200 underline-offset-2 hover:underline cursor-pointer">
                          <MapPin aria-hidden className="h-4 w-4 shrink-0" />
                          {nameOf(visit.place)}
                        </button>
                      ) : (
                        <span className="flex min-h-9 min-w-0 items-center gap-1.5 text-amber-200">
                          <MapPin aria-hidden className="h-4 w-4 shrink-0" />
                          {nameOf(visit.place)}
                        </span>
                      )}
                      {visits.length > 1 && <span className="shrink-0 tabular-nums text-slate-200">{formatMoney(visit.total)}</span>}
                    </div>
                    <ul className="flex flex-col gap-1.5">
                      {visit.rows.map((row) => (
                        <Row key={row.id} row={row} name={data.items[row.id].name} dearer={row.dearer.map(([place, price]) => `${nameOf(place)} ${formatMoney(price)}`).join(', ')} t={t} />
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
};

const Row: React.FC<{ row: BasketRow; name: string; dearer: string; t: Translations }> = ({ row: { id, count, price }, name, dearer, t }) => {
  const b = t.basket;
  const openItem = useContext(OpenItemContext);
  return (
    <li className="rounded-xl bg-slate-800/80 p-2">
      <div className="flex items-center gap-2">
        <ItemIcon id={id} className="h-9 w-9" />
        <div className="min-w-0 flex-1">
          <button type="button" onClick={() => openItem(id)} className="max-w-full break-words text-left text-sm font-bold leading-tight text-white underline-offset-2 hover:underline cursor-pointer">
            {name}
          </button>
          <p className="text-xs tabular-nums text-slate-300">{b.each(formatMoney(price))}</p>
        </div>
        <button type="button" onClick={() => setInBasket(id, 0)} aria-label={b.remove(name)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-rose-500/20 hover:text-rose-200 cursor-pointer">
          <X aria-hidden className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        <Stepper name={name} value={count} max={MAX_COUNT} onChange={(n) => setInBasket(id, n)} ten t={t} />
        <span className="ml-auto pr-1 text-base font-extrabold tabular-nums text-emerald-300">{formatMoney(price * count)}</span>
      </div>
      {dearer && <p className="mt-1.5 text-xs text-slate-300">{b.dearer(dearer)}</p>}
    </li>
  );
};
