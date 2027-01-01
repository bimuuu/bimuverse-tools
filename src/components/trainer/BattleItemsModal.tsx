import React, { useContext } from 'react';
import { MapPin, ShoppingBasket } from 'lucide-react';
import type { ItemFinderData, Language, TrainerEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { addToBasket, countInBasket, MAX_COUNT, setInBasket, useBasket } from '../../utils/basket';
import { getBattleItems } from '../../utils/battleItems';
import { formatMoney } from '../../utils/money';
import { OpenBasketContext } from '../../utils/openItem';
import { useItems } from '../../utils/pokemonDetails';
import { ItemIcon } from '../items/ItemIcon';
import { LoadError } from '../LoadError';
import { Modal } from '../Modal';
import { Stepper } from '../money/MoneyParts';

interface BattleItemsModalProps {
  trainer: Pick<TrainerEntry, 'name' | 'itemUses' | 'team'>;
  onClose: () => void;
  lang: Language;
  t: Translations;
}

/** What to buy before a battle, put in the basket one by one. */
export const BattleItemsModal: React.FC<BattleItemsModalProps> = ({ trainer, onClose, lang, t }) => {
  const b = t.battleItems;
  const openBasket = useContext(OpenBasketContext);
  const { data, failed, retry } = useItems();
  const ids = getBattleItems(Math.max(...trainer.team.map((p) => p.level)));
  return (
    <Modal label={b.title(trainer.name)} closeLabel={t.closeModal} onClose={onClose} fit>
      <header className="mb-4 pr-14">
        <h2 className="text-lg font-extrabold leading-tight text-white sm:text-xl">{b.title(trainer.name)}</h2>
        <p className="mt-1 text-sm font-semibold text-amber-200">{b.limit(trainer.itemUses)}</p>
      </header>
      {failed ? (
        <LoadError onRetry={retry} t={t} />
      ) : data ? (
        <ul className="grid gap-3 sm:grid-cols-3">
          {ids.map((id) => (
            <ItemCard key={id} id={id} data={data} lang={lang} t={t} />
          ))}
        </ul>
      ) : (
        <div role="status" aria-label={t.detailsLoading} className="h-64 animate-pulse rounded-2xl bg-slate-800/60" />
      )}
      <button
        type="button"
        onClick={openBasket}
        className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-300 px-3 font-extrabold text-slate-950 transition-colors hover:bg-amber-200 cursor-pointer"
      >
        <ShoppingBasket aria-hidden className="h-5 w-5 shrink-0" />
        {b.shops}
      </button>
    </Modal>
  );
};

const ItemCard: React.FC<{ id: string; data: ItemFinderData; lang: Language; t: Translations }> = ({ id, data, lang, t }) => {
  const count = countInBasket(useBasket(), id);
  const item = data.items[id];
  const shops = item.shops ?? [];
  const price = Math.min(...shops.map(([, p]) => p));
  const places = shops.filter(([, p]) => p === price).map(([place]) => (lang === 'th' && data.places[place].th) || data.places[place].en);
  return (
    <li className={`flex flex-col rounded-2xl border-2 p-3 ${count ? 'border-emerald-300 bg-emerald-400/15' : 'border-slate-700 bg-slate-800/80'}`}>
      <div className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2">
        <ItemIcon id={id} className="h-14 w-14" />
        <div className="min-w-0">
          <p className="text-base font-extrabold leading-tight text-white">{item.name}</p>
          <p className="mt-1 text-sm leading-snug text-slate-200">{(lang === 'th' && item.descTh) || item.desc}</p>
        </div>
      </div>
      <div className="mt-auto pt-3">
        <p className="text-lg font-extrabold leading-tight tabular-nums text-emerald-300">{formatMoney(price)}</p>
        <p className="mt-1 flex items-start gap-1.5 text-sm leading-snug text-slate-300">
          <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          {places.join(', ')}
        </p>
        <div className="mt-3">
          {count ? (
            <Stepper name={item.name} value={count} min={0} max={MAX_COUNT} onChange={(n) => setInBasket(id, n)} t={t} />
          ) : (
            <button
              type="button"
              onClick={() => addToBasket(id)}
              aria-label={t.basket.add(item.name)}
              className="min-h-11 w-full rounded-xl bg-emerald-300 px-3 text-sm font-extrabold text-slate-950 transition-colors hover:bg-emerald-200 cursor-pointer"
            >
              {t.basket.put}
            </button>
          )}
        </div>
      </div>
    </li>
  );
};
