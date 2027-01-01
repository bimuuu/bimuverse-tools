import React, { useState } from 'react';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { ALL_TYPES, getMatchupMultiplier } from '../../utils/typeEffectiveness';
import { TYPE_LOOKS } from '../cardLooks';
import { ClearButton } from '../ClearButton';
import { Modal } from '../Modal';

/** The strong hits stand out; what does less is softer. */
const CELLS = [
  { times: 2, label: '2', id: 'strong', look: 'bg-emerald-400 text-slate-950' },
  { times: 0.5, label: '½', id: 'weak', look: 'bg-rose-500/45 text-white' },
  { times: 0, label: '0', id: 'zero', look: 'bg-slate-200 text-slate-950' },
  { times: 1, label: '', id: 'normal', look: 'bg-slate-800/70' },
] as const;
const cellOf = (atk: PokemonType, def: PokemonType) => CELLS.find((c) => c.times === getMatchupMultiplier(atk, def)) ?? CELLS[3];

/** Icon of a type on its colour. */
const Tile: React.FC<{ type: PokemonType }> = ({ type }) => {
  const { icon: Icon, tile } = TYPE_LOOKS[type];
  return (
    <span aria-hidden className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-950 ${tile}`}>
      <Icon className="h-4.5 w-4.5" />
    </span>
  );
};

/** Every type against every other. Pressing a type or a square leaves only its row and column lit. */
export const TypeMatrix: React.FC<{ onClose: () => void; t: Translations }> = ({ onClose, t }) => {
  const x = t.typeChart.matrix;
  const [atk, setAtk] = useState<PokemonType | null>(null);
  const [def, setDef] = useState<PokemonType | null>(null);
  const picked = Boolean(atk || def);
  const name = (type: PokemonType) => t.typeNames[type];
  const pair = atk && def ? cellOf(atk, def) : null;

  return (
    <Modal label={x.title} closeLabel={t.closeModal} onClose={onClose}>
      <h2 className="pr-14 text-xl font-extrabold text-white">{x.title}</h2>
      <p className="mt-0.5 pr-14 text-sm text-slate-300">{x.hint}</p>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[13px] font-semibold text-slate-100">
        {CELLS.map(({ id, label, look }) => (
          <li key={id} className="flex items-center gap-1.5">
            <span aria-hidden className={`flex h-6 w-6 items-center justify-center rounded-md text-sm font-extrabold ${look}`}>
              {label}
            </span>
            {x.legend[id]}
          </li>
        ))}
      </ul>

      <div className="mt-3 flex min-h-14 items-center justify-between gap-2 rounded-xl bg-slate-800 px-3 py-2">
        <p role="status" className="min-w-0 text-[15px] font-bold leading-snug text-white">
          {pair ? (
            <>
              {x.pair(name(atk!), name(def!))} <span className={`ml-1 inline-block rounded-md px-2 ${pair.times === 1 ? 'bg-slate-600' : pair.look}`}>×{pair.label || 1}</span> {x.legend[pair.id]}
            </>
          ) : atk ? (
            x.attacker(name(atk))
          ) : def ? (
            x.defender(name(def))
          ) : (
            x.press
          )}
        </p>
        {picked && (
          <ClearButton
            compact
            onClick={() => {
              setAtk(null);
              setDef(null);
            }}
          >
            {t.typeChart.clear}
          </ClearButton>
        )}
      </div>

      <div className="relative mt-3 max-h-[75dvh] overflow-auto overscroll-contain rounded-xl border border-slate-700 bg-slate-950">
        <table className="w-full border-separate border-spacing-0.5 text-center">
          <thead>
            <tr>
              <th className="sticky left-0 top-0 z-30 bg-slate-950 px-1.5 pb-1.5 text-left align-bottom text-xs font-bold leading-snug text-slate-200">
                <span className="block text-right">{x.defending} →</span>
                <span className="mt-2 block">{x.attacking} ↓</span>
              </th>
              {ALL_TYPES.map((type) => (
                <th key={type} scope="col" className="sticky top-0 z-20 bg-slate-950 p-0 align-bottom">
                  <button
                    type="button"
                    aria-pressed={def === type}
                    onClick={() => {
                      setAtk(null);
                      setDef(def === type && !atk ? null : type);
                    }}
                    className={`flex h-28 w-full min-w-8 flex-col items-center justify-end gap-1.5 rounded-lg pb-0.5 pt-2 text-xs font-bold cursor-pointer ${def === type ? 'bg-white text-slate-950' : 'text-white hover:bg-slate-800'}`}
                  >
                    <span className="rotate-180 whitespace-nowrap [writing-mode:vertical-rl]">{name(type)}</span>
                    <Tile type={type} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ALL_TYPES.map((row) => (
              <tr key={row}>
                <th scope="row" className="sticky left-0 z-10 bg-slate-950 p-0">
                  <button
                    type="button"
                    aria-pressed={atk === row}
                    onClick={() => {
                      setDef(null);
                      setAtk(atk === row && !def ? null : row);
                    }}
                    className={`flex h-9 w-full items-center gap-1.5 whitespace-nowrap rounded-lg pl-0.5 pr-2 text-left text-xs font-bold cursor-pointer sm:text-[13px] ${atk === row ? 'bg-white text-slate-950' : 'text-white hover:bg-slate-800'}`}
                  >
                    <Tile type={row} />
                    {name(row)}
                  </button>
                </th>
                {ALL_TYPES.map((column) => {
                  const { label, look, times } = cellOf(row, column);
                  const lit = !picked || row === atk || column === def;
                  return (
                    <td
                      key={column}
                      onClick={() => {
                        setAtk(row);
                        setDef(column);
                      }}
                      className={`h-9 min-w-8 rounded-md text-base font-extrabold leading-none cursor-pointer ${look} ${lit ? '' : 'opacity-20'} ${row === atk && column === def ? 'outline-3 -outline-offset-1 outline-white' : 'hover:outline-2 hover:outline-slate-300'}`}
                    >
                      {label || <span className="sr-only">×{times}</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
};
