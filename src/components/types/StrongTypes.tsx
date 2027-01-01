import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { ALL_TYPES, getOffensiveMatchupTiers } from '../../utils/typeEffectiveness';
import { TYPE_LOOKS } from '../cardLooks';

const SHOWN = 6;
const TOP = ALL_TYPES.map((type) => ({ type, hits: getOffensiveMatchupTiers(type).superEffective }))
  .sort((a, b) => b.hits.length - a.hits.length)
  .slice(0, SHOWN);

/** The types that hit the most others hard, to start with when none is chosen. */
export const StrongTypes: React.FC<{ onSelect: (type: PokemonType) => void; t: Translations }> = ({ onSelect, t }) => (
  <section className="min-w-0">
    <h2 className="text-lg font-bold text-white">{t.typeChart.examples.offense}</h2>
    <p className="mt-0.5 text-sm text-slate-300">{t.typeChart.examples.offenseHint}</p>
    <ul className="mt-3 grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2">
      {TOP.map(({ type, hits }) => {
        const { icon: Icon, frame, band, tile } = TYPE_LOOKS[type];
        return (
          <li key={type} className="min-w-0">
            <button type="button" onClick={() => onSelect(type)} className={`flex h-full w-full flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 text-left shadow-lg card-lift cursor-pointer ${frame}`}>
              <span className={`flex w-full items-center gap-3 bg-gradient-to-r px-3 py-2.5 ${band}`}>
                <span aria-hidden className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-950 ${tile}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1 text-lg font-extrabold leading-tight text-white">{t.typeNames[type]}</span>
                <ArrowRight aria-hidden className="h-5 w-5 shrink-0 text-white" />
              </span>
              <span className="flex flex-wrap gap-1.5 p-3">
                {hits.map((hit) => {
                  const { icon: HitIcon, mark } = TYPE_LOOKS[hit];
                  return (
                    <span key={hit} className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[13px] font-bold text-white">
                      <HitIcon aria-hidden className={`h-4 w-4 shrink-0 ${mark}`} />
                      {t.typeNames[hit]}
                    </span>
                  );
                })}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  </section>
);
