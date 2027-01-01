import React from 'react';
import { Check, MapPin } from 'lucide-react';
import type { FossilsData, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getColorType, getSureSites, type FossilRow } from '../../utils/fossils';
import { getPokemonCategories } from '../../utils/pokemonCategories';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { StarredCard } from '../StarButton';
import { CategoryPill } from '../category/CategoryPill';
import { ItemIcon } from '../items/ItemIcon';

interface FossilCardProps {
  row: FossilRow;
  data: FossilsData;
  /** Fossils marked as owned. */
  owned: string[];
  onClick: () => void;
  lang: Language;
  t: Translations;
}

/** A Pokémon to revive, in the colour of its type, with what goes in the machine and where that comes from. */
export const FossilCard: React.FC<FossilCardProps> = ({ row: { entry, recipes }, data, owned, onClick, lang, t }) => {
  const { icon: Icon, frame, band, mark } = TYPE_LOOKS[getColorType(entry)];
  const { items } = recipes[0];
  const ready = items.every((id) => owned.includes(id));
  const kinds = getPokemonCategories(entry.name, entry.dexId).filter((c) => c !== 'fossil');
  return (
    <StarredCard star={entry.dexId!} name={entry.name} className="right-2 top-2" noteBelow t={t}>
      <button type="button" onClick={onClick} className={`relative flex min-w-0 flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 text-left shadow-lg cursor-pointer ${frame}`}>
        <span className={`relative flex w-full flex-col items-center overflow-hidden bg-gradient-to-b px-2 pb-3 pt-10 text-center ${band}`}>
          <Icon aria-hidden className={`absolute -right-5 -top-5 h-28 w-28 opacity-15 ${mark}`} />
          <BigSprite src={entry.sprite} className="card-picture relative h-24 w-24 sm:h-28 sm:w-28" />
          <span className="relative mt-3 block w-full break-words text-base font-extrabold leading-tight text-white">{entry.name}</span>
          {kinds.length > 0 && (
            <span className="relative mt-1.5 flex flex-wrap justify-center gap-1">
              {kinds.map((kind) => (
                <CategoryPill key={kind} category={kind} t={t} />
              ))}
            </span>
          )}
          {ready && (
            <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-lg bg-emerald-300 px-2 py-1 text-xs font-extrabold text-slate-950">
              <Check aria-hidden strokeWidth={3} className="h-3.5 w-3.5" />
              {t.fossilsPage.ready}
            </span>
          )}
        </span>
        <span className="flex w-full flex-1 flex-col gap-1.5 p-2">
          {items.map((id) => {
            const have = owned.includes(id);
            const places = [...new Set(getSureSites(data, id).map(({ site }) => site.place[lang]))];
            return (
              <span key={id} className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 ${have ? 'border-emerald-300/70 bg-emerald-400/15' : 'border-transparent bg-slate-800/80'}`}>
                <ItemIcon id={id} className="h-9 w-9" />
                <span className="min-w-0">
                  <span className="block break-words text-xs font-bold leading-tight text-white">{data.items[id].name}</span>
                  {places.length > 0 && (
                    <span className="mt-0.5 flex gap-1 text-[11px] leading-tight text-orange-100">
                      <MapPin aria-hidden className="h-3 w-3 shrink-0" />
                      {places[0]}
                      {places.length > 1 && ` +${places.length - 1}`}
                    </span>
                  )}
                </span>
              </span>
            );
          })}
        </span>
      </button>
    </StarredCard>
  );
};
