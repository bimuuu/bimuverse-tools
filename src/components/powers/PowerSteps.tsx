import React, { useContext } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import type { Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import { OpenPlaceContext } from '../../utils/openItem';
import { POWER_STEPS, type PowerId } from '../../utils/powers';
import { PowerItems } from './PowerItems';
import { POWER_LOOKS } from './powerLooks';

/** From nothing to using the power in battle, one numbered card per step. */
export const PowerSteps: React.FC<{ power: PowerId; lang: Language; t: Translations }> = ({ power, lang, t }) => {
  const openPlace = useContext(OpenPlaceContext);
  const x = t.powers;
  const { tile, icon: Icon } = POWER_LOOKS[power];
  const steps = POWER_STEPS[power];
  const text = x.powers[power];

  const card = (index: number, [title, body]: readonly [string, string], children?: React.ReactNode) => (
    <li key={index} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-slate-700/70 bg-slate-900 p-4 shadow-lg">
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl font-extrabold text-slate-950 ${tile}`}>{index + 1}</span>
        <h3 className="min-w-0 text-lg font-extrabold leading-tight text-white">{title}</h3>
      </div>
      <p className="text-sm leading-relaxed text-slate-200">{body}</p>
      {children}
    </li>
  );

  return (
    <ol className="grid gap-3 md:grid-cols-2 sm:gap-4">
      {steps.map(({ items, places }, index) =>
        card(
          index,
          text.steps[index],
          (items.length > 0 || places.length > 0) && (
            <div className="mt-auto flex flex-col gap-2">
              {places.length > 0 && (
                <div className="flex flex-wrap gap-x-4">
                  {places.map((place) => (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => openPlace(place.id, items[0]?.id)}
                      className="inline-flex min-h-10 items-center gap-1.5 text-left text-sm font-semibold text-teal-200 underline-offset-2 hover:text-teal-100 hover:underline cursor-pointer"
                    >
                      <MapPin aria-hidden className="h-4 w-4 shrink-0 text-teal-300" />
                      {(lang === 'th' && place.th) || place.en}
                    </button>
                  ))}
                </div>
              )}
              <PowerItems items={items} t={t} />
            </div>
          ),
        ),
      )}
      {card(
        steps.length,
        text.battle,
        <div className="mt-auto flex flex-wrap items-center gap-2 text-sm font-extrabold">
          <span className="rounded-xl bg-slate-800 px-3 py-2.5 text-white">{x.fight}</span>
          <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-slate-400" />
          <span className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-slate-950 ${tile}`}>
            <Icon aria-hidden className="h-4 w-4 shrink-0" />
            {text.button}
          </span>
          <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="rounded-xl bg-slate-800 px-3 py-2.5 text-white">{x.pickMove}</span>
        </div>,
      )}
    </ol>
  );
};
