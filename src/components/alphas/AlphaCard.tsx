import React from 'react';
import { Earth } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { ANYWHERE, type AlphaEntry } from '../../utils/alphas';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { AREA_ICONS } from '../IconChoices';
import { StarredCard } from '../StarButton';
import { TypeBadge } from '../TypeBadge';

const SHOWN = 2;

/** An Alpha in the colour of its type, with the areas it comes in most. */
export const AlphaCard: React.FC<{ alpha: AlphaEntry; /** Shown while searching in Thai. */ thai: boolean; onClick: () => void; t: Translations }> = ({ alpha: { row, entry, name, sprite }, thai, onClick, t }) => {
  const { icon: Icon, frame, band, mark } = TYPE_LOOKS[row.types[0]];
  const more = row.areas.length - SHOWN;
  return (
    <StarredCard star={row.dex} name={entry.name} className="right-2 top-2" noteBelow t={t}>
      <button type="button" onClick={onClick} className={`relative flex min-w-0 flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 text-left shadow-lg cursor-pointer ${frame}`}>
        <span className={`relative flex w-full flex-1 flex-col items-center overflow-hidden bg-gradient-to-b px-2 pb-3 pt-4 text-center ${band}`}>
          <Icon aria-hidden className={`absolute -right-5 -top-5 h-28 w-28 opacity-15 ${mark}`} />
          <BigSprite src={sprite} className="card-picture relative h-24 w-24 sm:h-28 sm:w-28" />
          <span className="relative mt-3 block w-full break-words text-base font-extrabold leading-tight text-white">{name}</span>
          {thai && entry.th && <span className="relative mt-0.5 block text-xs font-medium text-slate-200">{entry.th}</span>}
          <span className="relative mt-auto flex flex-wrap justify-center gap-1.5 pt-2">
            {row.types.map((type) => (
              <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                <TypeBadge type={type} label={t.typeNames[type]} />
              </span>
            ))}
          </span>
        </span>
        <span className="flex min-h-11 w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 px-2 py-2 text-xs font-semibold text-slate-100">
          {row.areas.length >= ANYWHERE ? (
            <span className="inline-flex items-center gap-1.5">
              <Earth aria-hidden className="h-4 w-4 shrink-0 text-emerald-300" />
              {t.alphas.anywhere}
            </span>
          ) : (
            row.areas.slice(0, SHOWN).map((area, i) => {
              const [AreaIcon, color] = AREA_ICONS[area];
              return (
                <span key={area} className="inline-flex items-center gap-1.5">
                  <AreaIcon aria-hidden className={`h-4 w-4 shrink-0 ${color}`} />
                  {t.placesPage.areas[area]}
                  {i === SHOWN - 1 && more > 0 && ` +${more}`}
                </span>
              );
            })
          )}
        </span>
      </button>
    </StarredCard>
  );
};
