import React from 'react';
import type { DropsData, DropTableEntry, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatAmount, formatChance, formatRange, getPastureRate } from '../../utils/drops';

export const PastureNotes: React.FC<{ data: DropsData; t: Translations }> = ({ data, t }) => (
  <details className="rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2 text-sm">
    <summary className="cursor-pointer font-semibold text-slate-300">{t.drops.notesTitle}</summary>
    <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-xs leading-relaxed text-slate-400">
      {t.drops.notes(data.pasture).map((note) => (
        <li key={note}>{note}</li>
      ))}
    </ul>
  </details>
);

/** What one Pokémon drops, when defeated and over time in a pasture. */
export const DropTables: React.FC<{ tables: DropTableEntry[]; data: DropsData; lang: Language; t: Translations }> = ({
  tables,
  data,
  lang,
  t,
}) => {
  const [main] = tables;
  if (!main?.rows.length && tables.length < 2) return <p className="text-sm text-slate-400">{t.drops.none}</p>;
  return (
    <div className="flex flex-col gap-4">
      {tables.map((table) => (
        <table key={`${table.form ?? ''}-${table.place ?? ''}`} className="w-full text-left text-sm">
          {table !== main && (
            <caption className="pb-1 text-left text-xs font-semibold text-amber-200">
              {table.place ? t.drops.places[table.place] : t.drops.otherForm(table.form ?? '')}
            </caption>
          )}
          <thead>
            <tr className="border-b border-slate-800 text-[11px] text-slate-400">
              <th scope="col" className="py-1.5 pr-2 font-medium">{t.drops.item}</th>
              <th scope="col" className="w-24 px-2 py-1.5 text-right font-medium sm:w-32">{t.drops.ways.defeat}</th>
              <th scope="col" className="w-24 py-1.5 pl-2 text-right font-medium sm:w-32">{t.drops.ways.pasture}</th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => {
              const [id, chance, min, max] = row;
              const { name, th } = data.items[id];
              const rate = getPastureRate(data, row);
              return (
                <tr key={`${id}-${i}`} className="border-b border-slate-800/60 last:border-0">
                  <th scope="row" className="py-2 pr-2 font-semibold text-slate-100">
                    {name}
                    {lang === 'th' && th && <span className="block text-xs font-normal text-slate-400">{th}</span>}
                  </th>
                  <td className="px-2 py-2 text-right align-top">
                    <span className="font-mono font-bold text-white">{formatChance(chance)}</span>
                    <span className="block text-xs text-slate-400">{t.drops.pieces(formatRange(min, max))}</span>
                  </td>
                  <td className="py-2 pl-2 text-right align-top">
                    {rate === null ? (
                      <span className="text-xs text-slate-400">{t.drops.notInPasture}</span>
                    ) : (
                      <>
                        <span className="font-mono font-bold text-lime-300">{formatAmount(rate)}</span>
                        <span className="block text-xs text-slate-400">{t.drops.perHour}</span>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ))}
    </div>
  );
};
